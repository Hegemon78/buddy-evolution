/**
 * ANSI color system for terminal rendering.
 * Rarity → color palette, Tier → glow effects, Mood → accent colors.
 */

import type { Rarity, EvolutionTier, Mood } from './types.js'

// === ANSI Escape Helpers ===

export const RESET = '\x1b[0m'
export const BOLD = '\x1b[1m'
export const DIM = '\x1b[2m'
export const ITALIC = '\x1b[3m'
export const BLINK = '\x1b[5m'

// 256-color foreground: \x1b[38;5;{n}m
// 256-color background: \x1b[48;5;{n}m
export function fg256(n: number): string { return `\x1b[38;5;${n}m` }
export function bg256(n: number): string { return `\x1b[48;5;${n}m` }

// True color (24-bit): \x1b[38;2;R;G;Bm
export function fgRGB(r: number, g: number, b: number): string {
  return `\x1b[38;2;${r};${g};${b}m`
}

// === Rarity Color Palettes ===

export interface RarityPalette {
  primary: string    // main body color
  accent: string     // highlights, eyes
  border: string     // box border color
  glow: string       // glow effect (bold, etc.)
  badge: string      // emoji badge
  name: string       // human-readable
}

export const RARITY_PALETTES: Record<Rarity, RarityPalette> = {
  common: {
    primary: fg256(252),      // light gray
    accent: fg256(255),       // white
    border: fg256(245),       // mid gray
    glow: '',
    badge: '⚪',
    name: 'Common',
  },
  uncommon: {
    primary: fg256(78),       // green
    accent: fg256(120),       // light green
    border: fg256(34),        // dark green
    glow: BOLD,
    badge: '🟢',
    name: 'Uncommon',
  },
  rare: {
    primary: fg256(69),       // blue
    accent: fg256(117),       // light blue
    border: fg256(33),        // bright blue
    glow: BOLD,
    badge: '🔵',
    name: 'Rare',
  },
  epic: {
    primary: fg256(135),      // purple
    accent: fg256(177),       // light purple
    border: fg256(93),        // dark purple
    glow: BOLD,
    badge: '🟣',
    name: 'Epic',
  },
  legendary: {
    primary: fg256(220),      // gold
    accent: fg256(228),       // light gold
    border: fg256(178),       // dark gold
    glow: BOLD,
    badge: '🟡',
    name: 'Legendary',
  },
}

// === Tier Visual Styles ===

export interface TierStyle {
  borderChar: string
  cornerTL: string
  cornerTR: string
  cornerBL: string
  cornerBR: string
  color: string
}

export const TIER_STYLES: Record<EvolutionTier, TierStyle> = {
  hatchling: {
    borderChar: '─',
    cornerTL: '┌', cornerTR: '┐', cornerBL: '└', cornerBR: '┘',
    color: fg256(245),
  },
  juvenile: {
    borderChar: '═',
    cornerTL: '╔', cornerTR: '╗', cornerBL: '╚', cornerBR: '╝',
    color: fg256(69),
  },
  adult: {
    borderChar: '═',
    cornerTL: '╔', cornerTR: '╗', cornerBL: '╚', cornerBR: '╝',
    color: fg256(135),
  },
  elder: {
    borderChar: '═',
    cornerTL: '╔', cornerTR: '╗', cornerBL: '╚', cornerBR: '╝',
    color: fg256(178),
  },
  ascended: {
    borderChar: '✦',
    cornerTL: '✧', cornerTR: '✧', cornerBL: '✧', cornerBR: '✧',
    color: fg256(220),
  },
}

// === Mood Accent Colors ===

export const MOOD_COLORS: Record<Mood, string> = {
  happy: fg256(228),       // warm yellow
  content: fg256(252),     // neutral gray
  excited: fg256(213),     // pink
  tired: fg256(245),       // dim gray
  lonely: fg256(111),      // sad blue
  curious: fg256(117),     // cyan
  proud: fg256(220),       // gold
  grumpy: fg256(203),      // red
  zen: fg256(157),         // soft green
  mischievous: fg256(171), // magenta
}

// === Colorize Helper ===

export function colorize(text: string, color: string): string {
  if (!color) return text
  return `${color}${text}${RESET}`
}

// === Gradient Text (horizontal) ===

export function gradientText(text: string, fromColor: number, toColor: number): string {
  const chars = [...text]
  return chars.map((ch, i) => {
    const t = chars.length > 1 ? i / (chars.length - 1) : 0
    const color = Math.round(fromColor + (toColor - fromColor) * t)
    return `${fg256(color)}${ch}`
  }).join('') + RESET
}

// === Rarity Art Renderer ===

const RAINBOW_COLORS = [196, 208, 220, 46, 33, 129] as const

/**
 * Apply ANSI colors to ASCII art lines based on rarity.
 * Visual complexity scales with rarity:
 *   common    — gray, no bold
 *   uncommon  — green accent, bold
 *   rare      — alternating two colors, bold
 *   epic      — per-line gradient, bold
 *   legendary — rainbow per-char cycle, bold + blink
 */
export function renderRarityArt(lines: string[], rarity: Rarity): string[] {
  switch (rarity) {
    case 'common':
      return lines.map(line => `${fg256(252)}${line}${RESET}`)

    case 'uncommon':
      return lines.map(line => `${BOLD}${fg256(78)}${line}${RESET}`)

    case 'rare':
      return lines.map((line, i) => {
        const color = i % 2 === 0 ? fg256(69) : fg256(117)
        return `${BOLD}${color}${line}${RESET}`
      })

    case 'epic':
      return lines.map((line, i) => {
        const t = lines.length > 1 ? i / (lines.length - 1) : 0
        const color = Math.round(135 + (177 - 135) * t)
        return `${BOLD}${fg256(color)}${line}${RESET}`
      })

    case 'legendary':
      return lines.map((line, lineIdx) => {
        const chars = [...line]
        const colored = chars.map((ch, ci) => {
          const idx = (ci + lineIdx) % RAINBOW_COLORS.length
          return `${fg256(RAINBOW_COLORS[idx])}${ch}`
        }).join('')
        return `${BOLD}${BLINK}${colored}${RESET}`
      })
  }
}
