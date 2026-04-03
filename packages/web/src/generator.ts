/**
 * Generates single-file HTML dashboard for buddy evolution.
 * Dark theme, zero dependencies, static SVG + progressive JS.
 */

import type { BuddySoul } from '@buddy-evolution/core'
import { renderBuddy } from '@buddy-evolution/core'
import { renderRadarChart } from './radar-chart.js'
import { renderTierProgress } from './tier-progress.js'
import { renderAchievementGrid } from './achievement-grid.js'

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function renderActivityPie(totals: Record<string, number>): string {
  const total = Object.values(totals).reduce((a, b) => a + b, 0)
  if (total === 0) return '<div style="color:#6e7681;text-align:center;padding:16px">No activity yet</div>'

  const colors: Record<string, string> = {
    coding: '#3b82f6',
    research: '#8b5cf6',
    pm: '#f59e0b',
    creative: '#ef4444',
  }
  const labels: Record<string, string> = {
    coding: 'Coding',
    research: 'Research',
    pm: 'PM',
    creative: 'Creative',
  }

  let startAngle = 0
  const slices: string[] = []
  const legend: string[] = []

  for (const [key, value] of Object.entries(totals)) {
    if (value === 0) continue
    const pct = value / total
    const endAngle = startAngle + pct * 360

    const startRad = ((startAngle - 90) * Math.PI) / 180
    const endRad = ((endAngle - 90) * Math.PI) / 180
    const largeArc = pct > 0.5 ? 1 : 0
    const x1 = 60 + 50 * Math.cos(startRad)
    const y1 = 60 + 50 * Math.sin(startRad)
    const x2 = 60 + 50 * Math.cos(endRad)
    const y2 = 60 + 50 * Math.sin(endRad)

    if (pct >= 0.999) {
      slices.push(`<circle cx="60" cy="60" r="50" fill="${colors[key] ?? '#6e7681'}"/>`)
    } else {
      slices.push(`<path d="M60,60 L${x1.toFixed(1)},${y1.toFixed(1)} A50,50 0 ${largeArc},1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${colors[key] ?? '#6e7681'}"/>`)
    }

    legend.push(`<div style="display:flex;align-items:center;gap:6px">
      <div style="width:10px;height:10px;border-radius:2px;background:${colors[key] ?? '#6e7681'}"></div>
      <span style="color:#e6edf3;font-size:12px">${labels[key] ?? key} ${Math.round(pct * 100)}%</span>
    </div>`)

    startAngle = endAngle
  }

  return `<div style="display:flex;align-items:center;gap:24px;justify-content:center;margin:16px 0">
    <svg viewBox="0 0 120 120" style="width:120px;height:120px">${slices.join('')}</svg>
    <div style="display:flex;flex-direction:column;gap:4px">${legend.join('')}</div>
  </div>`
}

function renderStreakInfo(soul: BuddySoul): string {
  const fire = soul.streak.currentDays >= 3 ? ' 🔥' : ''
  return `<div style="display:flex;gap:24px;justify-content:center;margin:12px 0;color:#8b949e;font-size:13px">
    <span>Sessions: <b style="color:#e6edf3">${soul.totalSessions}</b></span>
    <span>Streak: <b style="color:#e6edf3">${soul.streak.currentDays} days</b>${fire}</span>
    <span>Best: <b style="color:#e6edf3">${soul.streak.longestDays} days</b></span>
  </div>`
}

export function generateDashboardHTML(soul: BuddySoul, journalEntries?: string): string {
  const buddyArt = escapeHtml(renderBuddy(
    soul.bones.species, soul.bones.eye, soul.bones.hat,
    soul.bones.rarity, soul.bones.shiny, soul.name,
  ))
  const radar = renderRadarChart(soul.stats, soul.bones.baseStats)
  const tierBar = renderTierProgress(soul.totalXP, soul.tier)
  const achievements = renderAchievementGrid(soul.achievements)
  const activityPie = renderActivityPie(soul.activityTotals)
  const streak = renderStreakInfo(soul)

  const journalSection = journalEntries
    ? `<div style="background:#161b22;border:1px solid #21262d;border-radius:8px;padding:16px;margin:16px 0;max-height:400px;overflow-y:auto">
        <h3 style="color:#e6edf3;margin:0 0 12px 0;font-size:14px">Journal</h3>
        <div style="color:#c9d1d9;font-size:12px;white-space:pre-wrap;line-height:1.6">${escapeHtml(journalEntries)}</div>
      </div>`
    : ''

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(soul.name)} — Buddy Evolution Dashboard</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    background: #0d1117;
    color: #e6edf3;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    padding: 24px;
    max-width: 800px;
    margin: 0 auto;
  }
  h1 { font-size: 20px; text-align: center; margin-bottom: 4px; }
  h2 { font-size: 15px; color: #8b949e; text-align: center; margin-bottom: 16px; font-weight: normal; }
  .card {
    background: #161b22;
    border: 1px solid #21262d;
    border-radius: 12px;
    padding: 20px;
    margin-bottom: 16px;
  }
  .card-title {
    font-size: 13px;
    color: #8b949e;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-bottom: 12px;
  }
  .buddy-art {
    text-align: center;
    font-family: monospace;
    font-size: 14px;
    line-height: 1.4;
    color: #c9d1d9;
    white-space: pre;
    margin: 12px 0;
  }
  .section { margin: 16px 0; }
  @media (max-width: 600px) {
    body { padding: 12px; }
    .card { padding: 12px; }
  }
</style>
</head>
<body>

<h1>${escapeHtml(soul.name)}</h1>
<h2>${escapeHtml(soul.bones.species)} · ${escapeHtml(soul.bones.rarity)}${soul.bones.shiny ? ' ✨' : ''} · ${escapeHtml(soul.personality)}</h2>

<div class="card">
  <pre class="buddy-art">${buddyArt}</pre>
</div>

<div class="card">
  <div class="card-title">Tier Progress</div>
  ${tierBar}
  ${streak}
</div>

<div class="card">
  <div class="card-title">Stats</div>
  <div style="display:flex;justify-content:center">
    ${radar}
  </div>
</div>

<div class="card">
  <div class="card-title">Activity</div>
  ${activityPie}
</div>

<div class="card">
  <div class="card-title">Achievements (${soul.achievements.length} / 15)</div>
  ${achievements}
</div>

${journalSection}

<div style="text-align:center;color:#6e7681;font-size:11px;margin-top:24px">
  Buddy Evolution v0.1.0 · <a href="https://github.com/Hegemon78/buddy-evolution-spec" style="color:#58a6ff;text-decoration:none">spec</a>
</div>

</body>
</html>`
}
