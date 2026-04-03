import { describe, it, expect } from 'vitest'
import { fnv1aHash, mulberry32, pick } from '../src/prng.js'

describe('fnv1aHash', () => {
  it('produces consistent hash for same input', () => {
    const h1 = fnv1aHash('test-account-id')
    const h2 = fnv1aHash('test-account-id')
    expect(h1).toBe(h2)
  })

  it('produces different hashes for different inputs', () => {
    const h1 = fnv1aHash('account-a')
    const h2 = fnv1aHash('account-b')
    expect(h1).not.toBe(h2)
  })

  it('returns unsigned 32-bit integer', () => {
    const h = fnv1aHash('any-string')
    expect(h).toBeGreaterThanOrEqual(0)
    expect(h).toBeLessThan(2 ** 32)
  })
})

describe('mulberry32', () => {
  it('produces deterministic sequence from same seed', () => {
    const r1 = mulberry32(12345)
    const r2 = mulberry32(12345)
    expect(r1()).toBe(r2())
    expect(r1()).toBe(r2())
    expect(r1()).toBe(r2())
  })

  it('produces values in [0, 1)', () => {
    const rand = mulberry32(99999)
    for (let i = 0; i < 1000; i++) {
      const v = rand()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })

  it('produces different sequences from different seeds', () => {
    const r1 = mulberry32(111)
    const r2 = mulberry32(222)
    // Very unlikely to be equal
    expect(r1()).not.toBe(r2())
  })
})

describe('pick', () => {
  it('picks deterministic element', () => {
    const arr = ['a', 'b', 'c', 'd', 'e'] as const
    const r1 = mulberry32(42)
    const r2 = mulberry32(42)
    expect(pick(arr, r1)).toBe(pick(arr, r2))
  })

  it('always picks from within array', () => {
    const arr = ['x', 'y', 'z'] as const
    const rand = mulberry32(777)
    for (let i = 0; i < 100; i++) {
      expect(arr).toContain(pick(arr, rand))
    }
  })
})
