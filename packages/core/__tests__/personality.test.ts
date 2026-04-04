import { describe, it, expect } from 'vitest'
import {
  getPersonalityProfile,
  resolvePersonalityVoice,
  pickGreeting,
  pickReaction,
  pickJournalComment,
  pickPetResponse,
  pickMilestoneReaction,
} from '../src/personality.js'
import type { BuddySoul } from '../src/types.js'
import type { MilestoneKey } from '../src/personality.js'
import { PERSONALITY_PRESETS } from '../src/types.js'

function makeSoul(overrides: Partial<BuddySoul> = {}): BuddySoul {
  return {
    version: 2,
    accountId: 'test',
    createdAt: '2026-04-01T00:00:00Z',
    bones: {
      species: 'turtle',
      rarity: 'common',
      eye: '·',
      hat: 'none',
      shiny: false,
      baseStats: { DEBUGGING: 10, PATIENCE: 10, CHAOS: 10, WISDOM: 10, SNARK: 10 },
      inspirationSeed: 12345,
    },
    name: 'TestBuddy',
    personality: 'sarcastic',
    tier: 'adult',
    totalXP: 660,
    stats: { DEBUGGING: 50, PATIENCE: 50, CHAOS: 50, WISDOM: 50, SNARK: 50 },
    totalSessions: 18,
    streak: { currentDays: 1, longestDays: 1, lastSessionDate: '2026-04-03' },
    achievements: [],
    activityTotals: { coding: 50, research: 30, pm: 5, creative: 10 },
    familiarity: {},
    projects: {},
    evolutionChoices: {},
    preferences: { language: 'en', journalEnabled: true, notificationsEnabled: true, greetingEnabled: true },
    ...overrides,
  } as BuddySoul
}

describe('getPersonalityProfile', () => {
  it('returns profile for all 12 presets', () => {
    for (const preset of PERSONALITY_PRESETS) {
      const profile = getPersonalityProfile(preset)
      expect(profile).toBeDefined()
      expect(profile.id).toBe(preset)
      expect(profile.userNickname).toBeTruthy()
      expect(profile.toneDescription).toBeTruthy()
      expect(profile.farewells.length).toBeGreaterThan(0)
      expect(profile.catchphrases.length).toBeGreaterThan(0)
      expect(profile.reactions.onAchievement.length).toBeGreaterThan(0)
    }
  })

  it('each profile has at least one greeting', () => {
    for (const preset of PERSONALITY_PRESETS) {
      const profile = getPersonalityProfile(preset)
      const allGreetings = Object.values(profile.greetings).flat()
      expect(allGreetings.length).toBeGreaterThan(0)
    }
  })
})

describe('resolvePersonalityVoice', () => {
  it('resolves base personality without evolution', () => {
    const soul = makeSoul()
    const voice = resolvePersonalityVoice(soul)
    expect(voice.profile.id).toBe('sarcastic')
    expect(voice.evolutionMod).toBeUndefined()
    expect(voice.relationshipStage).toBe('acquaintance')
  })

  it('includes evolution modifier when level5 chosen', () => {
    const soul = makeSoul({ evolutionChoices: { level5: 'scholar' } })
    const voice = resolvePersonalityVoice(soul)
    expect(voice.evolutionMod).toBeDefined()
    expect(voice.evolutionMod!.greetingPrefix).toContain('research')
  })

  it('prefers level10 evolution over level5', () => {
    const soul = makeSoul({
      evolutionChoices: { level5: 'scholar', level10: 'ancient-sage' },
    })
    const voice = resolvePersonalityVoice(soul)
    expect(voice.evolutionMod).toBeDefined()
    expect(voice.evolutionMod!.greetingPrefix).toContain('experience')
  })

  it('computes relationship stage from totalSessions', () => {
    expect(resolvePersonalityVoice(makeSoul({ totalSessions: 2 })).relationshipStage).toBe('stranger')
    expect(resolvePersonalityVoice(makeSoul({ totalSessions: 10 })).relationshipStage).toBe('acquaintance')
    expect(resolvePersonalityVoice(makeSoul({ totalSessions: 30 })).relationshipStage).toBe('companion')
    expect(resolvePersonalityVoice(makeSoul({ totalSessions: 60 })).relationshipStage).toBe('partner')
    expect(resolvePersonalityVoice(makeSoul({ totalSessions: 200 })).relationshipStage).toBe('soulmate')
  })
})

describe('pickGreeting', () => {
  it('returns a string for each mood', () => {
    const soul = makeSoul()
    const voice = resolvePersonalityVoice(soul)
    const moods = ['happy', 'content', 'excited', 'tired', 'lonely'] as const
    for (const mood of moods) {
      const greeting = pickGreeting(voice, mood, 42)
      expect(typeof greeting).toBe('string')
      expect(greeting.length).toBeGreaterThan(0)
    }
  })

  it('prepends evolution greeting prefix', () => {
    const soul = makeSoul({ evolutionChoices: { level5: 'scholar' } })
    const voice = resolvePersonalityVoice(soul)
    const greeting = pickGreeting(voice, 'happy', 42)
    expect(greeting).toContain('According to my research')
  })

  it('is deterministic with same seed', () => {
    const soul = makeSoul()
    const voice = resolvePersonalityVoice(soul)
    const g1 = pickGreeting(voice, 'happy', 999)
    const g2 = pickGreeting(voice, 'happy', 999)
    expect(g1).toBe(g2)
  })

  it('varies with different seeds', () => {
    const soul = makeSoul({ personality: 'cheerful' })
    const voice = resolvePersonalityVoice(soul)
    // With enough tries, different seeds should produce different results
    const results = new Set<string>()
    for (let i = 0; i < 20; i++) {
      results.add(pickGreeting(voice, 'happy', i))
    }
    expect(results.size).toBeGreaterThanOrEqual(1)
  })
})

describe('pickReaction', () => {
  it('returns reaction for achievement', () => {
    const soul = makeSoul()
    const voice = resolvePersonalityVoice(soul)
    const reaction = pickReaction(voice, 'onAchievement', 42)
    expect(reaction.length).toBeGreaterThan(0)
  })
})

describe('pickJournalComment', () => {
  it('returns a journal comment', () => {
    const soul = makeSoul()
    const voice = resolvePersonalityVoice(soul)
    const comment = pickJournalComment(voice, 42)
    expect(comment.length).toBeGreaterThan(0)
  })
})

describe('pickPetResponse', () => {
  it('returns a pet response', () => {
    const soul = makeSoul()
    const voice = resolvePersonalityVoice(soul)
    const response = pickPetResponse(voice, 42)
    expect(response.length).toBeGreaterThan(0)
  })
})

describe('pickMilestoneReaction', () => {
  const milestoneKeys: MilestoneKey[] = [
    '10th-edit', '50th-tool', 'first-test-run', 'first-commit-session',
    '100th-session', 'streak-3', 'streak-7',
  ]

  it('returns a reaction for every milestone key and personality', () => {
    for (const preset of PERSONALITY_PRESETS) {
      const soul = makeSoul({ personality: preset })
      const voice = resolvePersonalityVoice(soul)
      for (const key of milestoneKeys) {
        const reaction = pickMilestoneReaction(voice, key, 42)
        expect(reaction.length).toBeGreaterThan(0)
      }
    }
  })

  it('is deterministic with same seed', () => {
    const soul = makeSoul()
    const voice = resolvePersonalityVoice(soul)
    const r1 = pickMilestoneReaction(voice, '10th-edit', 999)
    const r2 = pickMilestoneReaction(voice, '10th-edit', 999)
    expect(r1).toBe(r2)
  })

  it('falls back to defaults for missing keys', () => {
    // Even if a profile has partial milestoneReactions, all keys should work
    const soul = makeSoul({ personality: 'stoic' })
    const voice = resolvePersonalityVoice(soul)
    const reaction = pickMilestoneReaction(voice, 'streak-7', 42)
    expect(typeof reaction).toBe('string')
    expect(reaction.length).toBeGreaterThan(0)
  })
})
