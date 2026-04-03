/**
 * Desktop notifications (macOS/Linux).
 * Silent failure — notifications are optional.
 */

import { execFileSync } from 'node:child_process'

/** Escape a string for use inside AppleScript double-quoted literals. */
function escapeAppleScript(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
}

export function sendNotification(title: string, body: string): void {
  try {
    if (process.platform === 'darwin') {
      const safeBody = escapeAppleScript(body)
      const safeTitle = escapeAppleScript(title)
      execFileSync('osascript', [
        '-e', `display notification "${safeBody}" with title "${safeTitle}"`,
      ], { timeout: 3000, stdio: 'ignore' })
    } else if (process.platform === 'linux') {
      execFileSync('notify-send', [
        title, body, '--icon=dialog-information',
      ], { timeout: 3000, stdio: 'ignore' })
    }
  } catch {
    // Notifications are best-effort
  }
}
