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
    return JSON.parse(raw) as BuddySoul
  } catch {
    return null
  }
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
  fs.writeFileSync(sessionPath(sessionId), JSON.stringify(metrics), { encoding: 'utf-8', mode: 0o600 })
}

export function deleteSession(sessionId: string): void {
  const p = sessionPath(sessionId)
  if (fs.existsSync(p)) fs.unlinkSync(p)
}

// === Journal ===

export function appendJournal(cwd: string, entry: string): void {
  // Validate cwd is a real directory
  const resolvedCwd = path.resolve(cwd)
  if (!fs.existsSync(resolvedCwd) || !fs.statSync(resolvedCwd).isDirectory()) {
    return // Skip journal if cwd is invalid
  }

  // Restrict journal writes to paths under the user's home directory
  const home = os.homedir()
  if (!resolvedCwd.startsWith(home + path.sep) && resolvedCwd !== home) {
    return // Skip journal for paths outside home directory
  }

  // Prevent writes to sensitive directories
  const sensitive = ['.ssh', '.gnupg', '.aws', '.config/secrets'].map(d => path.join(home, d))
  if (sensitive.some(s => resolvedCwd.startsWith(s))) {
    return
  }

  const journalDir = path.join(resolvedCwd, '.buddy')
  ensureDir(journalDir)
  const journalPath = path.join(journalDir, 'journal.md')

  const prefix = fs.existsSync(journalPath) ? '\n' : '# Buddy Journal\n\n'
  fs.appendFileSync(journalPath, prefix + entry + '\n', 'utf-8')
}
