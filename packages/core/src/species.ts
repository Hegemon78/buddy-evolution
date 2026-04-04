/**
 * ASCII art for all 18 buddy species.
 * Minimal art (5-7 lines) with eye and hat variations.
 * Extended with mood expressions, animation frames, and colored rendering.
 */

import type { Species, Eye, Hat, Rarity, Mood } from './types.js'
import { RARITY_PALETTES, MOOD_COLORS, colorize, RESET, BOLD, DIM } from './colors.js'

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

// === Mood Expressions ===

export interface MoodExpression {
  eyes: string
  mouth?: string  // used in species that support mouth rendering
  emote?: string  // side emote (zzz, ♥, !, ?)
}

export const MOOD_EXPRESSIONS: Record<Mood, MoodExpression> = {
  happy:      { eyes: '^', mouth: 'w', emote: '♥' },
  content:    { eyes: '·', mouth: '~' },
  excited:    { eyes: '✦', mouth: 'D', emote: '!' },
  tired:      { eyes: '-', mouth: '.', emote: 'zzz' },
  lonely:     { eyes: '·', mouth: ',', emote: '...' },
  curious:    { eyes: '?', mouth: 'o', emote: '?' },
  proud:      { eyes: '★', mouth: '>' },
  grumpy:     { eyes: '>', mouth: '~', emote: 'hmph' },
  zen:        { eyes: '◦', mouth: '_' },
  mischievous: { eyes: '~', mouth: '3', emote: 'hehe' },
}

// === Render with Mood ===

export function renderBuddyWithMood(
  species: Species,
  eye: Eye,
  hat: Hat,
  rarity: Rarity,
  shiny: boolean,
  name: string,
  mood?: Mood,
): string {
  const expr = mood ? MOOD_EXPRESSIONS[mood] : undefined
  const activeEye = expr?.eyes ?? eye
  const hatLine = HAT_ART[hat]
  const artLines = SPECIES_ART[species](activeEye)
  const badge = RARITY_BADGE[rarity]
  const shinyMark = shiny ? ' ✨' : ''
  const emote = expr?.emote ? `  ${expr.emote}` : ''

  const palette = RARITY_PALETTES[rarity]
  const moodColor = mood ? MOOD_COLORS[mood] : ''

  const lines: string[] = []
  if (hatLine) lines.push(hatLine)

  // Colorize art with rarity color
  for (const line of artLines) {
    lines.push(colorize(line, palette.primary))
  }

  if (emote) {
    lines.push(colorize(emote, moodColor || palette.accent))
  }

  lines.push('')
  lines.push(`  ${badge} ${BOLD}${name}${RESET} (${species})${shinyMark}`)

  return lines.join('\n')
}

// === Animation Frames ===

export type AnimationFrame = string[]

export interface SpeciesAnimation {
  idle: AnimationFrame[]     // 2-3 frames for idle cycle
  happy?: AnimationFrame[]   // special animation for happy mood
  sleep?: AnimationFrame[]   // sleeping animation
}

/**
 * Multi-frame idle animations. Cycle through frames for "alive" feel.
 * Frame 0 = default, Frame 1 = blink, Frame 2 = slight movement
 */
export const SPECIES_ANIMATIONS: Partial<Record<Species, SpeciesAnimation>> = {
  turtle: {
    idle: [
      ['    .----.', '   / ·  · \\', '  |  ~~~~  |', '   \\______/', '  /========\\'],
      ['    .----.', '   / -  - \\', '  |  ~~~~  |', '   \\______/', '  /========\\'],  // blink
      ['    .----.', '   / ·  · \\', '  |  ~~~~ |', '   \\______/', '  /========\\'],   // mouth shift
    ],
    happy: [
      ['    .----.', '   / ^  ^ \\', '  |  ^ww^  |', '   \\______/', '  /========\\'],
      ['    .----.', '   / ^  ^ \\', '  | ^wwww^ |', '   \\______/', '  /========\\'],
    ],
    sleep: [
      ['    .----.', '   / -  - \\', '  |  ....  |', '   \\______/', '  /========\\', '           zzz'],
      ['    .----.', '   / -  - \\', '  |  ....  |', '   \\______/', '  /========\\', '          zzZ'],
    ],
  },

  dragon: {
    idle: [
      ['    /\\_____/\\', '   / ·     · \\', '  |  \\   /  |', '   \\  ~~~  /', '    \\_____/', '      /|\\'],
      ['    /\\_____/\\', '   / -     - \\', '  |  \\   /  |', '   \\  ~~~  /', '    \\_____/', '      /|\\'],  // blink
      ['    /\\_____/\\', '   / ·     · \\', '  |  \\   /  |', '   \\  ~~~ /', '    \\_____/', '     / |\\'],   // tail wag
    ],
    happy: [
      ['    /\\_____/\\', '   / ^     ^ \\', '  |  \\   /  |', '   \\  ^w^  /', '    \\_____/', '   ~~ /|\\ ~~'],
      ['    /\\_____/\\', '   / ✦     ✦ \\', '  |  \\   /  |', '   \\ ^www^ /', '    \\_____/', '  ~~~ /|\\ ~~~'],
    ],
  },

  cat: {
    idle: [
      ['   /\\_/\\', '  ( · · )', '  (  >  )', '   |   |', '   (~~~)'],
      ['   /\\_/\\', '  ( - - )', '  (  >  )', '   |   |', '   (~~~)'],  // blink
      ['   /\\_/\\', '  ( · · )', '  (  >  )', '   |   |', '   (~~ )'],  // tail wag
    ],
    sleep: [
      ['   /\\_/\\', '  ( - - )', '  (  .  )', '   |   |', '   (~~~)', '      zzz'],
    ],
  },

  ghost: {
    idle: [
      ['   .-.', '  ( · )', '  |   |', '  |   |', '  \'~\'~\''],
      ['   .-.', '  ( · )', '  |   |', '  |   |', '  \'~\'~\''],
      ['    .-. ', '   ( · )', '   |   |', '   |   |', '   \'~\'~\''],  // float right
    ],
  },

  robot: {
    idle: [
      ['   [===]', '   [· ·]', '   [___]', '   /| |\\', '    | |'],
      ['   [===]', '   [- -]', '   [___]', '   /| |\\', '    | |'],  // blink
      ['   [===]', '   [· ·]', '   [___]', '   /| |\\', '    | | '],  // shift
    ],
  },

  owl: {
    idle: [
      ['   {o,o}', '   |)·(|', '   -"-"-', '    ^ ^'],
      ['   {-,-}', '   |)·(|', '   -"-"-', '    ^ ^'],  // blink
      ['   {o,o}', '   |)·(|', '   -"-"-', '   ^ ^ '],  // head tilt
    ],
  },
}

// === Enhanced Dragon Art (detailed, multi-size) ===

/**
 * Premium dragon designs for higher tiers.
 * Used in companion-app.sh and session-start for elder+ tiers.
 */
export const PREMIUM_DRAGON_ART = {
  adult: [
    '        /\\    /\\',
    '       /  \\__/  \\',
    '      / ✦      ✦ \\',
    '     |    \\  /    |',
    '     |     \\/     |',
    '      \\  ~~~~  /',
    '       \\______/',
    '      /|\\  /|\\',
    '     / | \\/ | \\',
  ],
  elder: [
    '       ,  ,',
    '      /(  )\\',
    '     /  \\/  \\',
    '    / ★    ★ \\',
    '   |  \\    /  |',
    '   |   \\../   |',
    '    \\  ~~~~  /',
    '     \\______/',
    '    __|    |__',
    '   /  |    |  \\',
    '  /   |    |   \\',
  ],
  ascended: [
    '    ·  \\    /  ·',
    '   · · \\  / · ·',
    '      /\\  /\\',
    '     /  \\/  \\',
    '    / ✧    ✧ \\',
    '   |          |',
    '   |  \\    /  |',
    '    \\  ~~~~  /',
    '     \\______/',
    '    __|    |__',
    '   /  \\    /  \\',
    '  ·    \\  /    ·',
    '        \\/      ',
  ],
}

// === Evolution Form Art ===

/**
 * Form-specific ASCII art for evolved buddies.
 * Used in session-start and terminal rendering when buddy has evolution choices.
 * Key = evolution path id from evolution-paths.ts.
 */
export const EVOLUTION_FORM_ART: Record<string, string[]> = {
  // === Turtle Level 5 Forms ===
  'scholar': [
    '    .════════.',
    '   / ◉    ◉  \\   📜',
    '  |   ⌣⌣⌣⌣   |  ╱',
    '  |  ╌╌╌╌╌╌  | ╱',
    '   \\________/',
    '  /══════════\\',
    ' / ┃┃    ┃┃   \\',
    ' \\══════════════/',
    '    ╰╯    ╰╯',
  ],
  'trickster': [
    '    .═══~═══.',
    '   / ~    ~  \\',
    '  |   >vv<   |',
    '  |  ╌╌  ╌╌  |',
    '   \\___~~___/',
    '  /═══~══~═══\\',
    ' /  ┃┃    ┃┃  \\',
    ' \\══════~══════/',
    '    ╰╯    ╰╯',
  ],

  // === Turtle Level 10 Forms (Scholar branch) ===
  'ancient-sage': [
    '       ◉',
    '    .════|══.',
    '   / ◉    ◉  \\',
    '  |  ~~~~~~~~  |',
    '  |  ╌╌╌╌╌╌╌  |',
    '   \\________/',
    '  /══════════\\',
    ' / ┃┃    ┃┃   \\',
    ' \\══════════════/',
    '    ╰╯    ╰╯',
  ],
  'librarian': [
    '   ┌─┐┌─┐',
    '   │B││B│.══════.',
    '   └─┘└─/ ◉  ◉  \\',
    '        |  ⌣⌣⌣⌣  |',
    '        |  ╌╌╌╌  |',
    '         \\______/',
    '        /═══╬═══\\',
    '       / ┃┃ ╬ ┃┃ \\',
    '       \\═══╬═════/',
    '          ╰╯  ╰╯',
  ],

  // === Turtle Level 10 Forms (Trickster branch) ===
  'jester': [
    '     ♪ ♪ ♪',
    '    .═▲═▲═.',
    '   / ~    ~  \\',
    '  |  >wwww<  |',
    '  |  ╌╌╌╌╌╌  |',
    '   \\________/ ♪',
    '  /══════════\\',
    ' / ┃┃    ┃┃   \\',
    ' \\══════════════/',
    '    ╰╯    ╰╯',
  ],
  'phantom': [
    '      ✧   ✧',
    '    ░══════░',
    '   ░ ·    ·  ░',
    '  ░   ····   ░',
    '  ░  ╌╌╌╌╌╌  ░',
    '   ░________░',
    '  ░══════════░',
    ' ░  ┃┃    ┃┃  ░',
    '  ░══════════░',
    '    ·╰╯  ╰╯·  ✧',
  ],

  // === Cat Level 5 Forms ===
  'hunter': [
    '    /\\   /\\',
    '   /  \\_/  \\',
    '  ( ✦     ✦ )',
    '  (   \\./   )',
    '   \\       /',
    '    |  |  |',
    '    | /|  |',
    '   (~~~)  ↑',
  ],
  'napper': [
    '      zzz',
    '    /\\_/\\',
    '   ( -  - )',
    '   (  ..  )',
    '    \\ ~~ /',
    '     \\  /',
    '  ~~~(    )~~~',
    '      ~~~~',
  ],

  // === Cat Level 10 Forms (Hunter branch) ===
  'panther': [
    '       /\\___/\\',
    '      /       \\',
    '     ( ✧     ✧ )',
    '     |  \\___/  |',
    '      \\       /',
    '       |     |',
    '      /|     |\\',
    '     / |     | \\',
    '    ╰╯       ╰╯',
  ],
  'lynx': [
    '    /|     |\\',
    '   / |\\   /| \\',
    '  (  ( \\_/ )  )',
    '  (  ◉     ◉  )',
    '  |    \\./    |',
    '   \\         /',
    '    |  | |  |',
    '    |  | |  |',
    '    ╰╯   ╰╯',
  ],

  // === Cat Level 10 Forms (Napper branch) ===
  'sphinx': [
    '      ╱╲___╱╲',
    '     /         \\',
    '    (  ?     ?  )',
    '    (    ⌣⌣    )',
    '     \\         /',
    '      |═══════|',
    '     /|       |\\',
    '    ╱  ═══════  ╲',
    '   ╱_____________╲',
  ],
  'cheshire': [
    '    ░         ░',
    '   ░  ·     ·  ░',
    '  ░             ░',
    '      >wwwww<',
    '  ░             ░',
    '   ░           ░',
    '    ░         ░',
    '     ░░░ ░░░',
  ],

  // === Dragon Level 5 Forms ===
  'guardian': [
    '    /\\_____/\\',
    '   / ◉     ◉ \\',
    '  |   \\   /   |',
    '  |    ~~~    |',
    '   \\_________/',
    '   ╠═══╬═══╣',
    '   ╠═══╬═══╣',
    '      /|\\',
    '     / | \\',
  ],
  'inferno': [
    '   ∧ ∧∧ ∧',
    '    \\||/',
    '    /\\_____/\\',
    '   / ✦     ✦ \\',
    '  |   \\^^^/   |',
    '   \\   ~~~   /',
    '    \\_______/',
    '  ·  /|\\  · ·',
    '   ·/ | \\·',
  ],

  // === Dragon Level 10 Forms (Guardian branch) ===
  'elder-wyrm': [
    '      ★   ★',
    '    /\\_______/\\',
    '   / ★       ★ \\',
    '  |    \\   /    |',
    '  |  ~~~~~~~~   |',
    '   \\  ~~~~~~   /',
    '    \\_________/',
    '   ~~~/ | \\~~~',
    '      / | \\',
    '     ╰╯ | ╰╯',
  ],
  'crystal-drake': [
    '    ◇  /\\  ◇',
    '   ◇  /  \\  ◇',
    '    /◇____◇\\',
    '   / ◇    ◇ \\',
    '  | ◇ \\  / ◇ |',
    '   \\ ◇ ~~ ◇ /',
    '    \\◇____◇/',
    '   ◇  /|\\  ◇',
    '     / | \\',
  ],

  // === Dragon Level 10 Forms (Inferno branch) ===
  'chaos-dragon': [
    '    ~\\/\\_/\\/~',
    '   / ?     ✦ \\',
    '  |  /\\  /    |',
    '  | /  \\/  \\  |',
    '   \\  ~?~~  /',
    '    \\~_____~/',
    '  ~  /|\\ ~  ~',
    '    / | \\',
    '   ~  |  ~',
  ],
  'storm-wyrm': [
    '  ⚡  /\\  ⚡',
    '    /\\_____/\\',
    '   / ⚡   ⚡  \\',
    '  |   \\   /   |',
    '  |    ~~~    |',
    '   \\_________/',
    ' ⚡   /|\\   ⚡',
    '     / | \\',
    '  ⚡ /  |  \\ ⚡',
  ],

  // === Ghost Level 5 Forms ===
  'poltergeist': [
    '  📖   .-.   ☕',
    '      ( ~ )',
    '      | > |',
    '      |   |',
    '      | ~ |',
    '      |   |',
    '     \'~\'~\'~\'',
    '   ~    ~    ~',
  ],
  'specter': [
    '    ┄┄┄┄┄',
    '    .─────.',
    '   ( ·   · )',
    '   |  ───  |',
    '   |       |',
    '   |  ···  |',
    '   \'~\'~\'~\'~\'',
    '  ─ ─ ─ ─ ─ ─',
  ],

  // === Ghost Level 10 Forms (Poltergeist branch) ===
  'wraith': [
    '   ░  · ·  ░',
    '  ░·       ·░',
    '  ░  ✦   ✦  ░',
    '  ░·       ·░',
    '  ░    ·    ░',
    '   ░·     ·░',
    '    ░·   ·░',
    '     ░· ·░',
  ],
  'tinkerer': [
    '    ⚙  .-.  🔧',
    '      ( ? )',
    '      | o |',
    '    ⚙ |   | ⚙',
    '      | ~ |',
    '      |   |',
    '     \'~\'~\'~\'',
    '    ⚙   ⚙   ⚙',
  ],

  // === Ghost Level 10 Forms (Specter branch) ===
  'banshee': [
    '    )))  (((',
    '   ))  .-.  ((',
    '  )  ( ✦ ✦ )  (',
    '     |  O  |',
    '  )) |     | ((',
    '     |  ~  |',
    '    \'~\'~\'~\'~\'',
    '   )))  )))  )))',
  ],
  'shade': [
    '     ·  ·  ·',
    '    · .···. ·',
    '   ·  · ✦ ·  ·',
    '    · ····· ·',
    '   ·  ·   ·  ·',
    '    · · · · ·',
    '     · · · ·',
    '      · · ·',
  ],

  // === Owl Level 5 Forms ===
  'professor': [
    '        ▓▓▓▓▓',
    '       ╔═════╗',
    '      {◉,   ◉}',
    '      |) ⌣⌣ (|   📖',
    '      |  ════  | ╱',
    '     ╱|  ┃┃   |╱',
    '    ╱  ════════  ╲',
    '     ──"──"──"──',
    '        ^   ^',
  ],
  'nightwatch': [
    '         ┄┄┄',
    '      ░{✦,  ·}░',
    '      ░|)  (|░',
    '      ░| ── |░',
    '      ░|    |░',
    '       ╰|  |╯',
    '       ╱|  |╲',
    '      ─"──"──"─',
    '       ╰╯  ╰╯',
  ],

  // === Owl Level 10 Forms (Professor branch) ===
  'archmage': [
    '         ✧',
    '         ║',
    '    ★  {★,  ★}  ★',
    '       |) ══ (|',
    '       | ~~~~ |',
    '      ═╠══════╣═',
    '     ═╱  ║  ║  ╲═',
    '    ★ ──"──"──"── ★',
    '        ^    ^',
  ],
  'scribe': [
    '               ✎',
    '      {·,   ·} ╱',
    '      |) ── (|╱',
    '      |  ⌣⌣  |',
    '      |══════|',
    '     ╱| ┃┃┃┃ |╲',
    '     ──"──"──"──',
    '    ≡≡≡  ^  ^ ≡≡≡',
    '    ≡≡≡       ≡≡≡',
  ],

  // === Owl Level 10 Forms (Nightwatch branch) ===
  'ghost-owl': [
    '       ·    ·',
    '     ░░░░░░░░░',
    '    ░  ✦    ✦  ░',
    '    ░ ░)    (░ ░',
    '    ░ ░  ──  ░ ░',
    '    ░ ░░░░░░░░ ░',
    '     ░░░░░░░░░',
    '      ░  ░░  ░',
    '        ·  ·',
  ],
  'sentinel': [
    '       ╔════╗',
    '       ║ ╔╗ ║',
    '      {◉,  ◉}',
    '      |) ── (|',
    '      ╠══════╣',
    '      ╠══════╣',
    '     ╱| ┃┃┃┃ |╲',
    '     ──"──"──"──',
    '        ^  ^',
  ],

  // === Robot Level 5 Forms ===
  'optimizer': [
    '        ▶▶▶',
    '     ┌══════┐',
    '     │ ⏱  ⏱ │',
    '     │  ══  │',
    '     ├─▶▶▶──┤',
    '     │ ║  ║ │',
    '     └──┬┬──┘',
    '      /│  │\\',
    '       │  │',
  ],
  'companion': [
    '        ❀',
    '     (══════)',
    '     ( ◕  ◕ )',
    '     (  ▽▽  )',
    '     ( ♥♥♥♥ )',
    '     (══════)',
    '    ⊂ │  │ ⊃',
    '       │  │',
    '       ╰──╯',
  ],

  // === Robot Level 10 Forms (Optimizer branch) ===
  'quantum': [
    '     ≈ ≈ ≈ ≈',
    '    ┌═══◇═══┐',
    '    │ ∞    ∞ │',
    '   ┌│  ════  │┐',
    '   ││  ◇◇◇  ││',
    '   └│        │┘',
    '    └════════┘',
    '    ≈/│  │\\≈',
    '     ≈│  │≈',
    '      ≈  ≈',
  ],
  'architect-bot': [
    '     ┌──[╬]──┐',
    '     │ ╬   ╬ │',
    '     │ ┌───┐ │',
    '    ├┤ │▒▒▒│ ├┤',
    '     │ │▒▒▒│ │',
    '     │ └───┘ │',
    '     └───────┘',
    '      /│   │\\',
    '       │   │',
    '       ├───┤',
  ],

  // === Robot Level 10 Forms (Companion branch) ===
  'buddy-bot': [
    '        ♥',
    '     [══════]',
    '     [ ^  ^ ]',
    '     [  ωω  ]',
    '     [ ·  · ]',
    '     [══════]',
    '    ⊂ │  │ ⊃',
    '       │  │',
    '       ╰──╯',
  ],
  'medic-bot': [
    '        ╋',
    '     ┌─╋────┐',
    '     │ ⊕  ⊕ │',
    '     │  ──  │',
    '     ├──────┤',
    '    ╋│ ╬╬╬ │╋',
    '     └──┬┬──┘',
    '      /│  │\\',
    '       │  │',
  ],
}

// === Get Animation Frame ===

export function getAnimationFrame(
  species: Species,
  frameIndex: number,
  mood?: Mood,
): string[] | null {
  const anim = SPECIES_ANIMATIONS[species]
  if (!anim) return null

  // Pick animation set based on mood
  let frames: AnimationFrame[]
  if (mood === 'tired' && anim.sleep) {
    frames = anim.sleep
  } else if ((mood === 'happy' || mood === 'excited') && anim.happy) {
    frames = anim.happy
  } else {
    frames = anim.idle
  }

  return frames[frameIndex % frames.length]
}
