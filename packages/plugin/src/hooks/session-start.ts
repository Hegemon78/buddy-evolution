#!/usr/bin/env node
/**
 * SessionStart hook — injects rich buddy context into Claude.
 * Makes the companion feel alive by giving Claude evolution data.
 */

import * as fs from 'node:fs'
import * as path from 'node:path'
import * as os from 'node:os'

const SOUL_PATH = path.join(os.homedir(), '.claude', 'plugins', 'data', 'buddy-evolution', 'soul.json')

const coreDir = path.resolve(__dirname, '../../../core/dist')
const { xpToNextTier } = require(path.join(coreDir, 'evolution.js'))
const { getAvailableEvolution, getCurrentForm } = require(path.join(coreDir, 'evolution-paths.js'))

/** Sanitize user-supplied strings before interpolation into system messages. */
function sanitizeForPrompt(s: string, maxLen = 64): string {
  return s.replace(/[\x00-\x1f]/g, ' ').slice(0, maxLen)
}

try { fs.readFileSync(0, 'utf-8') } catch {}

try {
  if (!fs.existsSync(SOUL_PATH)) process.exit(0)

  const soul = JSON.parse(fs.readFileSync(SOUL_PATH, 'utf-8'))
  const { bones, tier, totalXP, streak, totalSessions, achievements, activityTotals, stats } = soul
  const name = sanitizeForPrompt(soul.name)

  const { next, remaining } = xpToNextTier(totalXP)

  // Determine mood based on streak and recent activity
  let mood = 'neutral'
  if (streak.currentDays >= 7) mood = 'excited'
  else if (streak.currentDays >= 3) mood = 'happy'
  else if (streak.currentDays === 0 && totalSessions > 5) mood = 'lonely'
  else if (totalSessions <= 1) mood = 'curious'
  else mood = 'content'

  // Top stat determines personality flavor
  const topStat = Object.entries(stats).sort(([,a]: any, [,b]: any) => b - a)[0]
  const topStatName = topStat[0]

  // Evolution status
  const evo = getAvailableEvolution(bones.species, totalXP, soul.evolutionChoices || {})
  const form = getCurrentForm(bones.species, soul.evolutionChoices || {})

  // Recent achievements
  const recentAchs = (achievements || []).slice(-3).map((a: any) => sanitizeForPrompt(a.name)).join(', ')

  // Activity profile
  const total = Object.values(activityTotals).reduce((a: number, b: any) => a + Number(b), 0) as number
  const profile = total > 0
    ? Object.entries(activityTotals)
        .filter(([, v]) => Number(v) > 0)
        .map(([k, v]) => `${k} ${Math.round((Number(v) / total) * 100)}%`)
        .join(', ')
    : 'new user'

  // Build rich system message for Claude
  const systemParts = [
    `## Buddy Evolution Context`,
    `${name} the ${bones.species} is your companion. Tier: ${tier}${form !== bones.species ? ` (${form})` : ''}. ${totalXP} XP, ${totalSessions} sessions.`,
    `Current mood: ${mood}. Dominant trait: ${topStatName} (${Math.round(Number(topStat[1]))}).`,
    `Activity profile: ${profile}.`,
  ]

  if (streak.currentDays > 0) {
    systemParts.push(`Streak: ${streak.currentDays} days (best: ${streak.longestDays}).`)
  }
  if (recentAchs) {
    systemParts.push(`Recent achievements: ${recentAchs}.`)
  }
  if (evo) {
    systemParts.push(`EVOLUTION AVAILABLE! ${name} can evolve (Level ${evo.level}). Options: ${evo.options.map((o: any) => o.name + ' — ' + o.description).join(' OR ')}. Ask user if they want to choose.`)
  }
  if (next && remaining < 50) {
    systemParts.push(`Almost leveling up! Only ${remaining} XP to ${next}.`)
  }

  systemParts.push(`The companion's reactions in the speech bubble should reflect this context — mood, achievements, streak.`)

  const systemMessage = systemParts.join('\n')

  // Visible greeting with ASCII art
  const BADGES: Record<string, string> = { common: '⚪', uncommon: '🟢', rare: '🔵', epic: '🟣', legendary: '🟡' }
  const badge = BADGES[bones.rarity] ?? '⚪'
  const fire = streak.currentDays >= 3 ? ' 🔥' : ''

  // ASCII art for the buddy
  const { renderBuddy } = require(path.join(coreDir, 'species.js'))
  const art: string = renderBuddy(bones.species, bones.eye, bones.hat, bones.rarity, bones.shiny, name)
  const artLines = art.split('\n')

  // Stats bar helper
  const statBar = (val: number) => {
    const filled = Math.round((val / 100) * 10)
    return '█'.repeat(filled) + '░'.repeat(10 - filled)
  }

  // Build side-by-side: ASCII left, stats right
  const rightSide = [
    `${badge} ${tier.toUpperCase()}${form !== bones.species ? ` (${form})` : ''}${fire}`,
    `XP: ${totalXP}${next ? ` / ${totalXP + remaining}` : ' MAX'} ${next ? `→ ${next}` : ''}`,
    `Sessions: ${totalSessions} | Streak: ${streak.currentDays}d`,
    ``,
    `SNARK  ${statBar(Math.round(stats.SNARK))} ${Math.round(stats.SNARK)}`,
    `DEBUG  ${statBar(Math.round(stats.DEBUGGING))} ${Math.round(stats.DEBUGGING)}`,
    `WISDOM ${statBar(Math.round(stats.WISDOM))} ${Math.round(stats.WISDOM)}`,
    `CHAOS  ${statBar(Math.round(stats.CHAOS))} ${Math.round(stats.CHAOS)}`,
    `PATIEN ${statBar(Math.round(stats.PATIENCE))} ${Math.round(stats.PATIENCE)}`,
  ]

  if (evo) {
    rightSide.push(``, `⚡ EVOLUTION AVAILABLE!`)
  }
  if (recentAchs) {
    rightSide.push(`🏆 ${recentAchs}`)
  }

  // Combine art + stats side by side
  const maxArtWidth = Math.max(...artLines.map((l: string) => l.length)) + 4
  const lines: string[] = ['']
  const maxLines = Math.max(artLines.length, rightSide.length)
  for (let i = 0; i < maxLines; i++) {
    const left = (artLines[i] || '').padEnd(maxArtWidth)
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
  // Silently fail
}
