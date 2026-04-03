/**
 * Achievement system — 30 achievements across 4 universal categories.
 * Each has rarity, XP bonus, and progress tracking.
 */

import type { AchievementDef, Achievement, BuddySoul, SessionMetrics } from './types.js'

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  // === CODING (10) ===
  { id: 'first-commit', name: 'First Commit', description: 'Make a git commit', category: 'coding', icon: '📝',
    condition: (_soul, session) => session.madeCommit },
  { id: 'bug-squasher', name: 'Bug Squasher', description: 'Run tests after editing code', category: 'coding', icon: '🐛',
    condition: (_soul, session) => session.ranTests && session.fileEdits > 0 },
  { id: 'refactoring-master', name: 'Refactoring Master', description: 'Edit 10+ files in one session', category: 'coding', icon: '🔧',
    condition: (_soul, session) => session.fileEdits >= 10 },
  { id: 'the-architect', name: 'The Architect', description: 'Edit 20+ files in one session', category: 'coding', icon: '🏗️',
    condition: (_soul, session) => session.fileEdits >= 20 },
  { id: 'code-marathon', name: 'Code Marathon', description: '100+ total file edits', category: 'coding', icon: '🏃',
    condition: (soul) => soul.activityTotals.coding >= 100 },
  { id: 'tool-master', name: 'Tool Master', description: '100+ tool calls in one session', category: 'coding', icon: '⚡',
    condition: (_soul, session) => Object.values(session.toolCounts).reduce((a, b) => a + b, 0) >= 100 },
  { id: 'first-test', name: 'First Test', description: 'Run tests in a session', category: 'coding', icon: '🧪',
    condition: (_soul, session) => session.ranTests },
  { id: 'persistence', name: 'Persistence', description: 'Complete work despite difficulties (20+ bash commands)', category: 'coding', icon: '💪',
    condition: (_soul, session) => session.bashCommands >= 20 && session.fileEdits > 0 },
  { id: 'getting-comfortable', name: 'Getting Comfortable', description: '10 sessions completed', category: 'coding', icon: '🛋️',
    condition: (soul) => soul.totalSessions >= 10 },
  { id: 'centurion', name: 'Centurion', description: '100 sessions completed', category: 'coding', icon: '🏛️',
    condition: (soul) => soul.totalSessions >= 100 },

  // === RESEARCH (8) ===
  { id: 'curious-mind', name: 'Curious Mind', description: '5+ web searches in one session', category: 'research', icon: '🔍',
    condition: (_soul, session) => session.webQueries >= 5 },
  { id: 'deep-diver', name: 'Deep Diver', description: 'Read 20+ files in one session', category: 'research', icon: '🤿',
    condition: (_soul, session) => session.filesRead >= 20 },
  { id: 'knowledge-seeker', name: 'Knowledge Seeker', description: '50+ total research activities', category: 'research', icon: '📚',
    condition: (soul) => soul.activityTotals.research >= 50 },
  { id: 'cross-domain', name: 'Cross-Domain', description: 'Coding + research in same session', category: 'research', icon: '🌐',
    condition: (_soul, session) => session.activity.coding > 0 && session.activity.research > 0 },
  { id: 'explorer', name: 'Explorer', description: 'Work in 3+ projects in one session', category: 'research', icon: '🗺️',
    condition: (_soul, session) => session.uniqueProjects >= 3 },
  { id: 'source-hunter', name: 'Source Hunter', description: '10+ web queries in one session', category: 'research', icon: '🎯',
    condition: (_soul, session) => session.webQueries >= 10 },
  { id: 'bookworm', name: 'Bookworm', description: 'Read 50+ files in one session', category: 'research', icon: '📖',
    condition: (_soul, session) => session.filesRead >= 50 },
  { id: 'polymath', name: 'Polymath', description: 'All 4 activity types in one session', category: 'research', icon: '🎓',
    condition: (_soul, session) =>
      session.activity.coding > 0 && session.activity.research > 0 &&
      session.activity.pm > 0 && session.activity.creative > 0 },

  // === PROJECT MANAGEMENT (6) ===
  { id: 'multi-tasker', name: 'Multi-Tasker', description: '3+ different project directories', category: 'pm', icon: '📋',
    condition: (_soul, session) => session.uniqueProjects >= 3 },
  { id: 'project-coordinator', name: 'Project Coordinator', description: '3+ task management actions', category: 'pm', icon: '📊',
    condition: (_soul, session) => (session.activity.pm ?? 0) >= 3 },
  { id: 'organized', name: 'Organized', description: '20+ sessions total', category: 'pm', icon: '🗂️',
    condition: (soul) => soul.totalSessions >= 20 },
  { id: 'streak-week', name: 'Streak: Week', description: '7 consecutive days', category: 'pm', icon: '🔥',
    condition: (soul) => soul.streak.currentDays >= 7 },
  { id: 'streak-month', name: 'Streak: Month', description: '30 consecutive days', category: 'pm', icon: '🌟',
    condition: (soul) => soul.streak.currentDays >= 30 },
  { id: 'veteran', name: 'Veteran', description: '500 sessions completed', category: 'pm', icon: '🎖️',
    condition: (soul) => soul.totalSessions >= 500 },

  // === CREATIVE (6) ===
  { id: 'wordsmith', name: 'Wordsmith', description: '5+ creative activities in one session', category: 'creative', icon: '✍️',
    condition: (_soul, session) => (session.activity.creative ?? 0) >= 5 },
  { id: 'visualizer', name: 'Visualizer', description: 'Generate a visualization', category: 'creative', icon: '🎨',
    condition: (_soul, session) => {
      const counts = session.toolCounts ?? {}
      return (counts['mcp__nanobanana__generate_diagram'] ?? 0) > 0 ||
        (counts['mcp__nanobanana__generate_image'] ?? 0) > 0
    } },
  { id: 'first-journal', name: 'First Journal', description: 'Complete your first session', category: 'creative', icon: '📖',
    condition: (soul) => soul.totalSessions >= 1 },
  { id: 'living-legend', name: 'Living Legend', description: '1000 sessions completed', category: 'creative', icon: '👑',
    condition: (soul) => soul.totalSessions >= 1000 },
  { id: 'ascended', name: 'Ascended', description: 'Reach the Ascended tier', category: 'creative', icon: '⭐',
    condition: (soul) => soul.tier === 'ascended' },
  { id: 'night-owl', name: 'Night Owl', description: 'Session started after midnight', category: 'creative', icon: '🦉',
    condition: (_soul, session) => {
      const hour = new Date(session.startedAt).getHours()
      return hour >= 0 && hour < 5
    } },
]

/** Check which new achievements are unlocked */
export function checkAchievements(
  soul: BuddySoul,
  session: SessionMetrics,
): { newAchievements: Achievement[]; soul: BuddySoul } {
  const existingIds = new Set(soul.achievements.map(a => a.id))
  const newAchievements: Achievement[] = []

  for (const def of ACHIEVEMENT_DEFS) {
    if (existingIds.has(def.id)) continue
    try {
      if (def.condition(soul, session)) {
        newAchievements.push({
          id: def.id,
          name: def.name,
          description: def.description,
          category: def.category,
          icon: def.icon,
          unlockedAt: new Date().toISOString(),
        })
      }
    } catch {
      // Skip broken achievement conditions
    }
  }

  return {
    newAchievements,
    soul: {
      ...soul,
      achievements: [...soul.achievements, ...newAchievements],
    },
  }
}
