# buddy-evolution

Companion progression system for Claude Code. Track achievements, earn XP, grow stats, evolve your buddy — across **all types of work**, not just coding.

Born from the community response to Anthropic's `/buddy` April Fools feature (116+ upvotes). The ASCII pet may be temporary, but the progression lives on.

## What makes this different

Claude Code is used for much more than coding — research, project management, writing, automation. This plugin tracks **all activity types**:

| Category | What it tracks |
|----------|---------------|
| **Coding** | File edits, tests, commits, bash commands |
| **Research** | Web searches, file reading, exploration |
| **Project Management** | Task management, multi-project work |
| **Creative** | Writing, documentation, visualizations |

## Features

- **30 achievements** across 4 universal categories
- **XP & progression** — 5 evolution tiers (Hatchling → Juvenile → Adult → Elder → Ascended)
- **Stat growth** — DEBUGGING, PATIENCE, CHAOS, WISDOM, SNARK with diminishing returns
- **Evolution paths** — 6 species with branching evolution (4 final forms each)
- **Companion app** — live terminal dashboard with ASCII art and stats
- **Session journal** — automatic `.buddy/journal.md` after each session
- **Per-project stats** — XP and sessions tracked per project directory
- **Export card** — shareable text stats card
- **Desktop notifications** — OS-native alerts on achievements (macOS/Linux)
- **File familiarity** — New → Familiar → Expert → Nostalgic
- **Multi-language** — language preference support
- **Fully local** — no data leaves your machine

## Quick Start

### 1. Clone

```bash
git clone https://github.com/Hegemon78/buddy-evolution ~/buddy-evolution
cd ~/buddy-evolution && pnpm install && pnpm build
```

### 2. Add hooks to `~/.claude/settings.json`

Add these inside the `"hooks"` object:

```json
"PostToolUse": [{ "hooks": [{ "type": "command", "command": "node ~/buddy-evolution/packages/plugin/dist/hooks/post-tool-use.js", "timeout": 5 }] }],
"SessionEnd": [{ "hooks": [{ "type": "command", "command": "node ~/buddy-evolution/packages/plugin/dist/hooks/session-end.js", "timeout": 30 }] }],
"SessionStart": [{ "hooks": [{ "type": "command", "command": "node ~/buddy-evolution/packages/plugin/dist/hooks/session-start.js", "timeout": 5 }] }]
```

### 3. Setup your buddy

Start a Claude Code session — the plugin will detect your companion automatically.

### 4. Companion app (optional)

Open a second terminal tab:

```bash
bash ~/buddy-evolution/companion-app.sh
```

Live dashboard refreshing every 30 seconds.

## How It Works

```
Session Start ──→ ASCII greeting + stats + evolution status
       │
   You work normally (coding, research, writing, anything)
       │
   PostToolUse ──→ Classifies each action (coding/research/PM/creative)
       │             Tracks metrics silently in background
       │
Session End ────→ Calculate XP + grow stats + check achievements
                  Update evolution tier + write journal entry
                  Desktop notification on achievements
```

## Evolution Paths

At tier milestones, choose your buddy's evolution path. 6 species with full evolution trees:

| Species | Level 5 | Level 10 |
|---------|---------|----------|
| Turtle | Scholar / Trickster | Ancient Sage, Librarian / Jester, Phantom |
| Cat | Hunter / Napper | Panther, Lynx / Sphinx, Cheshire |
| Dragon | Guardian / Inferno | Elder Wyrm, Crystal Drake / Chaos Dragon, Storm Wyrm |
| Owl | Professor / Nightwatch | Archmage, Scribe / Ghost Owl, Sentinel |
| Robot | Optimizer / Companion | Quantum Core, Architect Bot / Buddy Bot, Medic Bot |
| Ghost | Poltergeist / Specter | Wraith, Tinkerer Ghost / Banshee, Shade |

## Commands

| Command | What it does |
|---------|-------------|
| `bash check.sh` | Quick terminal status |
| `bash companion-app.sh` | Live terminal dashboard |

## Specification

This plugin implements the [buddy-evolution-spec](https://github.com/Hegemon78/buddy-evolution-spec) — the community-driven specification for companion evolution.

## Tech Stack

- TypeScript, pnpm monorepo
- 89 unit tests (Vitest)
- Claude Code hooks (PostToolUse, SessionEnd, SessionStart)
- Zero runtime dependencies

## Credits

| Role | Contributor |
|------|-------------|
| Project lead, author | [@Hegemon78](https://github.com/Hegemon78) |

## Related

- [buddy-evolution-spec](https://github.com/Hegemon78/buddy-evolution-spec) — Community specification
- [GitHub Issue #41867](https://github.com/anthropics/claude-code/issues/41867) — Original feature request (116+ upvotes)
- [GitHub Discussions](https://github.com/Hegemon78/buddy-evolution-spec/discussions) — Community coordination

---

*This is a community project, not affiliated with Anthropic.*
