/**
 * Deterministic companion generation from account UUID.
 * Same UUID always produces the same buddy — species, rarity, stats.
 * Matches Anthropic's original algorithm.
 */

import type { CompanionBones, Rarity, Stats, StatName, BuddySoul, PersonalityPreset } from './types.js'
import {
  SPECIES, EYES, HATS, STAT_NAMES, RARITY_WEIGHTS,
  PERSONALITY_PRESETS, COMPANION_SALT, DEFAULT_PREFERENCES,
} from './types.js'
import { fnv1aHash, mulberry32, pick } from './prng.js'

/** Roll rarity using weighted distribution */
function rollRarity(rand: () => number): { rarity: Rarity; statFloor: number } {
  const roll = rand()
  let cumulative = 0
  for (const entry of RARITY_WEIGHTS) {
    cumulative += entry.weight
    if (roll < cumulative) {
      return { rarity: entry.rarity, statFloor: entry.statFloor }
    }
  }
  return { rarity: 'common', statFloor: 5 }
}

/** Generate stats with two focus stats (peak + dump) */
function rollStats(rand: () => number, statFloor: number): Stats {
  const names = [...STAT_NAMES]

  // Shuffle to pick peak and dump stats
  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [names[i], names[j]] = [names[j], names[i]]
  }

  const stats = {} as Record<StatName, number>

  // Peak stat: floor + 50 + random(0-30), capped at 100
  stats[names[0]] = Math.min(100, statFloor + 50 + Math.floor(rand() * 31))

  // Dump stat: max(1, floor - 10 + random(0-15))
  stats[names[1]] = Math.max(1, statFloor - 10 + Math.floor(rand() * 16))

  // Scatter stats: floor + random(0-40), capped at 100
  for (let i = 2; i < names.length; i++) {
    stats[names[i]] = Math.min(100, statFloor + Math.floor(rand() * 41))
  }

  return stats
}

/** Generate deterministic companion bones from account ID */
export function generateBones(accountId: string): CompanionBones {
  const hash = fnv1aHash(accountId + COMPANION_SALT)
  const rand = mulberry32(hash)

  const species = pick(SPECIES, rand)
  const { rarity, statFloor } = rollRarity(rand)
  const eye = pick(EYES, rand)
  const hat = rarity === 'common' ? 'none' as const : pick(HATS, rand)
  const shiny = rand() < 0.01
  const baseStats = rollStats(rand, statFloor)
  const inspirationSeed = Math.floor(rand() * 1e9)

  return { species, rarity, eye, hat, shiny, baseStats, inspirationSeed }
}

/** Create a fresh BuddySoul for a new user */
export function createNewSoul(accountId: string, name: string, personality?: PersonalityPreset): BuddySoul {
  const bones = generateBones(accountId)
  const rand = mulberry32(bones.inspirationSeed)

  return {
    version: 1,
    accountId,
    createdAt: new Date().toISOString(),

    bones,
    name,
    personality: personality ?? pick(PERSONALITY_PRESETS, rand),

    tier: 'hatchling',
    totalXP: 0,
    stats: { ...bones.baseStats },

    totalSessions: 0,
    streak: { currentDays: 0, longestDays: 0, lastSessionDate: '' },

    achievements: [],

    activityTotals: { coding: 0, research: 0, pm: 0, creative: 0 },

    familiarity: {},

    projects: {},

    evolutionChoices: {},

    preferences: { ...DEFAULT_PREFERENCES },
  }
}

/** Detect language from system locale */
export function detectLanguage(): string {
  const lang = process.env.LANG ?? process.env.LC_ALL ?? process.env.LANGUAGE ?? ''
  if (lang.startsWith('ru')) return 'ru'
  if (lang.startsWith('es')) return 'es'
  if (lang.startsWith('de')) return 'de'
  if (lang.startsWith('fr')) return 'fr'
  if (lang.startsWith('ja')) return 'ja'
  if (lang.startsWith('zh')) return 'zh'
  if (lang.startsWith('pt')) return 'pt'
  if (lang.startsWith('ko')) return 'ko'
  return 'en'
}
