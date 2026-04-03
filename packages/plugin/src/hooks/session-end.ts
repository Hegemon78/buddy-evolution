#!/usr/bin/env node
/**
 * SessionEnd hook — fires when session ends.
 * Finalizes session: XP, stats, achievements, journal.
 * Uses sync stdin read for reliability.
 */

import * as fs from 'node:fs'
import * as path from 'node:path'

// Resolve core from relative path (works from any cwd)
const coreDir = path.resolve(__dirname, '../../../core/dist')
const { processSessionEnd } = require(path.join(coreDir, 'evolution.js'))
const { generateJournalEntry } = require(path.join(coreDir, 'journal.js'))

import { loadSoul, saveSoul, loadSession, deleteSession, appendJournal } from '../storage.js'
import { finalizeMetrics } from '../session-tracker.js'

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

  saveSoul(result.soul)

  // Journal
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
  const journalCwd = cwd ?? process.env.HOME ?? '.'
  appendJournal(journalCwd, journalEntry)

  deleteSession(session_id)

  // Output
  const messages: string[] = []
  if (result.tierChanged) {
    messages.push(`${result.soul.name} evolved to ${result.soul.tier}!`)
  }
  if (result.newAchievements.length > 0) {
    messages.push(`Achievements: ${result.newAchievements.join(', ')}`)
  }
  messages.push(`+${result.xpGained} XP (total: ${result.soul.totalXP})`)

  const output = {
    continue: true,
    suppressOutput: false,
    systemMessage: messages.join(' | '),
  }
  process.stdout.write(JSON.stringify(output))
} catch (err) {
  process.stderr.write(`[buddy-evo] session-end: ${err}\n`)
}
