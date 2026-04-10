---
description: Trigger your buddy's evolution when an evolution choice is available. Use when user says "evolve buddy", "buddy evolution", "choose evolution", or "/buddy-evolve".
allowed-tools: Bash, Read, Write
---

# /buddy-evolve — Choose Evolution Path

Let the user pick their buddy's next evolutionary form when one is available.

## Steps

1. Read soul file at `~/.claude/plugins/data/buddy-evolution/soul.json`
2. If no soul exists, tell user to run `/buddy-setup` first
3. Use the following logic to check for available evolution (mirrors `getAvailableEvolution()`):
   - **Level 5 choice** available when `totalXP >= 100` AND `evolutionChoices.level5` is not set
   - **Level 10 choice** available when `totalXP >= 2000` AND `evolutionChoices.level5` is set AND `evolutionChoices.level10` is not set
4. If no evolution is available, show current XP and the next threshold:
   ```
   Spectra is not ready to evolve yet.
   Next evolution: 100 XP (currently: 42 XP)
   ```
5. If evolution IS available, present the two options side-by-side:
   ```
   ✨ Spectra is ready to evolve! (Level 5)
   ══════════════════════════════════════════

   Choose your path:

   1. Poltergeist
      Moves things around, refactors quietly

   2. Specter
      Haunts old code, finds forgotten bugs

   This choice is permanent and shapes Spectra's personality
   and Level 10 evolution options.
   ```
6. Wait for user to pick 1 or 2 (or the name)
7. Write the choice into `soul.json`:
   - For level 5: set `evolutionChoices.level5` to the chosen path's `id`
   - For level 10: set `evolutionChoices.level10` to the chosen path's `id`
8. Confirm the evolution with the new form name:
   ```
   🌟 Spectra evolved into Poltergeist!

      .-.
     ( ° )  ~
     |   | ~~~
     |   |
     '~'~'

   "Reality is just a suggestion, anyway."
   ```

## Evolution Trees (reference for displaying options)

**ghost** (Spectra's species):
- Level 5: Poltergeist → Level 10: Wraith | Tinkerer Ghost
- Level 5: Specter    → Level 10: Banshee | Shade

**turtle:**
- Level 5: Scholar   → Level 10: Ancient Sage | Librarian
- Level 5: Trickster → Level 10: Jester | Phantom

**cat:**
- Level 5: Hunter → Level 10: Panther | Lynx
- Level 5: Napper → Level 10: Sphinx | Cheshire

**dragon:**
- Level 5: Guardian → Level 10: Elder Wyrm | Crystal Drake
- Level 5: Inferno  → Level 10: Chaos Dragon | Storm Wyrm

**owl:**
- Level 5: Professor  → Level 10: Archmage | Scribe
- Level 5: Nightwatch → Level 10: Ghost Owl | Sentinel

**robot:**
- Level 5: Optimizer → Level 10: Quantum Core | Architect Bot
- Level 5: Companion → Level 10: Buddy Bot | Medic Bot

## Notes

- Read the evolution options from `soul.json` → `bones.species` + `evolutionChoices`
- Write only `evolutionChoices.level5` or `evolutionChoices.level10` — never overwrite other fields
- The choice is irreversible — mention this before confirming
- After saving, suggest `/buddy` to see the updated status
