#!/usr/bin/env node
/**
 * SessionEnd hook — finalizes session: XP, stats, achievements, journal.
 * Updates emotional state with recovery and personality-voiced farewell.
 */

import * as fs from 'node:fs'
import * as path from 'node:path'

const coreDir = path.resolve(__dirname, '../../../core/dist')
const { processSessionEnd } = require(path.join(coreDir, 'evolution.js'))
const { generateJournalEntry } = require(path.join(coreDir, 'journal.js'))
const { applySessionEndRecovery, pushMoodSnapshot, resolveMood, defaultEmotionalState } = require(path.join(coreDir, 'emotional-state.js'))
const { resolvePersonalityVoice, pickReaction, pickMilestoneReaction } = require(path.join(coreDir, 'personality.js'))
const { checkItemUnlocks } = require(path.join(coreDir, 'items.js'))

import { loadSoul, saveSoul, loadSession, deleteSession, appendJournal } from '../storage.js'
import { finalizeMetrics } from '../session-tracker.js'
import { formatSpeechBubble } from '../speech-bubble.js'

interface HookInput {
  session_id: string
  cwd?: string
}

try {
  const raw = fs.readFileSync(0, 'utf-8').trim()
  if (!raw) process.exit(0)

  const input: HookInput = JSON.parse(raw)
  const { session_id, cwd } = input
  if (!session_id) process.exit(0)

  const soul = loadSoul()
  if (!soul) process.exit(0)

  const sessionRaw = loadSession(session_id)
  if (!sessionRaw) process.exit(0)

  const session = finalizeMetrics(sessionRaw)
  const result = processSessionEnd(soul, session)

  // === Update Emotional State ===
  let emo = result.soul.emotionalState ?? defaultEmotionalState()
  emo = applySessionEndRecovery(emo, result.xpGained, result.newAchievements.length)
  const mood = resolveMood(emo, result.soul.personality, result.soul.streak)
  emo = { ...emo, mood }
  emo = pushMoodSnapshot(emo, 'session-end')
  result.soul.emotionalState = emo

  // Bump version if needed
  if (!result.soul.version || result.soul.version < 2) {
    result.soul.version = 2
  }

  saveSoul(result.soul)

  // === Journal with Personality Voice ===
  const voice = resolvePersonalityVoice(result.soul)
  const newAchievements = result.soul.achievements.filter((a: { id: string }) =>
    result.newAchievements.includes(a.id)
  )
  const journalEntry = generateJournalEntry({
    soul: result.soul,
    session,
    xpGained: result.xpGained,
    tierChanged: result.tierChanged,
    previousTier: result.previousTier,
    newAchievements,
  })

  // Add personality comment to journal
  const seed = result.soul.bones.inspirationSeed + result.soul.totalSessions
  let personalityComment = ''
  if (result.newAchievements.length > 0) {
    personalityComment = pickReaction(voice, 'onAchievement', seed)
  } else if (result.tierChanged) {
    personalityComment = pickReaction(voice, 'onEvolution', seed)
  }

  const fullJournal = personalityComment
    ? journalEntry + `\n> *${personalityComment}*\n`
    : journalEntry

  const journalCwd = cwd ?? process.env.HOME ?? '.'
  appendJournal(journalCwd, fullJournal)

  deleteSession(session_id)

  // === Speech Bubble Reactions ===
  const bubbles: string[] = []

  // Pending milestone reactions from post-tool-use
  const pendingReactions: string[] = (sessionRaw as any).pendingReactions ?? []

  // Soul-based milestones (checked after processSessionEnd updates soul)
  if (result.soul.totalSessions === 100) pendingReactions.push('100th-session')
  if (result.soul.streak.currentDays === 3) pendingReactions.push('streak-3')
  if (result.soul.streak.currentDays === 7) pendingReactions.push('streak-7')

  for (const key of pendingReactions) {
    const reaction = pickMilestoneReaction(voice, key, seed + key.length)
    if (reaction) {
      bubbles.push(formatSpeechBubble(reaction, result.soul.name))
    }
  }

  // Item unlock messages for new achievements
  const achievementObjects = result.soul.achievements.filter((a: { id: string }) =>
    result.newAchievements.includes(a.id)
  )
  const newItems = checkItemUnlocks(result.soul, achievementObjects)
  if (newItems.length > 0) {
    // Add items to inventory
    result.soul.inventory = [...(result.soul.inventory ?? []), ...newItems]
    saveSoul(result.soul)

    for (const item of newItems) {
      const itemMsg = `${item.icon} Unlocked: ${item.name}!`
      bubbles.push(formatSpeechBubble(itemMsg, result.soul.name))
    }
  }

  // Write all speech bubbles to stderr
  if (bubbles.length > 0) {
    process.stderr.write('\n' + bubbles.join('\n') + '\n')
  }

  // === Output with Personality ===
  const messages: string[] = []
  if (result.tierChanged) {
    const evoReaction = pickReaction(voice, 'onEvolution', seed)
    messages.push(`${result.soul.name} evolved to ${result.soul.tier}! ${evoReaction}`)
  }
  if (result.newAchievements.length > 0) {
    messages.push(`Achievements: ${result.newAchievements.join(', ')}`)
  }

  const farewell = voice.profile.farewells[seed % voice.profile.farewells.length]
  messages.push(`+${result.xpGained} XP (total: ${result.soul.totalXP}) | ${farewell}`)

  const output = {
    continue: true,
    suppressOutput: false,
    systemMessage: messages.join(' | '),
  }
  process.stdout.write(JSON.stringify(output))
} catch (err) {
  process.stderr.write(`[buddy-evo] session-end: ${err}\n`)
}
