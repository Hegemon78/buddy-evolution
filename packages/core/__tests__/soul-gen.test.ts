import { describe, it, expect } from 'vitest'
import { generateBones, createNewSoul } from '../src/soul-gen.js'
import { SPECIES, RARITIES, EYES, HATS, STAT_NAMES, PERSONALITY_PRESETS } from '../src/types.js'

describe('generateBones', () => {
  it('is deterministic — same UUID produces same bones', () => {
    const b1 = generateBones('test-uuid-123')
    const b2 = generateBones('test-uuid-123')
    expect(b1).toEqual(b2)
  })

  it('produces different bones for different UUIDs', () => {
    const b1 = generateBones('uuid-aaa')
    const b2 = generateBones('uuid-bbb')
    // At least species or stats should differ
    const same = b1.species === b2.species &&
      b1.rarity === b2.rarity &&
      JSON.stringify(b1.baseStats) === JSON.stringify(b2.baseStats)
    expect(same).toBe(false)
  })

  it('species is valid', () => {
    const b = generateBones('species-test')
    expect(SPECIES).toContain(b.species)
  })

  it('rarity is valid', () => {
    const b = generateBones('rarity-test')
    expect(RARITIES).toContain(b.rarity)
  })

  it('eye is valid', () => {
    const b = generateBones('eye-test')
    expect(EYES).toContain(b.eye)
  })

  it('hat is none for common rarity', () => {
    // Find a UUID that produces common rarity
    for (let i = 0; i < 100; i++) {
      const b = generateBones(`hat-test-${i}`)
      if (b.rarity === 'common') {
        expect(b.hat).toBe('none')
        return
      }
    }
    // If no common found in 100 tries, skip (very unlikely)
  })

  it('stats are within valid range (1-100)', () => {
    for (let i = 0; i < 50; i++) {
      const b = generateBones(`stats-range-${i}`)
      for (const stat of STAT_NAMES) {
        expect(b.baseStats[stat]).toBeGreaterThanOrEqual(1)
        expect(b.baseStats[stat]).toBeLessThanOrEqual(100)
      }
    }
  })

  it('all 5 stats are present', () => {
    const b = generateBones('all-stats')
    for (const stat of STAT_NAMES) {
      expect(b.baseStats[stat]).toBeDefined()
    }
  })

  it('shiny is boolean', () => {
    const b = generateBones('shiny-test')
    expect(typeof b.shiny).toBe('boolean')
  })

  it('inspirationSeed is a positive integer', () => {
    const b = generateBones('seed-test')
    expect(b.inspirationSeed).toBeGreaterThanOrEqual(0)
    expect(Number.isInteger(b.inspirationSeed)).toBe(true)
  })
})

describe('createNewSoul', () => {
  it('creates soul with hatchling tier and 0 XP', () => {
    const soul = createNewSoul('new-user', 'Quibble')
    expect(soul.tier).toBe('hatchling')
    expect(soul.totalXP).toBe(0)
    expect(soul.totalSessions).toBe(0)
  })

  it('sets name correctly', () => {
    const soul = createNewSoul('user-1', 'Spark')
    expect(soul.name).toBe('Spark')
  })

  it('uses provided personality', () => {
    const soul = createNewSoul('user-1', 'Spark', 'sarcastic')
    expect(soul.personality).toBe('sarcastic')
  })

  it('picks random personality if not provided', () => {
    const soul = createNewSoul('user-2', 'Buddy')
    expect(PERSONALITY_PRESETS).toContain(soul.personality)
  })

  it('initial stats match bones baseStats', () => {
    const soul = createNewSoul('stats-user', 'Test')
    expect(soul.stats).toEqual(soul.bones.baseStats)
  })

  it('achievements start empty', () => {
    const soul = createNewSoul('ach-user', 'Test')
    expect(soul.achievements).toEqual([])
  })

  it('activity totals start at 0', () => {
    const soul = createNewSoul('act-user', 'Test')
    expect(soul.activityTotals).toEqual({ coding: 0, research: 0, pm: 0, creative: 0 })
  })

  it('version is 1', () => {
    const soul = createNewSoul('v-user', 'Test')
    expect(soul.version).toBe(1)
  })
})
