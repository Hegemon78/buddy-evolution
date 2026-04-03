/**
 * Classifies tool usage into activity categories.
 * Claude Code is universal — not just coding.
 */

import type { ActivityCategory } from '@buddy-evolution/core'

const CODE_EXTENSIONS = /\.(ts|js|tsx|jsx|py|go|rs|java|c|cpp|h|rb|php|swift|kt|cs|sh|bash|zsh)$/i
const TEXT_EXTENSIONS = /\.(md|txt|doc|rtf|csv|json|yaml|yml|toml|xml|html|css)$/i
const TEST_PATTERNS = /\b(test|spec|jest|vitest|pytest|cargo test|npm test|pnpm test|go test)\b/i
const COMMIT_PATTERNS = /\bgit (commit|push|merge|rebase)\b/
const BUILD_PATTERNS = /\b(npm run|pnpm |yarn |make |cargo build|go build|docker)\b/

export function classifyToolUse(
  toolName: string,
  toolInput: Record<string, unknown>,
): ActivityCategory {
  switch (toolName) {
    case 'Edit': {
      const filePath = String(toolInput.file_path ?? '')
      if (TEXT_EXTENSIONS.test(filePath) && !CODE_EXTENSIONS.test(filePath)) return 'creative'
      return 'coding'
    }

    case 'Write': {
      const filePath = String(toolInput.file_path ?? '')
      if (TEXT_EXTENSIONS.test(filePath) && !CODE_EXTENSIONS.test(filePath)) return 'creative'
      return 'coding'
    }

    case 'Bash': {
      const cmd = String(toolInput.command ?? '')
      if (TEST_PATTERNS.test(cmd)) return 'coding'
      if (COMMIT_PATTERNS.test(cmd)) return 'coding'
      if (BUILD_PATTERNS.test(cmd)) return 'coding'
      if (/\b(curl|wget|http|gh api)\b/.test(cmd)) return 'research'
      return 'coding'
    }

    case 'WebSearch':
    case 'WebFetch':
      return 'research'

    case 'Read':
    case 'Glob':
    case 'Grep':
      return 'research'

    case 'TaskCreate':
    case 'TaskUpdate':
    case 'TaskList':
    case 'TaskGet':
    case 'TaskStop':
      return 'pm'

    case 'Agent':
      return 'pm'

    case 'NotebookEdit':
      return 'creative'

    default:
      return 'coding'
  }
}

export function detectTestRun(toolName: string, toolInput: Record<string, unknown>): boolean {
  if (toolName !== 'Bash') return false
  return TEST_PATTERNS.test(String(toolInput.command ?? ''))
}

export function detectCommit(toolName: string, toolInput: Record<string, unknown>): boolean {
  if (toolName !== 'Bash') return false
  return COMMIT_PATTERNS.test(String(toolInput.command ?? ''))
}
