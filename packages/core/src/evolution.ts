/**
 * Evolution engine — processes session end, updates soul state.
 */

import type { BuddySoul, SessionMetrics, EvolutionTier, ActivityCategory, SubLevelInfo } from './types.js'
import { TIER_THRESHOLDS, EVOLUTION_TIERS, SUBLEVEL_SPANS } from './types.js'
import { calculateSessionXP, updateStreak } from './xp.js'
import { growStats } from './stats.js'
import { checkAchievements } from './achievements.js'
import { getAvailableEvolution } from './evolution-paths.js'

/** Resolve tier from total XP */
export function resolveTier(totalXP: number): EvolutionTier {
  for (let i = EVOLUTION_TIERS.length - 1; i >= 0; i--) {
    if (totalXP >= TIER_THRESHOLDS[EVOLUTION_TIERS[i]]) {
      return EVOLUTION_TIERS[i]
    }
  }
  return 'hatchling'
}

/** XP needed for next tier */
export function xpToNextTier(totalXP: number): { current: EvolutionTier; next: EvolutionTier | null; remaining: number } {
  const current = resolveTier(totalXP)
  const idx = EVOLUTION_TIERS.indexOf(current)

  if (idx >= EVOLUTION_TIERS.length - 1) {
    return { current, next: null, remaining: 0 }
  }

  const next = EVOLUTION_TIERS[idx + 1]
  return { current, next, remaining: TIER_THRESHOLDS[next] - totalXP }
}

/** Compute sublevel within a tier (1–4) and progress within that sublevel */
export function getSubLevel(totalXP: number): SubLevelInfo {
  const tier = resolveTier(totalXP)
  const tierStart = TIER_THRESHOLDS[tier]
  const span = SUBLEVEL_SPANS[tier]
  const xpIntoTier = totalXP - tierStart

  const rawSublevel = Math.floor(xpIntoTier / span)
  const sublevel = Math.min(rawSublevel, 3) as 0 | 1 | 2 | 3
  const xpIntoSublevel = xpIntoTier - sublevel * span
  const progress = Math.min(xpIntoSublevel / span, 1)

  return {
    tier,
    sublevel: (sublevel + 1) as 1 | 2 | 3 | 4,
    progress: Math.round(progress * 1000) / 1000,
  }
}

export interface EvolutionResult {
  soul: BuddySoul
  xpGained: number
  tierChanged: boolean
  previousTier: EvolutionTier
  newAchievements: string[]
  evolutionAvailable: boolean
}

/** Process session end — main entry point */
export function processSessionEnd(soul: BuddySoul, session: SessionMetrics, projectPath?: string): EvolutionResult {
  const previousTier = soul.tier
  const today = session.endedAt ? session.endedAt.slice(0, 10) : new Date().toISOString().slice(0, 10)

  // 1. Update streak
  const newStreak = updateStreak(soul.streak, today)

  // 2. Calculate XP
  const xpGained = calculateSessionXP(session, newStreak)

  // 3. Grow stats
  const newStats = growStats(soul.stats, soul.bones.baseStats, session)

  // 4. Update activity totals
  const newTotals = { ...soul.activityTotals }
  for (const cat of ['coding', 'research', 'pm', 'creative'] as ActivityCategory[]) {
    newTotals[cat] += session.activity[cat] ?? 0
  }

  // 5. Resolve tier
  const newTotalXP = soul.totalXP + xpGained
  const newTier = resolveTier(newTotalXP)

  // 6. Update per-project stats
  const projects = { ...(soul.projects ?? {}) }
  if (projectPath) {
    const existing = projects[projectPath] ?? { xp: 0, sessions: 0, fileEdits: 0, lastActive: '' }
    projects[projectPath] = {
      xp: existing.xp + xpGained,
      sessions: existing.sessions + 1,
      fileEdits: existing.fileEdits + session.fileEdits,
      lastActive: today,
    }
  }

  // 7. Check achievements + evolution availability
  const updatedSoul: BuddySoul = {
    ...soul,
    totalXP: newTotalXP,
    tier: newTier,
    stats: newStats,
    streak: newStreak,
    totalSessions: soul.totalSessions + 1,
    activityTotals: newTotals,
    projects,
  }

  const { newAchievements, soul: soulWithAchievements } = checkAchievements(updatedSoul, session)

  // Check if evolution choice is available
  const evoAvailable = getAvailableEvolution(
    soulWithAchievements.bones.species,
    soulWithAchievements.totalXP,
    soulWithAchievements.evolutionChoices ?? {},
  )

  return {
    soul: soulWithAchievements,
    xpGained,
    tierChanged: newTier !== previousTier,
    previousTier,
    newAchievements: newAchievements.map(a => a.id),
    evolutionAvailable: evoAvailable !== null,
  }
}
