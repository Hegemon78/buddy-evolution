/**
 * Achievement badges grid.
 */

import type { Achievement } from '@buddy-evolution/core'
import { ACHIEVEMENT_DEFS } from '@buddy-evolution/core'

export function renderAchievementGrid(unlocked: Achievement[]): string {
  const unlockedIds = new Set(unlocked.map(a => a.id))

  const badges = ACHIEVEMENT_DEFS.map(def => {
    const earned = unlockedIds.has(def.id)
    const opacity = earned ? '1' : '0.3'
    const bg = earned ? 'rgba(78,203,113,0.1)' : 'rgba(255,255,255,0.03)'
    const border = earned ? '#4ecb71' : '#2d333b'
    const date = earned
      ? unlocked.find(a => a.id === def.id)?.unlockedAt?.slice(0, 10) ?? ''
      : 'Locked'

    return `<div style="background:${bg};border:1px solid ${border};border-radius:8px;padding:12px;opacity:${opacity};min-width:140px">
      <div style="font-size:24px;text-align:center">${def.icon}</div>
      <div style="font-size:12px;font-weight:bold;text-align:center;margin-top:4px;color:#e6edf3">${def.name}</div>
      <div style="font-size:10px;text-align:center;color:#8b949e;margin-top:2px">${def.description}</div>
      <div style="font-size:9px;text-align:center;color:#6e7681;margin-top:4px">${date}</div>
    </div>`
  }).join('\n    ')

  return `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;margin:16px 0">
    ${badges}
  </div>`
}
