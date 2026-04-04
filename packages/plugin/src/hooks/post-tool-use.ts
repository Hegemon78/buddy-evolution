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

/** Sum all values in a tool counts record */
function totalToolCalls(counts: Record<string, number>): number {
  let sum = 0
  for (const v of Object.values(counts)) sum += v
  return sum
}

try {
  const raw = fs.readFileSync(0, 'utf-8').trim()
  if (!raw) process.exit(0)

  const input: HookInput = JSON.parse(raw)
  const { session_id, tool_name, tool_input } = input
  if (!session_id || !tool_name) process.exit(0)

  const previous = loadSession(session_id)
  let metrics = previous ?? createEmptyMetrics(session_id)
  const prevEdits = metrics.fileEdits
  const prevTools = totalToolCalls(metrics.toolCounts)
  const prevRanTests = metrics.ranTests
  const prevMadeCommit = metrics.madeCommit

  metrics = recordToolUse(metrics, tool_name, tool_input ?? {})

  // Milestone detection — pure arithmetic, no I/O
  const pending: string[] = (metrics as any).pendingReactions ?? []
  const nowTools = totalToolCalls(metrics.toolCounts)

  if (metrics.fileEdits >= 10 && prevEdits < 10) pending.push('10th-edit')
  if (nowTools >= 50 && prevTools < 50) pending.push('50th-tool')
  if (metrics.ranTests && !prevRanTests) pending.push('first-test-run')
  if (metrics.madeCommit && !prevMadeCommit) pending.push('first-commit-session')

  if (pending.length > 0) (metrics as any).pendingReactions = pending

  saveSession(session_id, metrics)
} catch (err) {
  process.stderr.write(`[buddy-evo] ${err}\n`)
}
