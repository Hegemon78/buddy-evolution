// === Species ===

export const SPECIES = [
  'duck', 'goose', 'blob', 'cat', 'dragon', 'octopus',
  'owl', 'penguin', 'turtle', 'snail', 'ghost', 'axolotl',
  'capybara', 'cactus', 'robot', 'rabbit', 'mushroom', 'chonk',
] as const

export type Species = (typeof SPECIES)[number]

// === Eyes ===

export const EYES = ['·', '✦', '×', '◉', '@', '°'] as const
export type Eye = (typeof EYES)[number]

// === Hats ===

export const HATS = [
  'none', 'crown', 'tophat', 'propeller', 'halo',
  'wizard', 'beanie', 'tinyduck',
] as const
export type Hat = (typeof HATS)[number]

// === Rarity ===

export const RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary'] as const
export type Rarity = (typeof RARITIES)[number]

export const RARITY_WEIGHTS: { rarity: Rarity; weight: number; statFloor: number }[] = [
  { rarity: 'common', weight: 0.60, statFloor: 5 },
  { rarity: 'uncommon', weight: 0.25, statFloor: 15 },
  { rarity: 'rare', weight: 0.10, statFloor: 25 },
  { rarity: 'epic', weight: 0.04, statFloor: 35 },
  { rarity: 'legendary', weight: 0.01, statFloor: 50 },
]

// === Stats ===

export const STAT_NAMES = ['DEBUGGING', 'PATIENCE', 'CHAOS', 'WISDOM', 'SNARK'] as const
export type StatName = (typeof STAT_NAMES)[number]
export type Stats = Record<StatName, number>

// === Evolution Tiers ===

export const EVOLUTION_TIERS = ['hatchling', 'juvenile', 'adult', 'elder', 'ascended'] as const
export type EvolutionTier = (typeof EVOLUTION_TIERS)[number]

export const TIER_THRESHOLDS: Record<EvolutionTier, number> = {
  hatchling: 0,
  juvenile: 100,
  adult: 500,
  elder: 2000,
  ascended: 10000,
}

// === Sublevels ===

export interface SubLevelInfo {
  tier: EvolutionTier
  sublevel: 1 | 2 | 3 | 4
  progress: number  // 0.0–1.0 within current sublevel
}

export const SUBLEVEL_SPANS: Record<EvolutionTier, number> = {
  hatchling: 25,
  juvenile: 100,
  adult: 375,
  elder: 2000,
  ascended: 10000,
}

// === Personality ===

export const PERSONALITY_PRESETS = [
  'stoic', 'cheerful', 'sarcastic', 'curious', 'dramatic', 'zen',
  'chaotic', 'scholarly', 'protective', 'trickster', 'nostalgic', 'philosophical',
] as const
export type PersonalityPreset = (typeof PERSONALITY_PRESETS)[number]

// === Companion Bones (deterministic, never changes) ===

export interface CompanionBones {
  species: Species
  rarity: Rarity
  eye: Eye
  hat: Hat
  shiny: boolean
  baseStats: Stats
  inspirationSeed: number
}

// === Activity Categories ===

export type ActivityCategory = 'coding' | 'research' | 'pm' | 'creative'

// === Achievement ===

export interface Achievement {
  id: string
  name: string
  description: string
  category: ActivityCategory
  icon: string
  unlockedAt: string  // ISO date
}

export interface AchievementDef {
  id: string
  name: string
  description: string
  category: ActivityCategory
  icon: string
  condition: (soul: BuddySoul, session: SessionMetrics) => boolean
}

// === Inventory ===

export const ITEM_TYPES = ['hat', 'accessory', 'background', 'emote'] as const
export type ItemType = (typeof ITEM_TYPES)[number]

export interface InventoryItem {
  id: string
  name: string
  type: ItemType
  icon: string
  unlockedBy: string   // achievement id
  description: string
}

export interface EquippedItems {
  hat?: string         // item id
  accessory?: string
  background?: string
}

// === Session Metrics ===

export interface SessionMetrics {
  sessionId: string
  startedAt: string
  endedAt: string

  toolCounts: Record<string, number>

  activity: Record<ActivityCategory, number>

  fileEdits: number
  bashCommands: number
  webQueries: number
  filesRead: number
  uniqueProjects: number

  ranTests: boolean
  madeCommit: boolean
}

// === Streak ===

export interface StreakInfo {
  currentDays: number
  longestDays: number
  lastSessionDate: string  // YYYY-MM-DD
}

// === Mood & Emotional State ===

export const MOODS = [
  'happy', 'content', 'excited', 'tired', 'lonely',
  'curious', 'proud', 'grumpy', 'zen', 'mischievous',
] as const
export type Mood = (typeof MOODS)[number]

export interface EmotionalState {
  mood: Mood
  energy: number        // 0-100, decays with inactivity
  affection: number     // 0-100, grows with interaction
  excitement: number    // 0-100, spikes on achievements, fast decay
  lastInteraction: string   // ISO timestamp
  lastSessionEnd: string    // ISO timestamp
  moodHistory: MoodSnapshot[]  // last 10
}

export interface MoodSnapshot {
  mood: Mood
  timestamp: string
  trigger: string  // 'session-start' | 'session-end' | 'interaction' | 'decay'
}

// === Interaction Log ===

export interface InteractionEntry {
  type: 'pet' | 'talk' | 'customize' | 'session' | 'achievement'
  timestamp: string
  detail?: string
}

// === Relationship & Memory ===

export const RELATIONSHIP_STAGES = [
  'stranger', 'acquaintance', 'companion', 'partner', 'soulmate',
] as const
export type RelationshipStage = (typeof RELATIONSHIP_STAGES)[number]

export interface MemoryBank {
  milestones: Milestone[]       // max 50
  patterns: WorkPattern[]       // max 10
  insideJokes: InsideJoke[]     // max 10
  relationshipStage: RelationshipStage
}

export interface Milestone {
  type: 'first-evolution' | 'streak-record' | 'achievement-burst' | 'project-milestone' | 'custom'
  description: string
  date: string
  sessionNumber: number
}

export interface WorkPattern {
  id: string
  description: string
  confidence: number  // 0-1
  detectedAt: string
}

export interface InsideJoke {
  trigger: string
  reference: string
  sessionNumber: number
}

// === Buddy Soul (full persistent state) ===

export interface BuddySoul {
  version: 1 | 2
  accountId: string
  createdAt: string

  bones: CompanionBones
  name: string
  personality: PersonalityPreset

  tier: EvolutionTier
  totalXP: number
  stats: Stats

  totalSessions: number
  streak: StreakInfo

  achievements: Achievement[]

  activityTotals: Record<ActivityCategory, number>

  familiarity: Record<string, { touches: number; lastTouched: string }>

  projects: Record<string, ProjectStats>

  evolutionChoices: EvolutionChoices

  preferences: BuddyPreferences

  // v2 fields
  inventory?: InventoryItem[]
  equippedItems?: EquippedItems
  emotionalState?: EmotionalState
  interactionLog?: InteractionEntry[]
  memoryBank?: MemoryBank
}

// === Per-Project Stats ===

export interface ProjectStats {
  xp: number
  sessions: number
  fileEdits: number
  lastActive: string  // ISO date
}

// === Evolution Paths ===

export interface EvolutionChoices {
  level5?: string   // path chosen at level 5 (e.g. "scholar" or "trickster")
  level10?: string  // path chosen at level 10 (e.g. "ancient-sage")
}

export interface EvolutionPath {
  id: string
  name: string
  description: string
  requiredLevel: 5 | 10
  parentPath?: string  // for level 10 choices, which level 5 path is required
}

// === Preferences ===

export interface BuddyPreferences {
  language: string            // 'en' | 'ru' | 'es' | 'de' | 'fr' | 'ja' | 'zh' | ...
  journalEnabled: boolean
  notificationsEnabled: boolean
  greetingEnabled: boolean
}

export const DEFAULT_PREFERENCES: BuddyPreferences = {
  language: 'en',  // default for all users, auto-detected on first setup
  journalEnabled: true,
  notificationsEnabled: true,
  greetingEnabled: true,
}

// === Companion Salt (matches Anthropic original) ===

export const COMPANION_SALT = 'friend-2026-401'
