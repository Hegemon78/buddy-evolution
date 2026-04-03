#!/usr/bin/env node
/**
 * PostToolUse hook — fires on every tool call.
 * Reads stdin JSON, classifies activity, updates session state.
 */

import * as fs from 'node:fs'
import { loadSession, saveSession } from '../storage.js'
import { createEmptyMetrics, recordToolUse } from '../session-tracker.js'

interface HookInput {
  session_id: string
  tool_name: string
  tool_input: Record<string, unknown>
  cwd?: string
}

try {
  const raw = fs.readFileSync(0, 'utf-8').trim()
  if (!raw) process.exit(0)

  const input: HookInput = JSON.parse(raw)
  const { session_id, tool_name, tool_input } = input
  if (!session_id || !tool_name) process.exit(0)

  let metrics = loadSession(session_id) ?? createEmptyMetrics(session_id)
  metrics = recordToolUse(metrics, tool_name, tool_input ?? {})
  saveSession(session_id, metrics)
} catch (err) {
  process.stderr.write(`[buddy-evo] ${err}\n`)
}
