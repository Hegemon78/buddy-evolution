/**
 * Demo script — generates a sample dashboard HTML.
 * Run: npx tsx packages/web/src/demo.ts
 */

import * as fs from 'node:fs'
import { createNewSoul } from '@buddy-evolution/core'
import type { BuddySoul } from '@buddy-evolution/core'
import { generateDashboardHTML } from './generator.js'

// Create a demo buddy with some progress
const soul: BuddySoul = {
  ...createNewSoul('demo-account-uuid-12345', 'Quibble', 'sarcastic'),
  totalXP: 723,
  tier: 'adult',
  totalSessions: 42,
  streak: { currentDays: 5, longestDays: 12, lastSessionDate: '2026-04-02' },
  stats: {
    DEBUGGING: 52,
    PATIENCE: 41,
    CHAOS: 18,
    WISDOM: 71,
    SNARK: 78,
  },
  activityTotals: { coding: 156, research: 89, pm: 34, creative: 21 },
  achievements: [
    { id: 'first-commit', name: 'First Commit', description: 'Made first commit', category: 'coding', icon: '📝', unlockedAt: '2026-03-15' },
    { id: 'bug-squasher', name: 'Bug Squasher', description: 'Tests after edits', category: 'coding', icon: '🐛', unlockedAt: '2026-03-18' },
    { id: 'curious-mind', name: 'Curious Mind', description: '5+ web queries', category: 'research', icon: '🔍', unlockedAt: '2026-03-20' },
    { id: 'cross-domain', name: 'Cross-Domain', description: 'Coding + research', category: 'research', icon: '🌐', unlockedAt: '2026-03-22' },
    { id: 'organized', name: 'Organized', description: '20+ sessions', category: 'pm', icon: '🗂️', unlockedAt: '2026-03-28' },
    { id: 'first-journal', name: 'First Journal', description: 'First journal entry', category: 'creative', icon: '📖', unlockedAt: '2026-03-15' },
  ],
}

const journal = `## 2026-04-02 — Session #42

**Activity:** Coding (8 edits, tests) + Research (3 queries, 12 files read)
**XP:** +18 (streak x1.6) | Total: 723 | adult
**Stats:** SNARK 78, WISDOM 71, DEBUGGING 52
**Streak:** Day 5 (best: 12)

## 2026-04-01 — Session #41

**Activity:** Coding (5 edits) + Creative
**XP:** +12 (streak x1.5) | Total: 705 | adult
**Stats:** SNARK 76, WISDOM 69, DEBUGGING 50
**Unlocked:** 🗂️ Organized

## 2026-03-31 — Session #40

**Activity:** Research (8 queries, 20 files read) + PM
**XP:** +14 (streak x1.3) | Total: 693 | adult
**Stats:** WISDOM 67, SNARK 75, DEBUGGING 49`

const html = generateDashboardHTML(soul, journal)
const outPath = 'buddy-dashboard-demo.html'
fs.writeFileSync(outPath, html, 'utf-8')
console.log(`Dashboard generated: ${outPath}`)
