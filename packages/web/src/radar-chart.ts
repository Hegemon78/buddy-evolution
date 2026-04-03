/**
 * SVG radar chart for 5 buddy stats.
 * Pentagon with filled area showing stat values.
 */

import type { Stats } from '@buddy-evolution/core'

const CX = 150
const CY = 150
const R = 120
const STAT_ORDER = ['DEBUGGING', 'PATIENCE', 'CHAOS', 'WISDOM', 'SNARK'] as const
const STAT_COLORS = {
  DEBUGGING: '#e74c3c',
  PATIENCE: '#3498db',
  CHAOS: '#e67e22',
  WISDOM: '#9b59b6',
  SNARK: '#2ecc71',
}

function polarToXY(angle: number, radius: number): [number, number] {
  const rad = (angle - 90) * (Math.PI / 180)
  return [CX + radius * Math.cos(rad), CY + radius * Math.sin(rad)]
}

function makePolygon(values: number[], maxR: number): string {
  return values
    .map((v, i) => {
      const angle = (360 / 5) * i
      const [x, y] = polarToXY(angle, (v / 100) * maxR)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

export function renderRadarChart(stats: Stats, baseStats: Stats): string {
  const vals = STAT_ORDER.map(s => stats[s])
  const baseVals = STAT_ORDER.map(s => baseStats[s])

  // Grid lines (20%, 40%, 60%, 80%, 100%)
  const gridLines = [20, 40, 60, 80, 100]
    .map(pct => {
      const pts = Array.from({ length: 5 }, (_, i) => {
        const [x, y] = polarToXY((360 / 5) * i, (pct / 100) * R)
        return `${x.toFixed(1)},${y.toFixed(1)}`
      }).join(' ')
      return `<polygon points="${pts}" fill="none" stroke="#2d333b" stroke-width="0.5"/>`
    })
    .join('\n    ')

  // Axis lines
  const axisLines = Array.from({ length: 5 }, (_, i) => {
    const [x, y] = polarToXY((360 / 5) * i, R)
    return `<line x1="${CX}" y1="${CY}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#2d333b" stroke-width="0.5"/>`
  }).join('\n    ')

  // Axis labels
  const labels = STAT_ORDER.map((name, i) => {
    const [x, y] = polarToXY((360 / 5) * i, R + 20)
    const color = STAT_COLORS[name]
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="${color}" font-size="10" text-anchor="middle" dominant-baseline="middle">${name} ${Math.round(stats[name])}</text>`
  }).join('\n    ')

  // Base stats polygon (dotted)
  const basePoly = makePolygon(baseVals, R)

  // Current stats polygon (filled)
  const currentPoly = makePolygon(vals, R)

  return `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" style="max-width:300px">
    ${gridLines}
    ${axisLines}
    <polygon points="${basePoly}" fill="none" stroke="#4a5568" stroke-width="1" stroke-dasharray="4,4" opacity="0.5"/>
    <polygon points="${currentPoly}" fill="rgba(78,203,113,0.15)" stroke="#4ecb71" stroke-width="2"/>
    ${labels}
  </svg>`
}
