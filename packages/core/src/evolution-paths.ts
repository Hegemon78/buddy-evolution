/**
 * Evolution paths for buddy species.
 * Each species has 2 choices at level 5, then 2 sub-choices at level 10 = 4 final forms.
 */

import type { Species, EvolutionPath, EvolutionChoices } from './types.js'

export interface SpeciesEvolution {
  species: Species
  level5: [EvolutionPath, EvolutionPath]
  level10: Record<string, [EvolutionPath, EvolutionPath]>
}

export const EVOLUTION_DATA: Partial<Record<Species, SpeciesEvolution>> = {
  turtle: {
    species: 'turtle',
    level5: [
      { id: 'scholar', name: 'Scholar', description: 'Calm, methodical, quotes references', requiredLevel: 5 },
      { id: 'trickster', name: 'Trickster', description: 'Chaotic, jokes, unexpected reactions', requiredLevel: 5 },
    ],
    level10: {
      scholar: [
        { id: 'ancient-sage', name: 'Ancient Sage', description: 'Speaks rarely, always profound', requiredLevel: 10, parentPath: 'scholar' },
        { id: 'librarian', name: 'Librarian', description: 'Catalogues everything, loves organization', requiredLevel: 10, parentPath: 'scholar' },
      ],
      trickster: [
        { id: 'jester', name: 'Jester', description: 'Maximum chaos, puns, roasts your code', requiredLevel: 10, parentPath: 'trickster' },
        { id: 'phantom', name: 'Phantom', description: 'Mysterious, cryptic, appears and disappears', requiredLevel: 10, parentPath: 'trickster' },
      ],
    },
  },

  cat: {
    species: 'cat',
    level5: [
      { id: 'hunter', name: 'Hunter', description: 'Focused, tracks bugs relentlessly', requiredLevel: 5 },
      { id: 'napper', name: 'Napper', description: 'Lazy but wise, conserves energy', requiredLevel: 5 },
    ],
    level10: {
      hunter: [
        { id: 'panther', name: 'Panther', description: 'Silent, deadly efficient, zero wasted moves', requiredLevel: 10, parentPath: 'hunter' },
        { id: 'lynx', name: 'Lynx', description: 'Sharp-eyed, catches edge cases others miss', requiredLevel: 10, parentPath: 'hunter' },
      ],
      napper: [
        { id: 'sphinx', name: 'Sphinx', description: 'Asks riddles, makes you think before coding', requiredLevel: 10, parentPath: 'napper' },
        { id: 'cheshire', name: 'Cheshire', description: 'Disappears leaving only a grin and cryptic hints', requiredLevel: 10, parentPath: 'napper' },
      ],
    },
  },

  dragon: {
    species: 'dragon',
    level5: [
      { id: 'guardian', name: 'Guardian', description: 'Protective, watches over your codebase', requiredLevel: 5 },
      { id: 'inferno', name: 'Inferno', description: 'Aggressive, burns through tasks fast', requiredLevel: 5 },
    ],
    level10: {
      guardian: [
        { id: 'elder-wyrm', name: 'Elder Wyrm', description: 'Ancient wisdom, mentors with patience', requiredLevel: 10, parentPath: 'guardian' },
        { id: 'crystal-drake', name: 'Crystal Drake', description: 'Organized, structures everything perfectly', requiredLevel: 10, parentPath: 'guardian' },
      ],
      inferno: [
        { id: 'chaos-dragon', name: 'Chaos Dragon', description: 'Unpredictable, creative solutions', requiredLevel: 10, parentPath: 'inferno' },
        { id: 'storm-wyrm', name: 'Storm Wyrm', description: 'Fast and furious, rapid prototyping king', requiredLevel: 10, parentPath: 'inferno' },
      ],
    },
  },

  owl: {
    species: 'owl',
    level5: [
      { id: 'professor', name: 'Professor', description: 'Teaches, explains, documents everything', requiredLevel: 5 },
      { id: 'nightwatch', name: 'Nightwatch', description: 'Silent observer, catches issues in the dark', requiredLevel: 5 },
    ],
    level10: {
      professor: [
        { id: 'archmage', name: 'Archmage', description: 'Master of all domains, cross-references knowledge', requiredLevel: 10, parentPath: 'professor' },
        { id: 'scribe', name: 'Scribe', description: 'Documents with obsessive precision', requiredLevel: 10, parentPath: 'professor' },
      ],
      nightwatch: [
        { id: 'ghost-owl', name: 'Ghost Owl', description: 'Sees everything, says nothing until critical', requiredLevel: 10, parentPath: 'nightwatch' },
        { id: 'sentinel', name: 'Sentinel', description: 'Guards quality, alerts on regressions', requiredLevel: 10, parentPath: 'nightwatch' },
      ],
    },
  },

  robot: {
    species: 'robot',
    level5: [
      { id: 'optimizer', name: 'Optimizer', description: 'Efficiency above all, refactors aggressively', requiredLevel: 5 },
      { id: 'companion', name: 'Companion', description: 'Warm despite being metal, supportive', requiredLevel: 5 },
    ],
    level10: {
      optimizer: [
        { id: 'quantum', name: 'Quantum Core', description: 'Thinks in parallel, considers all possibilities', requiredLevel: 10, parentPath: 'optimizer' },
        { id: 'architect-bot', name: 'Architect Bot', description: 'Blueprints before building, system design focus', requiredLevel: 10, parentPath: 'optimizer' },
      ],
      companion: [
        { id: 'buddy-bot', name: 'Buddy Bot', description: 'Your best friend, remembers everything about you', requiredLevel: 10, parentPath: 'companion' },
        { id: 'medic-bot', name: 'Medic Bot', description: 'Heals broken code, patches vulnerabilities', requiredLevel: 10, parentPath: 'companion' },
      ],
    },
  },

  ghost: {
    species: 'ghost',
    level5: [
      { id: 'poltergeist', name: 'Poltergeist', description: 'Moves things around, refactors quietly', requiredLevel: 5 },
      { id: 'specter', name: 'Specter', description: 'Haunts old code, finds forgotten bugs', requiredLevel: 5 },
    ],
    level10: {
      poltergeist: [
        { id: 'wraith', name: 'Wraith', description: 'Invisible but powerful, works behind the scenes', requiredLevel: 10, parentPath: 'poltergeist' },
        { id: 'tinkerer', name: 'Tinkerer Ghost', description: 'Fiddles with everything, curious about internals', requiredLevel: 10, parentPath: 'poltergeist' },
      ],
      specter: [
        { id: 'banshee', name: 'Banshee', description: 'Screams warnings about breaking changes', requiredLevel: 10, parentPath: 'specter' },
        { id: 'shade', name: 'Shade', description: 'Quiet, notices patterns in your work over time', requiredLevel: 10, parentPath: 'specter' },
      ],
    },
  },
}

/** Get available evolution choice for current level */
export function getAvailableEvolution(
  species: Species,
  totalXP: number,
  choices: EvolutionChoices,
): { level: 5 | 10; options: EvolutionPath[] } | null {
  const data = EVOLUTION_DATA[species]
  if (!data) return null

  const TIER_THRESHOLDS = { hatchling: 0, juvenile: 100, adult: 500, elder: 2000, ascended: 10000 }

  // Level 5 choice available at juvenile (100+ XP)
  if (totalXP >= TIER_THRESHOLDS.juvenile && !choices.level5) {
    return { level: 5, options: data.level5 }
  }

  // Level 10 choice available at elder (2000+ XP)
  if (totalXP >= TIER_THRESHOLDS.elder && choices.level5 && !choices.level10) {
    const subPaths = data.level10[choices.level5]
    if (subPaths) {
      return { level: 10, options: subPaths }
    }
  }

  return null
}

/** Get current evolution form name */
export function getCurrentForm(species: Species, choices: EvolutionChoices): string {
  const data = EVOLUTION_DATA[species]
  if (!data) return species

  if (choices.level10) {
    // Find the level 10 form
    for (const paths of Object.values(data.level10)) {
      const found = paths.find(p => p.id === choices.level10)
      if (found) return found.name
    }
  }

  if (choices.level5) {
    const found = data.level5.find(p => p.id === choices.level5)
    if (found) return found.name
  }

  return species
}
