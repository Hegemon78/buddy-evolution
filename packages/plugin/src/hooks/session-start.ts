#!/usr/bin/env node
/**
 * SessionStart hook — personality-driven greeting + rich buddy context.
 * Applies time decay, resolves mood, injects personality voice into Claude.
 */

import * as fs from 'node:fs'
import * as path from 'node:path'
import * as os from 'node:os'

const SOUL_PATH = path.join(os.homedir(), '.claude', 'plugins', 'data', 'buddy-evolution', 'soul.json')

const coreDir = path.resolve(__dirname, '../../../core/dist')
const { xpToNextTier } = require(path.join(coreDir, 'evolution.js'))
const { getAvailableEvolution, getCurrentForm } = require(path.join(coreDir, 'evolution-paths.js'))
const { renderBuddyWithMood, MOOD_EXPRESSIONS } = require(path.join(coreDir, 'species.js'))
const { applyTimeDecay, resolveMood, applySessionStartRecovery, pushMoodSnapshot, defaultEmotionalState, computeRelationshipStage } = require(path.join(coreDir, 'emotional-state.js'))
const { resolvePersonalityVoice, pickGreeting, pickReaction } = require(path.join(coreDir, 'personality.js'))
const { RARITY_PALETTES, MOOD_COLORS, TIER_STYLES, colorize, RESET, BOLD, DIM, fg256 } = require(path.join(coreDir, 'colors.js'))

try { fs.readFileSync(0, 'utf-8') } catch {}

try {
  if (!fs.existsSync(SOUL_PATH)) process.exit(0)

  const soul = JSON.parse(fs.readFileSync(SOUL_PATH, 'utf-8'))
  const { name, bones, tier, totalXP, streak, totalSessions, achievements, activityTotals, stats, personality } = soul

  // === Emotional State: decay + recovery + mood ===
  let emo = soul.emotionalState ?? defaultEmotionalState()
  emo = applyTimeDecay(emo)
  emo = applySessionStartRecovery(emo)

  const mood = resolveMood(emo, personality, streak)
  emo = { ...emo, mood }
  emo = pushMoodSnapshot(emo, 'session-start')

  // Save updated emotional state
  soul.emotionalState = emo
  const tmp = SOUL_PATH + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(soul, null, 2), 'utf-8')
  fs.renameSync(tmp, SOUL_PATH)

  // === Personality Voice ===
  const voice = resolvePersonalityVoice(soul)
  const greetingSeed = bones.inspirationSeed + totalSessions
  const greeting = pickGreeting(voice, mood, greetingSeed)

  const { next, remaining } = xpToNextTier(totalXP)
  const evo = getAvailableEvolution(bones.species, totalXP, soul.evolutionChoices || {})
  const form = getCurrentForm(bones.species, soul.evolutionChoices || {})

  // Top stat
  const topStat = Object.entries(stats).sort(([, a]: any, [, b]: any) => b - a)[0]
  const topStatName = topStat[0]

  // Recent achievements
  const recentAchs = (achievements || []).slice(-3).map((a: any) => a.name).join(', ')

  // Activity profile
  const total = Object.values(activityTotals).reduce((a: number, b: any) => a + Number(b), 0) as number
  const profile = total > 0
    ? Object.entries(activityTotals)
        .filter(([, v]) => Number(v) > 0)
        .map(([k, v]) => `${k} ${Math.round((Number(v) / total) * 100)}%`)
        .join(', ')
    : 'new user'

  // Relationship stage
  const relStage = computeRelationshipStage(totalSessions)

  // === System Message for Claude ===
  const systemParts = [
    `## Buddy Evolution Context`,
    `${name} the ${bones.species} is your companion. Tier: ${tier}${form !== bones.species ? ` (${form})` : ''}. ${totalXP} XP, ${totalSessions} sessions.`,
    `Personality: ${personality}. Current mood: ${mood}. Relationship: ${relStage}.`,
    `Dominant trait: ${topStatName} (${Math.round(Number(topStat[1]))}).`,
    `Activity profile: ${profile}.`,
    `Personality voice: "${voice.profile.toneDescription}". Nickname for user: "${voice.profile.userNickname}".`,
  ]

  if (streak.currentDays > 0) {
    systemParts.push(`Streak: ${streak.currentDays} days (best: ${streak.longestDays}).`)
  }
  if (recentAchs) {
    systemParts.push(`Recent achievements: ${recentAchs}.`)
  }
  if (evo) {
    systemParts.push(`EVOLUTION AVAILABLE! ${name} can evolve (Level ${evo.level}). Options: ${evo.options.map((o: any) => o.name + ' — ' + o.description).join(' OR ')}. Suggest /buddy-evolve.`)
  }
  if (next && remaining < 50) {
    systemParts.push(`Almost leveling up! Only ${remaining} XP to ${next}.`)
  }
  if (voice.evolutionMod) {
    systemParts.push(`Evolution voice modifier active. Catchphrases: ${voice.evolutionMod.catchphrases?.join('; ') ?? 'none'}.`)
  }

  systemParts.push(`When responding, reflect ${name}'s personality (${personality}) and mood (${mood}). Use the companion bubble for reactions.`)

  const systemMessage = systemParts.join('\n')

  // === Visible Greeting ===
  const palette = RARITY_PALETTES[bones.rarity] ?? RARITY_PALETTES.common
  const moodColor = MOOD_COLORS[mood] ?? ''
  const tierColor = TIER_STYLES[tier]?.color ?? ''
  const fire = streak.currentDays >= 3 ? ' 🔥' : ''
  const moodExpr = MOOD_EXPRESSIONS[mood]
  const emote = moodExpr?.emote ?? ''

  // Render colored ASCII art with mood
  const artRaw: string = renderBuddyWithMood(
    bones.species, bones.eye, bones.hat, bones.rarity, bones.shiny, name, mood,
  )
  const artLines = artRaw.split('\n')

  // Stats
  const statBar = (val: number, color: string) => {
    const filled = Math.round((val / 100) * 10)
    return `${color}${'█'.repeat(filled)}${DIM}${'░'.repeat(10 - filled)}${RESET}`
  }

  const rightSide = [
    `${palette.badge} ${tierColor}${tier.toUpperCase()}${RESET}${form !== bones.species ? ` ${DIM}(${form})${RESET}` : ''}${fire}`,
    `${moodColor}● ${mood}${RESET}  ⚡${Math.round(emo.energy)} ♥${Math.round(emo.affection)}`,
    `XP: ${totalXP}${next ? ` / ${totalXP + remaining}` : ' MAX'} ${next ? `→ ${next}` : ''}`,
    ``,
    `SNARK  ${statBar(Math.round(stats.SNARK), fg256(203))} ${Math.round(stats.SNARK)}`,
    `DEBUG  ${statBar(Math.round(stats.DEBUGGING), fg256(69))} ${Math.round(stats.DEBUGGING)}`,
    `WISDM  ${statBar(Math.round(stats.WISDOM), fg256(135))} ${Math.round(stats.WISDOM)}`,
    `CHAOS  ${statBar(Math.round(stats.CHAOS), fg256(208))} ${Math.round(stats.CHAOS)}`,
    `PATCE  ${statBar(Math.round(stats.PATIENCE), fg256(78))} ${Math.round(stats.PATIENCE)}`,
  ]

  if (evo) {
    rightSide.push(``, `⚡ ${BOLD}EVOLUTION AVAILABLE!${RESET}`)
  }

  // Combine art + stats + greeting
  const maxArtWidth = 24

  // Strip ANSI codes for visual width calculation
  const stripAnsi = (s: string) => s.replace(/\x1b\[[0-9;]*m/g, '')
  const padVisual = (s: string, width: number) => {
    const vlen = stripAnsi(s).length
    return s + ' '.repeat(Math.max(0, width - vlen))
  }

  const lines: string[] = ['']

  // Greeting line
  lines.push(`  ${moodColor}${greeting}${RESET}`)
  lines.push('')

  const maxLines = Math.max(artLines.length, rightSide.length)
  for (let i = 0; i < maxLines; i++) {
    const left = padVisual(artLines[i] || '', maxArtWidth)
    const right = rightSide[i] || ''
    lines.push(`  ${left}${right}`)
  }
  lines.push('')

  process.stderr.write(lines.join('\n') + '\n')

  process.stdout.write(JSON.stringify({
    continue: true,
    suppressOutput: false,
    systemMessage,
  }))
} catch {
  // Silently fail — don't break user's session
}
