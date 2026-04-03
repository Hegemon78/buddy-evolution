import { describe, it, expect } from 'vitest'
import { generateJournalEntry } from '../src/journal.js'
import { renderBuddy, renderBuddyCompact } from '../src/species.js'
import { createNewSoul } from '../src/soul-gen.js'
import { SPECIES } from '../src/types.js'
import type { SessionMetrics, Achievement } from '../src/types.js'

function makeSession(overrides: Partial<SessionMetrics> = {}): SessionMetrics {
  return {
    sessionId: 'test',
    startedAt: '2026-04-02T10:00:00Z',
    endedAt: '2026-04-02T11:00:00Z',
    toolCounts: {},
    activity: { coding: 5, research: 2, pm: 1, creative: 0 },
    fileEdits: 5,
    bashCommands: 3,
    webQueries: 2,
    filesRead: 4,
    uniqueProjects: 1,
    ranTests: true,
    madeCommit: false,
    ...overrides,
  }
}

describe('generateJournalEntry', () => {
  it('generates valid markdown', () => {
    const soul = createNewSoul('journal-test', 'Quibble')
    soul.totalSessions = 42
    soul.totalXP = 723
    soul.tier = 'adult'

    const entry = generateJournalEntry({
      soul,
      session: makeSession(),
      xpGained: 15,
      tierChanged: false,
      previousTier: 'adult',
      newAchievements: [],
    })

    expect(entry).toContain('## 2026-04-02 — Session #42')
    expect(entry).toContain('**Activity:**')
    expect(entry).toContain('**XP:** +15')
    expect(entry).toContain('**Stats:**')
  })

  it('shows tier change', () => {
    const soul = createNewSoul('tier-test', 'Spark')
    soul.totalSessions = 10
    soul.tier = 'juvenile'

    const entry = generateJournalEntry({
      soul,
      session: makeSession(),
      xpGained: 20,
      tierChanged: true,
      previousTier: 'hatchling',
      newAchievements: [],
    })

    expect(entry).toContain('**EVOLVED!** hatchling → juvenile')
  })

  it('shows achievements', () => {
    const soul = createNewSoul('ach-test', 'Buddy')
    soul.totalSessions = 1

    const ach: Achievement = {
      id: 'first-commit',
      name: 'First Commit',
      description: 'Made first commit',
      category: 'coding',
      icon: '📝',
      unlockedAt: '2026-04-02T11:00:00Z',
    }
    soul.achievements = [ach]

    const entry = generateJournalEntry({
      soul,
      session: makeSession({ madeCommit: true }),
      xpGained: 10,
      tierChanged: false,
      previousTier: 'hatchling',
      newAchievements: [ach],
    })

    expect(entry).toContain('📝 First Commit')
  })

  it('shows activity breakdown', () => {
    const soul = createNewSoul('act-test', 'Test')
    soul.totalSessions = 5

    const entry = generateJournalEntry({
      soul,
      session: makeSession({ activity: { coding: 3, research: 5, pm: 0, creative: 2 } }),
      xpGained: 8,
      tierChanged: false,
      previousTier: 'hatchling',
      newAchievements: [],
    })

    expect(entry).toContain('Coding')
    expect(entry).toContain('Research')
    expect(entry).toContain('Creative')
  })
})

describe('renderBuddy', () => {
  it('renders ASCII art for all 18 species', () => {
    for (const species of SPECIES) {
      const art = renderBuddy(species, '·', 'none', 'common', false, 'Test')
      expect(art.length).toBeGreaterThan(10)
      expect(art).toContain('Test')
      expect(art).toContain(species)
    }
  })

  it('includes hat for non-common', () => {
    const art = renderBuddy('turtle', '✦', 'crown', 'rare', false, 'Rex')
    expect(art).toContain('👑')
  })

  it('includes shiny mark', () => {
    const art = renderBuddy('cat', '◉', 'none', 'legendary', true, 'Shimmer')
    expect(art).toContain('✨')
  })

  it('includes rarity badge', () => {
    const art = renderBuddy('dragon', '×', 'wizard', 'epic', false, 'Drake')
    expect(art).toContain('🟣')
  })
})

describe('renderBuddyCompact', () => {
  it('returns one-line description', () => {
    const line = renderBuddyCompact('turtle', 'rare', 'Quibble')
    expect(line).toBe('🔵 Quibble the turtle')
  })
})
