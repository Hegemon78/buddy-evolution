/**
 * Inventory system — items unlocked by achievements.
 * 15 items across 4 types: hat, accessory, background, emote.
 */

import type { InventoryItem, Achievement, BuddySoul } from './types.js'

export const ITEM_CATALOG: InventoryItem[] = [
  // === HATS (5) ===
  { id: 'party-hat', name: 'Party Hat', type: 'hat', icon: '🎉',
    unlockedBy: 'first-commit', description: 'Celebrate your first commit!' },
  { id: 'detective', name: 'Detective Hat', type: 'hat', icon: '🔍',
    unlockedBy: 'bug-squasher', description: 'Earned by squashing bugs' },
  { id: 'chef', name: 'Chef Hat', type: 'hat', icon: '👨‍🍳',
    unlockedBy: 'refactoring-master', description: 'Cooking up clean code' },
  { id: 'pirate', name: 'Pirate Hat', type: 'hat', icon: '☠️',
    unlockedBy: 'the-architect', description: 'Plundering 20+ files like a captain' },
  { id: 'space', name: 'Space Helmet', type: 'hat', icon: '🚀',
    unlockedBy: 'centurion', description: 'To infinity — 100 sessions and beyond' },

  // === ACCESSORIES (5) ===
  { id: 'scarf', name: 'Cozy Scarf', type: 'accessory', icon: '🧣',
    unlockedBy: 'curious-mind', description: 'Stay warm while exploring' },
  { id: 'monocle', name: 'Monocle', type: 'accessory', icon: '🧐',
    unlockedBy: 'deep-diver', description: 'For inspecting code up close' },
  { id: 'bow-tie', name: 'Bow Tie', type: 'accessory', icon: '🎀',
    unlockedBy: 'polymath', description: 'Bow ties are cool — especially for polymaths' },
  { id: 'sword', name: 'Pixel Sword', type: 'accessory', icon: '⚔️',
    unlockedBy: 'code-marathon', description: 'Forged through 100+ edits' },
  { id: 'book', name: 'Ancient Tome', type: 'accessory', icon: '📕',
    unlockedBy: 'knowledge-seeker', description: 'Filled with 50+ research notes' },

  // === BACKGROUNDS (3) ===
  { id: 'sparkles', name: 'Sparkle Aura', type: 'background', icon: '✨',
    unlockedBy: 'streak-week', description: 'A week of dedication shines bright' },
  { id: 'rain', name: 'Pixel Rain', type: 'background', icon: '🌧️',
    unlockedBy: 'streak-month', description: 'A month of streaks — rain or shine' },
  { id: 'stars', name: 'Starfield', type: 'background', icon: '🌟',
    unlockedBy: 'living-legend', description: 'The stars align for legends' },

  // === EMOTES (2) ===
  { id: 'flames', name: 'Flame Emote', type: 'emote', icon: '🔥',
    unlockedBy: 'night-owl', description: 'Burning the midnight oil' },
  { id: 'hearts', name: 'Heart Burst', type: 'emote', icon: '💕',
    unlockedBy: 'ascended', description: 'Love radiates from the ascended' },
]

/** Check which items are unlocked by newly earned achievements */
export function checkItemUnlocks(
  soul: BuddySoul,
  newAchievements: Achievement[],
): InventoryItem[] {
  const existingIds = new Set((soul.inventory ?? []).map(i => i.id))
  const newAchievementIds = new Set(newAchievements.map(a => a.id))

  return ITEM_CATALOG.filter(item =>
    newAchievementIds.has(item.unlockedBy) && !existingIds.has(item.id)
  )
}

/** Get all items the buddy has unlocked (from inventory) */
export function getUnlockedItems(soul: BuddySoul): InventoryItem[] {
  const unlockedIds = new Set((soul.inventory ?? []).map(i => i.id))
  return ITEM_CATALOG.filter(item => unlockedIds.has(item.id))
}

/** Equip an item — must be in inventory. Returns updated soul. */
export function equipItem(soul: BuddySoul, itemId: string): BuddySoul {
  const inventory = soul.inventory ?? []
  const item = inventory.find(i => i.id === itemId)
  if (!item) return soul

  const catalogItem = ITEM_CATALOG.find(i => i.id === itemId)
  if (!catalogItem) return soul

  const equipped = { ...(soul.equippedItems ?? {}) }

  if (catalogItem.type === 'hat') {
    equipped.hat = itemId
  } else if (catalogItem.type === 'accessory') {
    equipped.accessory = itemId
  } else if (catalogItem.type === 'background') {
    equipped.background = itemId
  }
  // emotes are not "equipped" — they are triggered

  return { ...soul, equippedItems: equipped }
}
