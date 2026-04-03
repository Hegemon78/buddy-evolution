import { describe, it, expect } from 'vitest'
import { classifyToolUse, detectTestRun, detectCommit } from '../src/activity-classifier.js'

describe('classifyToolUse', () => {
  it('Edit .ts file → coding', () => {
    expect(classifyToolUse('Edit', { file_path: '/src/app.ts' })).toBe('coding')
  })

  it('Write .md file → creative', () => {
    expect(classifyToolUse('Write', { file_path: '/docs/README.md' })).toBe('creative')
  })

  it('Write .py file → coding', () => {
    expect(classifyToolUse('Write', { file_path: '/src/main.py' })).toBe('coding')
  })

  it('Bash git commit → coding', () => {
    expect(classifyToolUse('Bash', { command: 'git commit -m "fix"' })).toBe('coding')
  })

  it('Bash npm test → coding', () => {
    expect(classifyToolUse('Bash', { command: 'npm test' })).toBe('coding')
  })

  it('Bash curl → research', () => {
    expect(classifyToolUse('Bash', { command: 'curl https://api.example.com' })).toBe('research')
  })

  it('WebSearch → research', () => {
    expect(classifyToolUse('WebSearch', { query: 'react hooks' })).toBe('research')
  })

  it('WebFetch → research', () => {
    expect(classifyToolUse('WebFetch', { url: 'https://docs.example.com' })).toBe('research')
  })

  it('Read → research', () => {
    expect(classifyToolUse('Read', { file_path: '/src/app.ts' })).toBe('research')
  })

  it('Glob → research', () => {
    expect(classifyToolUse('Glob', { pattern: '**/*.ts' })).toBe('research')
  })

  it('TaskCreate → pm', () => {
    expect(classifyToolUse('TaskCreate', { subject: 'Fix bug' })).toBe('pm')
  })

  it('Agent → pm', () => {
    expect(classifyToolUse('Agent', { prompt: 'research this' })).toBe('pm')
  })

  it('NotebookEdit → creative', () => {
    expect(classifyToolUse('NotebookEdit', {})).toBe('creative')
  })

  it('unknown tool → coding (default)', () => {
    expect(classifyToolUse('SomeTool', {})).toBe('coding')
  })
})

describe('detectTestRun', () => {
  it('detects npm test', () => {
    expect(detectTestRun('Bash', { command: 'npm test' })).toBe(true)
  })

  it('detects vitest', () => {
    expect(detectTestRun('Bash', { command: 'pnpm vitest run' })).toBe(true)
  })

  it('detects pytest', () => {
    expect(detectTestRun('Bash', { command: 'pytest -v' })).toBe(true)
  })

  it('non-test Bash → false', () => {
    expect(detectTestRun('Bash', { command: 'ls -la' })).toBe(false)
  })

  it('non-Bash tool → false', () => {
    expect(detectTestRun('Edit', { command: 'test' })).toBe(false)
  })
})

describe('detectCommit', () => {
  it('detects git commit', () => {
    expect(detectCommit('Bash', { command: 'git commit -m "msg"' })).toBe(true)
  })

  it('detects git push', () => {
    expect(detectCommit('Bash', { command: 'git push origin main' })).toBe(true)
  })

  it('non-commit Bash → false', () => {
    expect(detectCommit('Bash', { command: 'git status' })).toBe(false)
  })
})
