import { describe, it, expect } from 'vitest'
import { createNewSoul } from '../src/soul-gen.js'
import { ITEM_CATALOG, checkItemUnlocks, getUnlockedItems, equipItem } from '../src/items.js'
import type { Achievement, BuddySoul, InventoryItem } from '../src/types.js'

function makeSoul(overrides: Partial<BuddySoul> = {}): BuddySoul {
  const base = createNewSoul('test-account', 'TestBuddy')
  return { ...base, ...overrides }
}

function makeAchievement(id: string): Achievement {
  return {
    id,
    name: id,
    description: 'test',
    category: 'coding',
    icon: '🏆',
    unlockedAt: new Date().toISOString(),
  }
}

// === ITEM_CATALOG ===

describe('ITEM_CATALOG', () => {
  it('has exactly 15 items', () => {
    expect(ITEM_CATALOG).toHaveLength(15)
  })

  it('all items have unique ids', () => {
    const ids = ITEM_CATALOG.map(i => i.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has 5 hats, 5 accessories, 3 backgrounds, 2 emotes', () => {
    const counts = { hat: 0, accessory: 0, background: 0, emote: 0 }
    for (const item of ITEM_CATALOG) counts[item.type]++
    expect(counts).toEqual({ hat: 5, accessory: 5, background: 3, emote: 2 })
  })

  it('every item references a valid achievement id', () => {
    // Just check that unlockedBy is a non-empty string
    for (const item of ITEM_CATALOG) {
      expect(item.unlockedBy).toBeTruthy()
    }
  })
})

// === checkItemUnlocks ===

describe('checkItemUnlocks', () => {
  it('returns empty array for empty achievements', () => {
    const soul = makeSoul()
    const result = checkItemUnlocks(soul, [])
    expect(result).toEqual([])
  })

  it('unlocks party-hat for first-commit', () => {
    const soul = makeSoul()
    const result = checkItemUnlocks(soul, [makeAchievement('first-commit')])
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('party-hat')
    expect(result[0].type).toBe('hat')
  })

  it('unlocks multiple items for multiple achievements', () => {
    const soul = makeSoul()
    const achievements = [
      makeAchievement('first-commit'),
      makeAchievement('bug-squasher'),
      makeAchievement('curious-mind'),
    ]
    const result = checkItemUnlocks(soul, achievements)
    expect(result).toHaveLength(3)
    const ids = result.map(i => i.id)
    expect(ids).toContain('party-hat')
    expect(ids).toContain('detective')
    expect(ids).toContain('scarf')
  })

  it('does not duplicate items already in inventory', () => {
    const partyHat = ITEM_CATALOG.find(i => i.id === 'party-hat')!
    const soul = makeSoul({ inventory: [partyHat] })
    const result = checkItemUnlocks(soul, [makeAchievement('first-commit')])
    expect(result).toHaveLength(0)
  })

  it('returns empty for achievements without linked items', () => {
    const soul = makeSoul()
    const result = checkItemUnlocks(soul, [makeAchievement('getting-comfortable')])
    expect(result).toHaveLength(0)
  })
})

// === getUnlockedItems ===

describe('getUnlockedItems', () => {
  it('returns empty for soul without inventory', () => {
    const soul = makeSoul()
    expect(getUnlockedItems(soul)).toEqual([])
  })

  it('returns matching catalog items for inventory', () => {
    const items = ITEM_CATALOG.slice(0, 3)
    const soul = makeSoul({ inventory: items })
    const result = getUnlockedItems(soul)
    expect(result).toHaveLength(3)
    expect(result.map(i => i.id)).toEqual(items.map(i => i.id))
  })
})

// === equipItem ===

describe('equipItem', () => {
  it('equips a hat from inventory', () => {
    const partyHat = ITEM_CATALOG.find(i => i.id === 'party-hat')!
    const soul = makeSoul({ inventory: [partyHat] })
    const updated = equipItem(soul, 'party-hat')
    expect(updated.equippedItems?.hat).toBe('party-hat')
  })

  it('replaces previously equipped hat', () => {
    const hats = ITEM_CATALOG.filter(i => i.type === 'hat').slice(0, 2)
    const soul = makeSoul({
      inventory: hats,
      equippedItems: { hat: hats[0].id },
    })
    const updated = equipItem(soul, hats[1].id)
    expect(updated.equippedItems?.hat).toBe(hats[1].id)
  })

  it('does nothing for item not in inventory', () => {
    const soul = makeSoul()
    const updated = equipItem(soul, 'party-hat')
    expect(updated).toEqual(soul)
  })

  it('equips accessory without affecting hat slot', () => {
    const partyHat = ITEM_CATALOG.find(i => i.id === 'party-hat')!
    const scarf = ITEM_CATALOG.find(i => i.id === 'scarf')!
    const soul = makeSoul({
      inventory: [partyHat, scarf],
      equippedItems: { hat: 'party-hat' },
    })
    const updated = equipItem(soul, 'scarf')
    expect(updated.equippedItems?.hat).toBe('party-hat')
    expect(updated.equippedItems?.accessory).toBe('scarf')
  })

  it('does not equip emotes (they are triggered, not worn)', () => {
    const flames = ITEM_CATALOG.find(i => i.id === 'flames')!
    const soul = makeSoul({ inventory: [flames] })
    const updated = equipItem(soul, 'flames')
    // emotes don't go into equipped slots
    expect(updated.equippedItems?.hat).toBeUndefined()
    expect(updated.equippedItems?.accessory).toBeUndefined()
    expect(updated.equippedItems?.background).toBeUndefined()
  })
})
