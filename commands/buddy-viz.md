---
description: Generate web visualization dashboard for your buddy — radar chart, progress, achievements, journal. Use when user says "buddy dashboard", "buddy visualization", "buddy web", "show buddy chart".
allowed-tools: Bash, Read, Write
---

# /buddy-viz — Web Dashboard

Generate a single-file HTML visualization of the buddy's evolution journey.

## Steps

1. Read soul file at `~/.claude/plugins/data/buddy-evolution/soul.json`
2. If no soul, tell user to run `/buddy-setup` first
3. Read journal if exists at `<cwd>/.buddy/journal.md` (last 10 entries)
4. Generate single-file HTML with:
   - Header: buddy name, species, rarity, tier
   - Radar chart: 5 stats as SVG pentagon
   - Progress bar: XP to next tier
   - Achievement grid: unlocked + locked badges
   - Journal entries: last 10 sessions
   - Activity pie chart: coding/research/PM/creative distribution
5. Save to `buddy-dashboard.html` in current directory
6. Open in browser: `open buddy-dashboard.html`

## HTML Requirements

- Single file, zero external dependencies
- Dark theme (#0d1117 background)
- Static SVG pre-rendered (works without JS)
- JS for progressive enhancement (hover tooltips, modals)
- Mobile-responsive
- Under 50KB total size

## Radar Chart Layout

Pentagon with 5 axes:
- DEBUGGING (top)
- PATIENCE (top-right)
- CHAOS (bottom-right)
- WISDOM (bottom-left)
- SNARK (top-left)

Filled area shows stat values proportional to 100.
Base stats as dotted outline, current stats as filled.
