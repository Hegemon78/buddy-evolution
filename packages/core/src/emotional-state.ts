/**
 * Emotional state system — mood, energy, affection, excitement.
 * Mood is computed from 3 axes + personality bias + context.
 * Energy/affection decay with time, recover with sessions and interactions.
 */

import type {
  EmotionalState,
  Mood,
  MoodSnapshot,
  PersonalityPreset,
  StreakInfo,
  SessionMetrics,
  InteractionEntry,
} from './types.js'

// === Defaults ===

export function defaultEmotionalState(): EmotionalState {
  return {
    mood: 'curious',
    energy: 70,
    affection: 50,
    excitement: 0,
    lastInteraction: new Date().toISOString(),
    lastSessionEnd: new Date().toISOString(),
    moodHistory: [],
  }
}

// === Time Decay ===

const ENERGY_DECAY_PER_HOUR = 2
const ENERGY_FLOOR = 10
const AFFECTION_DECAY_PER_HOUR = 0.5
const AFFECTION_FLOOR = 15
const EXCITEMENT_DECAY_PER_HOUR = 5
const EXCITEMENT_FLOOR = 0

export function applyTimeDecay(state: EmotionalState, now?: Date): EmotionalState {
  const currentTime = now ?? new Date()
  const lastMs = new Date(state.lastInteraction).getTime()
  const hoursElapsed = Math.max(0, (currentTime.getTime() - lastMs) / (1000 * 60 * 60))

  const energy = Math.max(
    ENERGY_FLOOR,
    state.energy - hoursElapsed * ENERGY_DECAY_PER_HOUR,
  )
  const affection = Math.max(
    AFFECTION_FLOOR,
    state.affection - hoursElapsed * AFFECTION_DECAY_PER_HOUR,
  )
  const excitement = Math.max(
    EXCITEMENT_FLOOR,
    state.excitement - hoursElapsed * EXCITEMENT_DECAY_PER_HOUR,
  )

  return { ...state, energy, affection, excitement }
}

// === Mood Resolution ===

const PERSONALITY_MOOD_BIAS: Partial<Record<PersonalityPreset, Mood>> = {
  sarcastic: 'grumpy',
  zen: 'zen',
  chaotic: 'mischievous',
  cheerful: 'happy',
  curious: 'curious',
  dramatic: 'excited',
  nostalgic: 'content',
  trickster: 'mischievous',
  scholarly: 'curious',
  philosophical: 'zen',
}

export function resolveMood(
  state: EmotionalState,
  personality: PersonalityPreset,
  streak: StreakInfo,
): Mood {
  const { energy, affection, excitement } = state
  const lastMs = new Date(state.lastInteraction).getTime()
  const hoursSinceInteraction = (Date.now() - lastMs) / (1000 * 60 * 60)

  // Hard overrides based on neglect
  if (hoursSinceInteraction >= 168) return 'tired'    // 7 days
  if (hoursSinceInteraction >= 72) return 'lonely'    // 3 days

  // High excitement overrides everything
  if (excitement > 70) return 'excited'

  // Energy-based
  if (energy < 20) return 'tired'

  // Streak-based pride
  if (streak.currentDays >= 7 && energy > 40) return 'proud'

  // Affection-based
  if (affection > 80 && energy > 50) return 'happy'
  if (affection < 25 && energy < 40) return 'lonely'

  // Personality bias (gentle push toward default mood)
  const bias = PERSONALITY_MOOD_BIAS[personality]
  if (bias && energy > 30 && affection > 30) return bias

  // Default
  if (energy > 60 && affection > 50) return 'happy'
  return 'content'
}

// === Recovery ===

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val))
}

export function applySessionStartRecovery(state: EmotionalState): EmotionalState {
  return {
    ...state,
    energy: clamp(state.energy + 20, 0, 100),
    affection: clamp(state.affection + 5, 0, 100),
    lastInteraction: new Date().toISOString(),
  }
}

export function applySessionEndRecovery(
  state: EmotionalState,
  xpGained: number,
  newAchievementCount: number,
): EmotionalState {
  const excitementBoost = newAchievementCount * 25 + Math.min(xpGained / 5, 20)

  return {
    ...state,
    energy: clamp(state.energy + 10, 0, 100),
    affection: clamp(state.affection + 3, 0, 100),
    excitement: clamp(state.excitement + excitementBoost, 0, 100),
    lastSessionEnd: new Date().toISOString(),
    lastInteraction: new Date().toISOString(),
  }
}

export function applyInteractionRecovery(
  state: EmotionalState,
  type: 'pet' | 'talk',
): EmotionalState {
  const boosts = {
    pet: { affection: 10, energy: 5 },
    talk: { affection: 8, energy: 3 },
  }
  const boost = boosts[type]

  return {
    ...state,
    affection: clamp(state.affection + boost.affection, 0, 100),
    energy: clamp(state.energy + boost.energy, 0, 100),
    lastInteraction: new Date().toISOString(),
  }
}

export function applyEvolutionBoost(state: EmotionalState): EmotionalState {
  return {
    ...state,
    excitement: 100,
    affection: clamp(state.affection + 20, 0, 100),
    lastInteraction: new Date().toISOString(),
  }
}

// === Mood History ===

const MAX_MOOD_HISTORY = 10

export function pushMoodSnapshot(
  state: EmotionalState,
  trigger: string,
): EmotionalState {
  const snapshot: MoodSnapshot = {
    mood: state.mood,
    timestamp: new Date().toISOString(),
    trigger,
  }
  const history = [...state.moodHistory, snapshot].slice(-MAX_MOOD_HISTORY)
  return { ...state, moodHistory: history }
}

// === Interaction Cooldown ===

const PET_COOLDOWN_MS = 5 * 60 * 1000 // 5 minutes

export function canInteract(
  log: InteractionEntry[],
  type: 'pet' | 'talk',
): boolean {
  if (type === 'talk') return true // no cooldown for talk
  const last = [...log].reverse().find(e => e.type === type)
  if (!last) return true
  return Date.now() - new Date(last.timestamp).getTime() > PET_COOLDOWN_MS
}

// === Relationship Stage ===

export function computeRelationshipStage(
  totalSessions: number,
): 'stranger' | 'acquaintance' | 'companion' | 'partner' | 'soulmate' {
  if (totalSessions >= 100) return 'soulmate'
  if (totalSessions >= 50) return 'partner'
  if (totalSessions >= 20) return 'companion'
  if (totalSessions >= 5) return 'acquaintance'
  return 'stranger'
}
