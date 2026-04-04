import { describe, it, expect } from 'vitest'
import { renderRarityArt, RESET, BOLD, BLINK, fg256 } from '../src/colors.js'

const SAMPLE_ART = [
  '  (\\ /)',
  '  ( . .)',
  '  c(")(") ',
]

describe('renderRarityArt', () => {
  it('returns same number of lines as input', () => {
    for (const rarity of ['common', 'uncommon', 'rare', 'epic', 'legendary'] as const) {
      const result = renderRarityArt(SAMPLE_ART, rarity)
      expect(result).toHaveLength(SAMPLE_ART.length)
    }
  })

  it('common: gray, no BOLD', () => {
    const result = renderRarityArt(SAMPLE_ART, 'common')
    for (const line of result) {
      expect(line).toContain(fg256(252))
      expect(line).not.toContain(BOLD)
      expect(line).toContain(RESET)
    }
  })

  it('uncommon: green + BOLD', () => {
    const result = renderRarityArt(SAMPLE_ART, 'uncommon')
    for (const line of result) {
      expect(line).toContain(BOLD)
      expect(line).toContain(fg256(78))
    }
  })

  it('rare: alternating two colors + BOLD', () => {
    const result = renderRarityArt(SAMPLE_ART, 'rare')
    expect(result[0]).toContain(fg256(69))
    expect(result[1]).toContain(fg256(117))
    expect(result[2]).toContain(fg256(69))
    for (const line of result) {
      expect(line).toContain(BOLD)
    }
  })

  it('epic: gradient + BOLD', () => {
    const result = renderRarityArt(SAMPLE_ART, 'epic')
    for (const line of result) {
      expect(line).toContain(BOLD)
      expect(line).toContain(RESET)
    }
    // first line should use color closer to 135, last closer to 177
    expect(result[0]).toContain(fg256(135))
    expect(result[2]).toContain(fg256(177))
  })

  it('legendary: BOLD + BLINK + rainbow', () => {
    const result = renderRarityArt(SAMPLE_ART, 'legendary')
    for (const line of result) {
      expect(line).toContain(BOLD)
      expect(line).toContain(BLINK)
      expect(line).toContain(RESET)
    }
  })

  it('handles empty lines array', () => {
    const result = renderRarityArt([], 'epic')
    expect(result).toEqual([])
  })

  it('handles single line', () => {
    const result = renderRarityArt(['hello'], 'rare')
    expect(result).toHaveLength(1)
  })
})
