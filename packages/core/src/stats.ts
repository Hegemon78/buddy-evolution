/**
 * Stat growth system with diminishing returns.
 * Each stat grows from specific session activities.
 */

import type { Stats, StatName, SessionMetrics } from './types.js'

/** Raw stat growth from a session */
export function calculateRawGrowth(stat: StatName, session: SessionMetrics): number {
  switch (stat) {
    case 'DEBUGGING':
      return (session.fileEdits * 2 + (session.ranTests ? 5 : 0)) * 0.1

    case 'WISDOM':
      return (session.filesRead * 0.3 + session.webQueries * 0.5)

    case 'CHAOS':
      return (session.activity.creative ?? 0) * 0.3 + (session.uniqueProjects > 1 ? 2 : 0)

    case 'PATIENCE':
      return (session.bashCommands * 0.05 + session.filesRead * 0.02)

    case 'SNARK':
      return (session.activity.pm ?? 0) * 0.2 + (session.madeCommit ? 1 : 0)

    default:
      return 0
  }
}

/** Apply diminishing returns: growth * (100 / (100 + currentGrowth)) */
export function applyDiminishingReturns(rawGrowth: number, currentBonus: number): number {
  if (rawGrowth <= 0) return 0
  return rawGrowth * (100 / (100 + currentBonus))
}

/** Grow all stats based on session, returns new stats */
export function growStats(currentStats: Stats, baseStats: Stats, session: SessionMetrics): Stats {
  const updated = { ...currentStats }

  for (const stat of ['DEBUGGING', 'PATIENCE', 'CHAOS', 'WISDOM', 'SNARK'] as StatName[]) {
    const currentBonus = currentStats[stat] - baseStats[stat]
    const raw = calculateRawGrowth(stat, session)
    const growth = applyDiminishingReturns(raw, Math.max(0, currentBonus))
    updated[stat] = Math.min(100, currentStats[stat] + growth)
  }

  return updated
}
