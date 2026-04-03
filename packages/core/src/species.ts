/**
 * ASCII art for all 18 buddy species.
 * Minimal art (5-7 lines) with eye and hat variations.
 */

import type { Species, Eye, Hat, Rarity } from './types.js'

const HAT_ART: Record<Hat, string> = {
  none: '',
  crown: '  👑',
  tophat: '  🎩',
  propeller: '  🧢',
  halo: '  😇',
  wizard: '  🧙',
  beanie: '  🧶',
  tinyduck: '  🦆',
}

const RARITY_BADGE: Record<Rarity, string> = {
  common: '⚪',
  uncommon: '🟢',
  rare: '🔵',
  epic: '🟣',
  legendary: '🟡',
}

type ArtFn = (e: string) => string[]

const SPECIES_ART: Record<Species, ArtFn> = {
  turtle: (e) => [
    `    .----.`,
    `   / ${e}  ${e} \\`,
    `  |  ~~~~  |`,
    `   \\______/`,
    `  /========\\`,
  ],
  duck: (e) => [
    `     __`,
    `   >(${e})___`,
    `    (    >  /`,
    `     \\____)_/`,
  ],
  goose: (e) => [
    `       _`,
    `      (${e})`,
    `     / | \\`,
    `    /  |  >`,
    `       |`,
    `      / \\`,
  ],
  blob: (e) => [
    `   .~~~~~.`,
    `  ( ${e}   ${e} )`,
    `  (  ~~~  )`,
    `   '~~~~~'`,
  ],
  cat: (e) => [
    `   /\\_/\\`,
    `  ( ${e} ${e} )`,
    `  (  >  )`,
    `   |   |`,
    `   (~~~)`,
  ],
  dragon: (e) => [
    `    /\\_____/\\`,
    `   / ${e}     ${e} \\`,
    `  |  \\   /  |`,
    `   \\  ~~~  /`,
    `    \\_____/`,
    `      /|\\`,
  ],
  octopus: (e) => [
    `    .---.`,
    `   ( ${e} ${e} )`,
    `    \\   /`,
    `   /|||||\\`,
    `  / ||||| \\`,
  ],
  owl: (e) => [
    `   {o,o}`,
    `   |)${e}(|`,
    `   -"-"-`,
    `    ^ ^`,
  ],
  penguin: (e) => [
    `     __`,
    `   (${e}  ${e})`,
    `  /(    )\\`,
    `   \\    /`,
    `    \\__/`,
  ],
  snail: (e) => [
    `     @  @`,
    `   __${e}__${e}`,
    `  /      \\___`,
    ` |  ~~~~  ___|`,
    `  \\______/`,
  ],
  ghost: (e) => [
    `   .-.`,
    `  ( ${e} )`,
    `  |   |`,
    `  |   |`,
    `  '~'~'`,
  ],
  axolotl: (e) => [
    `  \\(${e})/`,
    `   (  )`,
    `  /|  |\\`,
    `   ~~~~`,
  ],
  capybara: (e) => [
    `    .---.`,
    `   / ${e} ${e} \\`,
    `  |  ---  |`,
    `   \\     /`,
    `    '---'`,
    `   /     \\`,
  ],
  cactus: (e) => [
    `    |`,
    `   /${e}\\`,
    `  | ~ |--`,
    `  | ~ |`,
    `   \\_/`,
    `   |||`,
  ],
  robot: (e) => [
    `   [===]`,
    `   [${e} ${e}]`,
    `   [___]`,
    `   /| |\\`,
    `    | |`,
  ],
  rabbit: (e) => [
    `   (\\  /)`,
    `   ( ${e}${e} )`,
    `   c(")(")`,
  ],
  mushroom: (e) => [
    `    .---.`,
    `   / ${e} ${e} \\`,
    `  (  ~~~  )`,
    `   | | | |`,
    `   |_____|`,
  ],
  chonk: (e) => [
    `   .-----.`,
    `  / ${e}   ${e} \\`,
    ` |  ~~~~~  |`,
    ` |         |`,
    `  \\_______/`,
  ],
}

export function renderBuddy(
  species: Species,
  eye: Eye,
  hat: Hat,
  rarity: Rarity,
  shiny: boolean,
  name: string,
): string {
  const hatLine = HAT_ART[hat]
  const artLines = SPECIES_ART[species](eye)
  const badge = RARITY_BADGE[rarity]
  const shinyMark = shiny ? ' ✨' : ''

  const lines: string[] = []
  if (hatLine) lines.push(hatLine)
  lines.push(...artLines)
  lines.push('')
  lines.push(`  ${badge} ${name} (${species})${shinyMark}`)

  return lines.join('\n')
}

export function renderBuddyCompact(species: Species, rarity: Rarity, name: string): string {
  return `${RARITY_BADGE[rarity]} ${name} the ${species}`
}
