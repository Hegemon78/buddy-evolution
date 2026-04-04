import { describe, it, expect } from 'vitest'
import {
  defaultEmotionalState,
  applyTimeDecay,
  resolveMood,
  applySessionStartRecovery,
  applySessionEndRecovery,
  applyInteractionRecovery,
  applyEvolutionBoost,
  pushMoodSnapshot,
  canInteract,
  computeRelationshipStage,
} from '../src/emotional-state.js'
import type { EmotionalState, StreakInfo, InteractionEntry } from '../src/types.js'

function makeState(overrides: Partial<EmotionalState> = {}): EmotionalState {
  return { ...defaultEmotionalState(), ...overrides }
}

const defaultStreak: StreakInfo = { currentDays: 1, longestDays: 1, lastSessionDate: '2026-04-03' }

describe('defaultEmotionalState', () => {
  it('returns sensible defaults', () => {
    const state = defaultEmotionalState()
    expect(state.mood).toBe('curious')
    expect(state.energy).toBe(70)
    expect(state.affection).toBe(50)
    expect(state.excitement).toBe(0)
    expect(state.moodHistory).toEqual([])
  })
})

describe('applyTimeDecay', () => {
  it('decays energy by 2/hour', () => {
    const base = makeState({ energy: 80 })
    const fiveHoursLater = new Date(new Date(base.lastInteraction).getTime() + 5 * 3600 * 1000)
    const result = applyTimeDecay(base, fiveHoursLater)
    expect(result.energy).toBe(70) // 80 - 5*2
  })

  it('decays affection by 0.5/hour', () => {
    const base = makeState({ affection: 60 })
    const tenHoursLater = new Date(new Date(base.lastInteraction).getTime() + 10 * 3600 * 1000)
    const result = applyTimeDecay(base, tenHoursLater)
    expect(result.affection).toBe(55) // 60 - 10*0.5
  })

  it('decays excitement by 5/hour', () => {
    const base = makeState({ excitement: 80 })
    const threeHoursLater = new Date(new Date(base.lastInteraction).getTime() + 3 * 3600 * 1000)
    const result = applyTimeDecay(base, threeHoursLater)
    expect(result.excitement).toBe(65) // 80 - 3*5
  })

  it('floors energy at 10', () => {
    const base = makeState({ energy: 20 })
    const dayLater = new Date(new Date(base.lastInteraction).getTime() + 24 * 3600 * 1000)
    const result = applyTimeDecay(base, dayLater)
    expect(result.energy).toBe(10) // floor
  })

  it('floors affection at 15', () => {
    const base = makeState({ affection: 20 })
    const weekLater = new Date(new Date(base.lastInteraction).getTime() + 168 * 3600 * 1000)
    const result = applyTimeDecay(base, weekLater)
    expect(result.affection).toBe(15) // floor
  })

  it('floors excitement at 0', () => {
    const base = makeState({ excitement: 10 })
    const dayLater = new Date(new Date(base.lastInteraction).getTime() + 24 * 3600 * 1000)
    const result = applyTimeDecay(base, dayLater)
    expect(result.excitement).toBe(0)
  })

  it('does not decay with zero elapsed time', () => {
    const base = makeState({ energy: 50, affection: 50, excitement: 50 })
    const result = applyTimeDecay(base, new Date(base.lastInteraction))
    expect(result.energy).toBe(50)
    expect(result.affection).toBe(50)
    expect(result.excitement).toBe(50)
  })
})

describe('resolveMood', () => {
  it('returns tired after 7 days of neglect', () => {
    const weekAgo = new Date(Date.now() - 168 * 3600 * 1000).toISOString()
    const state = makeState({ lastInteraction: weekAgo, energy: 100, affection: 100 })
    expect(resolveMood(state, 'cheerful', defaultStreak)).toBe('tired')
  })

  it('returns lonely after 3 days of neglect', () => {
    const threeDaysAgo = new Date(Date.now() - 73 * 3600 * 1000).toISOString()
    const state = makeState({ lastInteraction: threeDaysAgo, energy: 100, affection: 100 })
    expect(resolveMood(state, 'cheerful', defaultStreak)).toBe('lonely')
  })

  it('returns excited when excitement > 70', () => {
    const state = makeState({ excitement: 80, energy: 50, affection: 50 })
    expect(resolveMood(state, 'stoic', defaultStreak)).toBe('excited')
  })

  it('returns tired when energy < 20', () => {
    const state = makeState({ energy: 15, excitement: 0, affection: 50 })
    expect(resolveMood(state, 'cheerful', defaultStreak)).toBe('tired')
  })

  it('returns proud on 7+ day streak with energy', () => {
    const streak: StreakInfo = { currentDays: 7, longestDays: 7, lastSessionDate: '2026-04-03' }
    const state = makeState({ energy: 60, excitement: 0, affection: 50 })
    expect(resolveMood(state, 'stoic', streak)).toBe('proud')
  })

  it('returns happy when affection > 80 and energy > 50', () => {
    const state = makeState({ energy: 60, affection: 85, excitement: 0 })
    expect(resolveMood(state, 'stoic', defaultStreak)).toBe('happy')
  })

  it('applies personality bias when conditions are neutral', () => {
    const state = makeState({ energy: 50, affection: 50, excitement: 0 })
    expect(resolveMood(state, 'sarcastic', defaultStreak)).toBe('grumpy')
    expect(resolveMood(state, 'zen', defaultStreak)).toBe('zen')
    expect(resolveMood(state, 'chaotic', defaultStreak)).toBe('mischievous')
  })

  it('returns content as fallback', () => {
    const state = makeState({ energy: 40, affection: 40, excitement: 0 })
    // stoic has no bias
    expect(resolveMood(state, 'stoic', defaultStreak)).toBe('content')
  })
})

describe('recovery functions', () => {
  it('applySessionStartRecovery adds energy and affection', () => {
    const state = makeState({ energy: 30, affection: 20 })
    const result = applySessionStartRecovery(state)
    expect(result.energy).toBe(50)
    expect(result.affection).toBe(25)
  })

  it('applySessionEndRecovery adds energy, affection, excitement', () => {
    const state = makeState({ energy: 40, affection: 30, excitement: 10 })
    const result = applySessionEndRecovery(state, 50, 2)
    expect(result.energy).toBe(50) // +10
    expect(result.affection).toBe(33) // +3
    expect(result.excitement).toBe(70) // 10 + 2*25 + min(50/5, 20)=10 = 70
  })

  it('caps values at 100', () => {
    const state = makeState({ energy: 95, affection: 98, excitement: 90 })
    const result = applySessionStartRecovery(state)
    expect(result.energy).toBe(100)
    expect(result.affection).toBe(100)
  })

  it('applyInteractionRecovery pet boosts affection +10, energy +5', () => {
    const state = makeState({ affection: 50, energy: 50 })
    const result = applyInteractionRecovery(state, 'pet')
    expect(result.affection).toBe(60)
    expect(result.energy).toBe(55)
  })

  it('applyInteractionRecovery talk boosts affection +8, energy +3', () => {
    const state = makeState({ affection: 50, energy: 50 })
    const result = applyInteractionRecovery(state, 'talk')
    expect(result.affection).toBe(58)
    expect(result.energy).toBe(53)
  })

  it('applyEvolutionBoost maxes excitement and boosts affection', () => {
    const state = makeState({ excitement: 10, affection: 50 })
    const result = applyEvolutionBoost(state)
    expect(result.excitement).toBe(100)
    expect(result.affection).toBe(70)
  })
})

describe('pushMoodSnapshot', () => {
  it('adds snapshot and keeps max 10', () => {
    let state = makeState({ mood: 'happy', moodHistory: [] })
    for (let i = 0; i < 12; i++) {
      state = { ...state, mood: i % 2 === 0 ? 'happy' : 'content' }
      state = pushMoodSnapshot(state, 'test')
    }
    expect(state.moodHistory.length).toBe(10)
  })
})

describe('canInteract', () => {
  it('allows first pet interaction', () => {
    expect(canInteract([], 'pet')).toBe(true)
  })

  it('blocks pet within 5 minutes', () => {
    const log: InteractionEntry[] = [
      { type: 'pet', timestamp: new Date().toISOString() },
    ]
    expect(canInteract(log, 'pet')).toBe(false)
  })

  it('allows pet after 5 minutes', () => {
    const log: InteractionEntry[] = [
      { type: 'pet', timestamp: new Date(Date.now() - 6 * 60 * 1000).toISOString() },
    ]
    expect(canInteract(log, 'pet')).toBe(true)
  })

  it('always allows talk', () => {
    const log: InteractionEntry[] = [
      { type: 'talk', timestamp: new Date().toISOString() },
    ]
    expect(canInteract(log, 'talk')).toBe(true)
  })
})

describe('computeRelationshipStage', () => {
  it('maps session count to stages', () => {
    expect(computeRelationshipStage(0)).toBe('stranger')
    expect(computeRelationshipStage(4)).toBe('stranger')
    expect(computeRelationshipStage(5)).toBe('acquaintance')
    expect(computeRelationshipStage(19)).toBe('acquaintance')
    expect(computeRelationshipStage(20)).toBe('companion')
    expect(computeRelationshipStage(50)).toBe('partner')
    expect(computeRelationshipStage(100)).toBe('soulmate')
    expect(computeRelationshipStage(500)).toBe('soulmate')
  })
})
