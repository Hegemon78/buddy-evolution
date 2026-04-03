/**
 * XP calculation engine.
 * Converts session metrics into XP with streak multiplier.
 */

import type { SessionMetrics, StreakInfo } from './types.js'

const MAX_BASE_XP = 50
const STREAK_INCREMENT = 0.15
const MAX_STREAK_MULTIPLIER = 2.0
const TEST_BONUS = 5
const COMMIT_BONUS = 3

/** Calculate streak multiplier: 1.0 base, +0.15 per day, max 2.0 */
export function getStreakMultiplier(streakDays: number): number {
  if (streakDays <= 0) return 1.0
  return Math.min(MAX_STREAK_MULTIPLIER, 1.0 + (streakDays - 1) * STREAK_INCREMENT)
}

/** Update streak based on session date */
export function updateStreak(streak: StreakInfo, sessionDate: string): StreakInfo {
  if (!streak.lastSessionDate) {
    return { currentDays: 1, longestDays: Math.max(1, streak.longestDays), lastSessionDate: sessionDate }
  }

  const last = new Date(streak.lastSessionDate + 'T00:00:00')
  const current = new Date(sessionDate + 'T00:00:00')
  const diffDays = Math.round((current.getTime() - last.getTime()) / 86400000)

  if (diffDays === 0) {
    return { ...streak } // Same day
  }

  if (diffDays === 1) {
    const newStreak = streak.currentDays + 1
    return {
      currentDays: newStreak,
      longestDays: Math.max(newStreak, streak.longestDays),
      lastSessionDate: sessionDate,
    }
  }

  // Gap — reset streak
  return { currentDays: 1, longestDays: streak.longestDays, lastSessionDate: sessionDate }
}

/** Calculate base XP from session metrics */
export function calculateBaseXP(session: SessionMetrics): number {
  const toolXP =
    session.fileEdits * 2 +
    session.bashCommands * 1 +
    session.webQueries * 1.5 +
    session.filesRead * 0.5 +
    (session.activity.pm ?? 0) * 2 +
    (session.activity.creative ?? 0) * 1.5

  return Math.min(MAX_BASE_XP, Math.floor(toolXP))
}

/** Calculate total session XP with streak and bonuses */
export function calculateSessionXP(session: SessionMetrics, streak: StreakInfo): number {
  const base = calculateBaseXP(session)
  const bonus = (session.ranTests ? TEST_BONUS : 0) + (session.madeCommit ? COMMIT_BONUS : 0)
  const multiplier = getStreakMultiplier(streak.currentDays)
  return Math.floor((base + bonus) * multiplier)
}
