import { describe, it, expect } from 'vitest'
import { formatSpeechBubble } from '../src/speech-bubble.js'

describe('formatSpeechBubble', () => {
  it('returns empty string for empty text', () => {
    expect(formatSpeechBubble('', 'Buddy')).toBe('')
  })

  it('renders single-line bubble correctly', () => {
    const result = formatSpeechBubble('Hello world!', 'Quibble')
    const lines = result.split('\n')

    // Top border
    expect(lines[0]).toMatch(/^┌─+┐$/)
    // Body
    expect(lines[1]).toMatch(/^│ Hello world! +│$/)
    // Bottom with stem connector
    expect(lines[2]).toMatch(/^└─+┬─+┘$/)
    // Stem
    expect(lines[3]).toMatch(/^\s+│$/)
  })

  it('wraps long text into multiple lines', () => {
    const long = 'This is a rather long piece of text that should be wrapped into multiple lines'
    const result = formatSpeechBubble(long, 'Buddy')
    const lines = result.split('\n')

    // top + body lines + bottom + stem
    expect(lines.length).toBeGreaterThan(4)

    // All body lines should have same width
    const bodyLines = lines.slice(1, -2)
    const widths = bodyLines.map(l => l.length)
    expect(new Set(widths).size).toBe(1)
  })

  it('preserves box-drawing alignment', () => {
    const result = formatSpeechBubble('Test', 'B')
    const lines = result.split('\n')

    const topWidth = lines[0].length
    const bodyWidth = lines[1].length
    const bottomWidth = lines[2].length

    expect(topWidth).toBe(bodyWidth)
    expect(topWidth).toBe(bottomWidth)
  })

  it('handles single word', () => {
    const result = formatSpeechBubble('OK', 'B')
    const lines = result.split('\n')

    expect(lines).toHaveLength(4) // top, body, bottom, stem
    expect(lines[1]).toContain('OK')
  })

  it('stem is positioned roughly center', () => {
    const result = formatSpeechBubble('Hello world!', 'B')
    const lines = result.split('\n')
    const bottom = lines[lines.length - 2]
    const stem = lines[lines.length - 1]

    const stemPos = stem.indexOf('│')
    const connectorPos = bottom.indexOf('┬')
    expect(stemPos).toBe(connectorPos)
  })

  it('top and bottom corners are valid box-drawing', () => {
    const result = formatSpeechBubble('Test text here', 'B')
    const lines = result.split('\n')

    expect(lines[0][0]).toBe('┌')
    expect(lines[0][lines[0].length - 1]).toBe('┐')
    expect(lines[lines.length - 2][0]).toBe('└')
    expect(lines[lines.length - 2][lines[lines.length - 2].length - 1]).toBe('┘')
  })
})
