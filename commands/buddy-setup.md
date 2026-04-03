---
description: Initialize your buddy companion for the first time. Use when user says "setup buddy", "create buddy", "start buddy evolution", or first time running /buddy.
allowed-tools: Bash, Read, Write, AskUserQuestion
---

# /buddy-setup — First-time Setup

Initialize the buddy evolution companion.

## Steps

1. Check if soul file exists at `~/.claude/plugins/data/buddy-evolution/soul.json`
2. If exists, show current buddy and ask if they want to reset
3. If not exists:
   a. Read account ID from `~/.claude/.credentials.json` (field: `oauthAccount.accountUuid` or `userID`)
   b. If no credentials found, ask user to provide any unique identifier
   c. Generate buddy deterministically from the ID
   d. Show the generated buddy (species, rarity, eye, hat, shiny, stats)
   e. Ask user to name their buddy (or accept generated name)
   f. Ask user to pick personality from 12 presets: stoic, cheerful, sarcastic, curious, dramatic, zen, chaotic, scholarly, protective, trickster, nostalgic, philosophical
   g. Save soul file

## Display Format

```
Your buddy has been born!

  [ASCII art here]

  Species: turtle (Rare 🔵)
  Stats: DEBUGGING 45, PATIENCE 38, CHAOS 12, WISDOM 67, SNARK 74
  Personality: sarcastic

  Name your buddy (or press Enter for auto-name):
```

## Technical Notes

- Soul file path: `~/.claude/plugins/data/buddy-evolution/soul.json`
- Use `@buddy-evolution/core` createNewSoul() function
- Buddy generation is deterministic — same account always gets same species/stats
