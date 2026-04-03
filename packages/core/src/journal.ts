/**
 * Buddy Journal — generates markdown session entries.
 * Tracks all activity types, not just coding.
 */

import type { BuddySoul, SessionMetrics, Achievement } from './types.js'

export interface JournalContext {
  soul: BuddySoul
  session: SessionMetrics
  xpGained: number
  tierChanged: boolean
  previousTier: string
  newAchievements: Achievement[]
}

export function generateJournalEntry(ctx: JournalContext): string {
  const { soul, session, xpGained, tierChanged, previousTier, newAchievements } = ctx
  const date = session.endedAt ? session.endedAt.slice(0, 10) : new Date().toISOString().slice(0, 10)

  const lines: string[] = []

  // Header
  lines.push(`## ${date} — Session #${soul.totalSessions}`)
  lines.push('')

  // Activity breakdown
  const activities: string[] = []
  if (session.activity.coding > 0) {
    const details: string[] = []
    if (session.fileEdits > 0) details.push(`${session.fileEdits} edits`)
    if (session.ranTests) details.push('tests')
    if (session.madeCommit) details.push('commit')
    activities.push(`Coding${details.length ? ` (${details.join(', ')})` : ''}`)
  }
  if (session.activity.research > 0) {
    const details: string[] = []
    if (session.webQueries > 0) details.push(`${session.webQueries} queries`)
    if (session.filesRead > 0) details.push(`${session.filesRead} files read`)
    activities.push(`Research${details.length ? ` (${details.join(', ')})` : ''}`)
  }
  if (session.activity.pm > 0) {
    activities.push('Project Management')
  }
  if (session.activity.creative > 0) {
    activities.push('Creative')
  }

  lines.push(`**Activity:** ${activities.length > 0 ? activities.join(' + ') : 'General usage'}`)

  // XP and tier
  const streakMultiplier = Math.min(2.0, 1.0 + Math.max(0, soul.streak.currentDays - 1) * 0.15)
  lines.push(`**XP:** +${xpGained} (streak x${streakMultiplier.toFixed(1)}) | Total: ${soul.totalXP} | ${soul.tier}`)

  // Top stats
  const topStats = (Object.entries(soul.stats) as [string, number][])
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([name, val]) => `${name} ${Math.round(val)}`)
    .join(', ')
  lines.push(`**Stats:** ${topStats}`)

  // Tier evolution
  if (tierChanged) {
    lines.push(`**EVOLVED!** ${previousTier} → ${soul.tier}`)
  }

  // Achievements
  if (newAchievements.length > 0) {
    const achStr = newAchievements.map(a => `${a.icon} ${a.name}`).join(', ')
    lines.push(`**Unlocked:** ${achStr}`)
  }

  // Streak
  if (soul.streak.currentDays > 1) {
    lines.push(`**Streak:** Day ${soul.streak.currentDays} (best: ${soul.streak.longestDays})`)
  }

  lines.push('')
  return lines.join('\n')
}
