/**
 * Accumulates session metrics from individual tool calls.
 */

import type { SessionMetrics, ActivityCategory } from '@buddy-evolution/core'
import { classifyToolUse, detectTestRun, detectCommit } from './activity-classifier.js'

export function createEmptyMetrics(sessionId: string): SessionMetrics {
  return {
    sessionId,
    startedAt: new Date().toISOString(),
    endedAt: '',
    toolCounts: {},
    activity: { coding: 0, research: 0, pm: 0, creative: 0 },
    fileEdits: 0,
    bashCommands: 0,
    webQueries: 0,
    filesRead: 0,
    uniqueProjects: 0,
    ranTests: false,
    madeCommit: false,
  }
}

export function recordToolUse(
  metrics: SessionMetrics,
  toolName: string,
  toolInput: Record<string, unknown>,
): SessionMetrics {
  const updated = { ...metrics }

  // Count tool usage
  updated.toolCounts = { ...metrics.toolCounts }
  updated.toolCounts[toolName] = (updated.toolCounts[toolName] ?? 0) + 1

  // Classify activity
  const category = classifyToolUse(toolName, toolInput)
  updated.activity = { ...metrics.activity }
  updated.activity[category] += 1

  // Track specific metrics
  if (toolName === 'Edit' || toolName === 'Write') updated.fileEdits = metrics.fileEdits + 1
  if (toolName === 'Bash') updated.bashCommands = metrics.bashCommands + 1
  if (toolName === 'WebSearch' || toolName === 'WebFetch') updated.webQueries = metrics.webQueries + 1
  if (toolName === 'Read') updated.filesRead = metrics.filesRead + 1

  // Detect test runs and commits
  if (detectTestRun(toolName, toolInput)) updated.ranTests = true
  if (detectCommit(toolName, toolInput)) updated.madeCommit = true

  return updated
}

export function finalizeMetrics(metrics: SessionMetrics): SessionMetrics {
  return {
    ...metrics,
    endedAt: new Date().toISOString(),
  }
}
