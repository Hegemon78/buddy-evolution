---
description: Show your buddy's current status — stats, XP, tier, achievements, streak. Use when user says "show buddy", "buddy status", "how is my buddy", "buddy stats", or just "/buddy".
allowed-tools: Bash, Read
---

# /buddy — Companion Status

Show the current state of the user's buddy companion.

## Steps

1. Read soul file at `~/.claude/plugins/data/buddy-evolution/soul.json`
2. If no soul exists, tell user to run `/buddy-setup` first
3. Display buddy status in this format:

```
🐢 Quibble — Level 3 Adult (🔵 Rare)
═══════════════════════════════════════

  [ASCII art]

  XP: 723 / 2000 ████████░░░░░ → Elder
  Streak: Day 5 (best: 12) 🔥
  Sessions: 42

  Stats:
    SNARK     ████████████████████ 74
    WISDOM    ██████████████░░░░░░ 67
    DEBUGGING █████████████░░░░░░░ 45
    PATIENCE  ██████████░░░░░░░░░░ 38
    CHAOS     ████░░░░░░░░░░░░░░░░ 12

  Recent Achievements:
    🐛 Bug Squasher | 🔍 Curious Mind | 🌐 Cross-Domain

  Activity: Coding 45% | Research 30% | PM 15% | Creative 10%
```

4. If tier is close to evolving (< 20% XP remaining), mention it
5. Suggest `/buddy-viz` for full web dashboard

## Notes

- Stats bars: 20 chars wide, filled proportional to value/100
- All data from soul.json, no external calls
- Show top 3 achievements, link to full list
