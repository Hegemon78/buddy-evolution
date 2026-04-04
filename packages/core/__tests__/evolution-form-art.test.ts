import { describe, it, expect } from 'vitest'
import { EVOLUTION_FORM_ART } from '../src/species.js'
import { EVOLUTION_DATA } from '../src/evolution-paths.js'

// All evolution path IDs from evolution-paths.ts
const ALL_FORM_IDS = [
  // Turtle
  'scholar', 'trickster', 'ancient-sage', 'librarian', 'jester', 'phantom',
  // Cat
  'hunter', 'napper', 'panther', 'lynx', 'sphinx', 'cheshire',
  // Dragon
  'guardian', 'inferno', 'elder-wyrm', 'crystal-drake', 'chaos-dragon', 'storm-wyrm',
  // Ghost
  'poltergeist', 'specter', 'wraith', 'tinkerer', 'banshee', 'shade',
  // Owl
  'professor', 'nightwatch', 'archmage', 'scribe', 'ghost-owl', 'sentinel',
  // Robot
  'optimizer', 'companion', 'quantum', 'architect-bot', 'buddy-bot', 'medic-bot',
]

describe('EVOLUTION_FORM_ART', () => {
  it('has exactly 36 forms (6 turtle + 6 cat + 6 dragon + 6 ghost + 6 owl + 6 robot)', () => {
    expect(Object.keys(EVOLUTION_FORM_ART)).toHaveLength(36)
  })

  for (const id of ALL_FORM_IDS) {
    it(`"${id}" exists in EVOLUTION_FORM_ART`, () => {
      expect(EVOLUTION_FORM_ART[id]).toBeDefined()
    })

    it(`"${id}" has at least 8 lines`, () => {
      expect(EVOLUTION_FORM_ART[id].length).toBeGreaterThanOrEqual(8)
    })

    it(`"${id}" lines are all non-empty strings`, () => {
      for (const line of EVOLUTION_FORM_ART[id]) {
        expect(typeof line).toBe('string')
        expect(line.length).toBeGreaterThan(0)
      }
    })
  }

  it('every EVOLUTION_DATA path ID for turtle/cat/dragon/ghost has matching art', () => {
    const speciesWithArt: Array<'turtle' | 'cat' | 'dragon' | 'ghost' | 'owl' | 'robot'> = ['turtle', 'cat', 'dragon', 'ghost', 'owl', 'robot']
    for (const sp of speciesWithArt) {
      const speciesData = EVOLUTION_DATA[sp]
      if (!speciesData) continue
      for (const path of speciesData.level5) {
        expect(EVOLUTION_FORM_ART[path.id], `missing art for ${path.id}`).toBeDefined()
      }
      for (const paths of Object.values(speciesData.level10)) {
        for (const path of paths) {
          expect(EVOLUTION_FORM_ART[path.id], `missing art for ${path.id}`).toBeDefined()
        }
      }
    }
  })
})
