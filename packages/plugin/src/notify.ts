/**
 * Desktop notifications (macOS/Linux).
 * Silent failure — notifications are optional.
 */

import { execFileSync } from 'node:child_process'

export function sendNotification(title: string, body: string): void {
  try {
    if (process.platform === 'darwin') {
      execFileSync('osascript', [
        '-e', `display notification "${body}" with title "${title}"`,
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
