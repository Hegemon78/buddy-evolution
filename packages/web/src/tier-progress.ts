/**
 * SVG tier progress bar.
 */

import type { EvolutionTier } from '@buddy-evolution/core'
import { TIER_THRESHOLDS, EVOLUTION_TIERS } from '@buddy-evolution/core'

const TIER_COLORS: Record<EvolutionTier, string> = {
  hatchling: '#6b7280',
  juvenile: '#3b82f6',
  adult: '#8b5cf6',
  elder: '#f59e0b',
  ascended: '#ef4444',
}

export function renderTierProgress(totalXP: number, tier: EvolutionTier): string {
  const idx = EVOLUTION_TIERS.indexOf(tier)
  const nextTier = idx < EVOLUTION_TIERS.length - 1 ? EVOLUTION_TIERS[idx + 1] : null
  const currentThreshold = TIER_THRESHOLDS[tier]
  const nextThreshold = nextTier ? TIER_THRESHOLDS[nextTier] : totalXP
  const progress = nextTier
    ? Math.min(1, (totalXP - currentThreshold) / (nextThreshold - currentThreshold))
    : 1
  const pct = Math.round(progress * 100)
  const color = TIER_COLORS[tier]
  const barWidth = 400

  const tierLabel = nextTier
    ? `${totalXP} / ${nextThreshold} XP → ${nextTier}`
    : `${totalXP} XP — MAX TIER`

  return `<div style="margin:16px 0">
    <div style="display:flex;justify-content:space-between;margin-bottom:4px">
      <span style="color:${color};font-weight:bold;text-transform:capitalize">${tier}</span>
      <span style="color:#8b949e;font-size:12px">${tierLabel}</span>
    </div>
    <svg viewBox="0 0 ${barWidth} 20" style="width:100%;max-width:${barWidth}px;height:20px">
      <rect x="0" y="4" width="${barWidth}" height="12" rx="6" fill="#21262d"/>
      <rect x="0" y="4" width="${Math.round(progress * barWidth)}" height="12" rx="6" fill="${color}"/>
      <text x="${barWidth / 2}" y="13" fill="#e6edf3" font-size="9" text-anchor="middle">${pct}%</text>
    </svg>
  </div>`
}
