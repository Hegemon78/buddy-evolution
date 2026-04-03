/**
 * Export card — shareable text stats card.
 */

import type { BuddySoul, StatName } from './types.js'
import { STAT_NAMES } from './types.js'

function statBar(value: number, width = 15): string {
  const filled = Math.round((value / 100) * width)
  return '█'.repeat(filled) + '░'.repeat(width - filled)
}

export function generateExportCard(soul: BuddySoul): string {
  const { name, bones, tier, totalXP, totalSessions, streak, achievements, activityTotals } = soul

  const RARITY_BADGE: Record<string, string> = {
    common: '⚪', uncommon: '🟢', rare: '🔵', epic: '🟣', legendary: '🟡',
  }

  const lines: string[] = [
    `╔══════════════════════════════════════╗`,
    `║  ${RARITY_BADGE[bones.rarity] ?? '⚪'} ${name} the ${bones.species}`.padEnd(39) + '║',
    `║  ${tier.toUpperCase()} | ${totalXP} XP | ${totalSessions} sessions`.padEnd(39) + '║',
    `╠══════════════════════════════════════╣`,
  ]

  // Stats
  for (const stat of STAT_NAMES) {
    const val = Math.round(soul.stats[stat])
    const bar = statBar(val)
    lines.push(`║  ${stat.padEnd(10)} ${bar} ${String(val).padStart(3)}  ║`)
  }

  lines.push(`╠══════════════════════════════════════╣`)

  // Activity
  const total = Object.values(activityTotals).reduce((a, b) => a + b, 0)
  if (total > 0) {
    const pcts = Object.entries(activityTotals)
      .filter(([, v]) => v > 0)
      .map(([k, v]) => `${k} ${Math.round((v / total) * 100)}%`)
      .join(' · ')
    lines.push(`║  ${pcts}`.padEnd(39) + '║')
  }

  // Streak
  lines.push(`║  Streak: ${streak.currentDays}d (best: ${streak.longestDays}d)`.padEnd(39) + '║')

  // Achievements
  if (achievements.length > 0) {
    const icons = achievements.slice(-5).map(a => a.icon).join(' ')
    lines.push(`║  ${icons} (${achievements.length} total)`.padEnd(39) + '║')
  }

  lines.push(`╚══════════════════════════════════════╝`)
  lines.push(`  buddy-evolution | github.com/Hegemon78/buddy-evolution-spec`)

  return lines.join('\n')
}
