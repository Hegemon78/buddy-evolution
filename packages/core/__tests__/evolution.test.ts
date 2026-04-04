import { describe, it, expect } from 'vitest'
import { createNewSoul } from '../src/soul-gen.js'
import { resolveTier, xpToNextTier, processSessionEnd, getSubLevel } from '../src/evolution.js'
import { getStreakMultiplier, updateStreak, calculateBaseXP, calculateSessionXP } from '../src/xp.js'
import { calculateRawGrowth, applyDiminishingReturns } from '../src/stats.js'
import { ACHIEVEMENT_DEFS, checkAchievements } from '../src/achievements.js'
import type { SessionMetrics, StreakInfo } from '../src/types.js'

// Helper: create a minimal session
function makeSession(overrides: Partial<SessionMetrics> = {}): SessionMetrics {
  return {
    sessionId: 'test-session',
    startedAt: '2026-04-01T10:00:00Z',
    endedAt: '2026-04-01T11:00:00Z',
    toolCounts: {},
    activity: { coding: 5, research: 2, pm: 0, creative: 0 },
    fileEdits: 5,
    bashCommands: 3,
    webQueries: 2,
    filesRead: 4,
    uniqueProjects: 1,
    ranTests: false,
    madeCommit: false,
    ...overrides,
  }
}

// === Tier Resolution ===

describe('resolveTier', () => {
  it('0 XP = hatchling', () => expect(resolveTier(0)).toBe('hatchling'))
  it('99 XP = hatchling', () => expect(resolveTier(99)).toBe('hatchling'))
  it('100 XP = juvenile', () => expect(resolveTier(100)).toBe('juvenile'))
  it('500 XP = adult', () => expect(resolveTier(500)).toBe('adult'))
  it('2000 XP = elder', () => expect(resolveTier(2000)).toBe('elder'))
  it('10000 XP = ascended', () => expect(resolveTier(10000)).toBe('ascended'))
  it('99999 XP = ascended', () => expect(resolveTier(99999)).toBe('ascended'))
})

describe('xpToNextTier', () => {
  it('shows remaining XP to juvenile', () => {
    const info = xpToNextTier(50)
    expect(info.current).toBe('hatchling')
    expect(info.next).toBe('juvenile')
    expect(info.remaining).toBe(50)
  })

  it('ascended has no next', () => {
    const info = xpToNextTier(15000)
    expect(info.current).toBe('ascended')
    expect(info.next).toBeNull()
  })
})

// === Streak ===

describe('streak', () => {
  it('first session starts streak at 1', () => {
    const s = updateStreak({ currentDays: 0, longestDays: 0, lastSessionDate: '' }, '2026-04-01')
    expect(s.currentDays).toBe(1)
  })

  it('same day does not increment', () => {
    const s = updateStreak({ currentDays: 3, longestDays: 3, lastSessionDate: '2026-04-01' }, '2026-04-01')
    expect(s.currentDays).toBe(3)
  })

  it('next day increments', () => {
    const s = updateStreak({ currentDays: 3, longestDays: 3, lastSessionDate: '2026-04-01' }, '2026-04-02')
    expect(s.currentDays).toBe(4)
  })

  it('2-day gap resets to 1', () => {
    const s = updateStreak({ currentDays: 5, longestDays: 5, lastSessionDate: '2026-04-01' }, '2026-04-04')
    expect(s.currentDays).toBe(1)
  })

  it('longestDays tracks record', () => {
    const s = updateStreak({ currentDays: 3, longestDays: 5, lastSessionDate: '2026-04-01' }, '2026-04-02')
    expect(s.longestDays).toBe(5) // 4 < 5, no change
  })
})

describe('getStreakMultiplier', () => {
  it('0 days = 1.0x', () => expect(getStreakMultiplier(0)).toBe(1.0))
  it('1 day = 1.0x', () => expect(getStreakMultiplier(1)).toBe(1.0))
  it('2 days = 1.15x', () => expect(getStreakMultiplier(2)).toBeCloseTo(1.15))
  it('caps at 2.0x', () => expect(getStreakMultiplier(100)).toBe(2.0))
})

// === XP ===

describe('calculateBaseXP', () => {
  it('caps at 50', () => {
    const session = makeSession({ fileEdits: 100, bashCommands: 100 })
    expect(calculateBaseXP(session)).toBe(50)
  })

  it('calculates from activity mix', () => {
    const session = makeSession({ fileEdits: 5, bashCommands: 3, webQueries: 2, filesRead: 4 })
    const xp = calculateBaseXP(session)
    expect(xp).toBeGreaterThan(0)
    expect(xp).toBeLessThanOrEqual(50)
  })
})

describe('calculateSessionXP', () => {
  it('adds test and commit bonuses', () => {
    const session = makeSession({ ranTests: true, madeCommit: true })
    const streak: StreakInfo = { currentDays: 1, longestDays: 1, lastSessionDate: '2026-04-01' }
    const withBonuses = calculateSessionXP(session, streak)

    const noBonus = makeSession({ ranTests: false, madeCommit: false })
    const without = calculateSessionXP(noBonus, streak)

    expect(withBonuses).toBeGreaterThan(without)
  })
})

// === Stats Growth ===

describe('stats growth', () => {
  it('raw growth > 0 for active session', () => {
    const session = makeSession({ fileEdits: 10, ranTests: true })
    expect(calculateRawGrowth('DEBUGGING', session)).toBeGreaterThan(0)
  })

  it('diminishing returns reduces growth at high levels', () => {
    const full = applyDiminishingReturns(10, 0)
    const half = applyDiminishingReturns(10, 100)
    expect(half).toBeCloseTo(full / 2, 1)
  })

  it('zero raw growth = zero effective growth', () => {
    expect(applyDiminishingReturns(0, 50)).toBe(0)
  })
})

// === Achievements ===

describe('achievements', () => {
  it('first-commit unlocks on commit', () => {
    const soul = createNewSoul('ach-test', 'Test')
    const session = makeSession({ madeCommit: true })
    const { newAchievements } = checkAchievements(soul, session)
    expect(newAchievements.map(a => a.id)).toContain('first-commit')
  })

  it('does not duplicate achievements', () => {
    let soul = createNewSoul('dup-test', 'Test')
    const session = makeSession({ madeCommit: true })

    const r1 = checkAchievements(soul, session)
    soul = r1.soul

    const r2 = checkAchievements(soul, session)
    expect(r2.newAchievements).toHaveLength(0)
  })

  it('curious-mind requires 5+ web queries', () => {
    const soul = createNewSoul('curious-test', 'Test')
    const session = makeSession({ webQueries: 5 })
    const { newAchievements } = checkAchievements(soul, session)
    expect(newAchievements.map(a => a.id)).toContain('curious-mind')
  })

  it('cross-domain requires both coding and research', () => {
    const soul = createNewSoul('cross-test', 'Test')
    const session = makeSession({ activity: { coding: 3, research: 2, pm: 0, creative: 0 } })
    const { newAchievements } = checkAchievements(soul, session)
    expect(newAchievements.map(a => a.id)).toContain('cross-domain')
  })

  it('all 30 achievement defs exist', () => {
    expect(ACHIEVEMENT_DEFS).toHaveLength(30)
  })
})

// === Sublevels ===

describe('getSubLevel', () => {
  // Hatchling: 0–99, span=25 → sublevels at 0, 25, 50, 75
  it('0 XP = hatchling.1, progress 0', () => {
    const s = getSubLevel(0)
    expect(s.tier).toBe('hatchling')
    expect(s.sublevel).toBe(1)
    expect(s.progress).toBe(0)
  })

  it('12 XP = hatchling.1, ~0.48 progress', () => {
    const s = getSubLevel(12)
    expect(s.tier).toBe('hatchling')
    expect(s.sublevel).toBe(1)
    expect(s.progress).toBeCloseTo(0.48, 1)
  })

  it('25 XP = hatchling.2', () => {
    const s = getSubLevel(25)
    expect(s.tier).toBe('hatchling')
    expect(s.sublevel).toBe(2)
    expect(s.progress).toBe(0)
  })

  it('50 XP = hatchling.3', () => {
    const s = getSubLevel(50)
    expect(s.tier).toBe('hatchling')
    expect(s.sublevel).toBe(3)
  })

  it('75 XP = hatchling.4', () => {
    const s = getSubLevel(75)
    expect(s.tier).toBe('hatchling')
    expect(s.sublevel).toBe(4)
  })

  it('99 XP = hatchling.4 (capped)', () => {
    const s = getSubLevel(99)
    expect(s.tier).toBe('hatchling')
    expect(s.sublevel).toBe(4)
  })

  // Juvenile: 100–499, span=100 → sublevels at 100, 200, 300, 400
  it('100 XP = juvenile.1', () => {
    const s = getSubLevel(100)
    expect(s.tier).toBe('juvenile')
    expect(s.sublevel).toBe(1)
    expect(s.progress).toBe(0)
  })

  it('250 XP = juvenile.2, 0.5 progress', () => {
    const s = getSubLevel(250)
    expect(s.tier).toBe('juvenile')
    expect(s.sublevel).toBe(2)
    expect(s.progress).toBe(0.5)
  })

  it('499 XP = juvenile.4', () => {
    const s = getSubLevel(499)
    expect(s.tier).toBe('juvenile')
    expect(s.sublevel).toBe(4)
  })

  // Adult: 500–1999, span=375
  it('500 XP = adult.1', () => {
    const s = getSubLevel(500)
    expect(s.tier).toBe('adult')
    expect(s.sublevel).toBe(1)
  })

  it('875 XP = adult.2', () => {
    const s = getSubLevel(875)
    expect(s.tier).toBe('adult')
    expect(s.sublevel).toBe(2)
  })

  // Elder: 2000–9999, span=2000
  it('2000 XP = elder.1', () => {
    const s = getSubLevel(2000)
    expect(s.tier).toBe('elder')
    expect(s.sublevel).toBe(1)
  })

  it('6000 XP = elder.3', () => {
    const s = getSubLevel(6000)
    expect(s.tier).toBe('elder')
    expect(s.sublevel).toBe(3)
  })

  // Ascended: 10000+, span=10000
  it('10000 XP = ascended.1', () => {
    const s = getSubLevel(10000)
    expect(s.tier).toBe('ascended')
    expect(s.sublevel).toBe(1)
  })

  it('30000 XP = ascended.3', () => {
    const s = getSubLevel(30000)
    expect(s.tier).toBe('ascended')
    expect(s.sublevel).toBe(3)
  })

  it('50000 XP = ascended.4 (capped at sublevel 4)', () => {
    const s = getSubLevel(50000)
    expect(s.tier).toBe('ascended')
    expect(s.sublevel).toBe(4)
  })

  it('progress is between 0 and 1', () => {
    for (const xp of [0, 13, 50, 99, 100, 250, 500, 2000, 10000, 99999]) {
      const s = getSubLevel(xp)
      expect(s.progress).toBeGreaterThanOrEqual(0)
      expect(s.progress).toBeLessThanOrEqual(1)
    }
  })
})

// === Full Evolution ===

describe('processSessionEnd', () => {
  it('increases XP and session count', () => {
    const soul = createNewSoul('evo-test', 'Buddy')
    const session = makeSession()
    const result = processSessionEnd(soul, session)

    expect(result.xpGained).toBeGreaterThan(0)
    expect(result.soul.totalXP).toBeGreaterThan(0)
    expect(result.soul.totalSessions).toBe(1)
  })

  it('detects tier change', () => {
    let soul = createNewSoul('tier-test', 'Buddy')
    soul.totalXP = 98 // Close to juvenile threshold (100)

    const session = makeSession({ fileEdits: 10 }) // Should push over
    const result = processSessionEnd(soul, session)

    if (result.soul.totalXP >= 100) {
      expect(result.tierChanged).toBe(true)
      expect(result.soul.tier).toBe('juvenile')
    }
  })

  it('accumulates activity totals', () => {
    const soul = createNewSoul('act-test', 'Buddy')
    const session = makeSession({ activity: { coding: 5, research: 3, pm: 1, creative: 2 } })
    const result = processSessionEnd(soul, session)

    expect(result.soul.activityTotals.coding).toBe(5)
    expect(result.soul.activityTotals.research).toBe(3)
  })
})
