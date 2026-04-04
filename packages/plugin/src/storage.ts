/**
 * File I/O for soul state and session tracking.
 */

import * as fs from 'node:fs'
import * as path from 'node:path'
import * as os from 'node:os'
import type { BuddySoul, SessionMetrics } from '@buddy-evolution/core'

const DATA_DIR = path.join(os.homedir(), '.claude', 'plugins', 'data', 'buddy-evolution')
const SOUL_PATH = path.join(DATA_DIR, 'soul.json')
const SESSION_DIR = os.tmpdir()

function ensureDir(dir: string): void {
  fs.mkdirSync(dir, { recursive: true })
}

// === Soul ===

export function loadSoul(): BuddySoul | null {
  if (!fs.existsSync(SOUL_PATH)) return null
  try {
    const raw = fs.readFileSync(SOUL_PATH, 'utf-8')
    const soul = JSON.parse(raw) as BuddySoul
    return migrateSoul(soul)
  } catch {
    return null
  }
}

/** Migrate v1 soul to v2 (add emotional state, interaction log, memory bank) */
function migrateSoul(soul: BuddySoul): BuddySoul {
  if (soul.version === 2 && soul.emotionalState) return soul

  if (!soul.emotionalState) {
    soul.emotionalState = {
      mood: 'curious',
      energy: 70,
      affection: 50,
      excitement: 0,
      lastInteraction: new Date().toISOString(),
      lastSessionEnd: new Date().toISOString(),
      moodHistory: [],
    }
  }
  if (!soul.interactionLog) soul.interactionLog = []
  if (!soul.memoryBank) {
    soul.memoryBank = {
      milestones: [],
      patterns: [],
      insideJokes: [],
      relationshipStage: 'stranger',
    }
  }
  // Sync inventory with existing achievements
  if (!soul.inventory || soul.inventory.length === 0) {
    try {
      const itemsPath = path.resolve(__dirname, '../../core/dist/items.js')
      const { checkItemUnlocks } = require(itemsPath)
      soul.inventory = checkItemUnlocks(soul, soul.achievements ?? [])
    } catch {
      soul.inventory = []
    }
  }
  if (!soul.equippedItems) soul.equippedItems = {}

  soul.version = 2
  return soul
}

export function saveSoul(soul: BuddySoul): void {
  ensureDir(DATA_DIR)
  // Atomic write: tmp file + rename (prevents corruption on crash)
  const tmp = SOUL_PATH + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(soul, null, 2), 'utf-8')
  fs.renameSync(tmp, SOUL_PATH)
}

export function soulExists(): boolean {
  return fs.existsSync(SOUL_PATH)
}

export function getSoulPath(): string {
  return SOUL_PATH
}

// === Session State ===

/** Sanitize session ID to prevent path traversal */
function sanitizeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64)
}

function sessionPath(sessionId: string): string {
  return path.join(SESSION_DIR, `buddy-session-${sanitizeId(sessionId)}.json`)
}

export function loadSession(sessionId: string): SessionMetrics | null {
  const p = sessionPath(sessionId)
  if (!fs.existsSync(p)) return null
  try {
    const raw = fs.readFileSync(p, 'utf-8')
    return JSON.parse(raw) as SessionMetrics
  } catch {
    return null
  }
}

export function saveSession(sessionId: string, metrics: SessionMetrics): void {
  fs.writeFileSync(sessionPath(sessionId), JSON.stringify(metrics), 'utf-8')
}

export function deleteSession(sessionId: string): void {
  const p = sessionPath(sessionId)
  if (fs.existsSync(p)) fs.unlinkSync(p)
}

// === Journal ===

export function appendJournal(cwd: string, entry: string): void {
  // Validate cwd is a real directory, fallback to home
  const resolvedCwd = path.resolve(cwd)
  if (!fs.existsSync(resolvedCwd) || !fs.statSync(resolvedCwd).isDirectory()) {
    return // Skip journal if cwd is invalid
  }

  const journalDir = path.join(resolvedCwd, '.buddy')
  ensureDir(journalDir)
  const journalPath = path.join(journalDir, 'journal.md')

  const prefix = fs.existsSync(journalPath) ? '\n' : '# Buddy Journal\n\n'
  fs.appendFileSync(journalPath, prefix + entry + '\n', 'utf-8')
}
