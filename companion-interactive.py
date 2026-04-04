#!/usr/bin/env python3
"""
Buddy Evolution — Interactive Companion App
Curses-based TUI with animated pet, menu system, and real-time stats.
Arrow keys to navigate, Enter to select, Q to quit.
"""

import curses
import json
import os
import time
import math
import subprocess

SOUL_PATH = os.path.expanduser("~/.claude/plugins/data/buddy-evolution/soul.json")

# === Sublevel Computation (mirrors packages/core/src/evolution.ts getSubLevel) ===
_TIER_THRESHOLDS = {"hatchling": 0, "juvenile": 100, "adult": 500, "elder": 2000, "ascended": 10000}
_SUBLEVEL_SPANS = {"hatchling": 25, "juvenile": 100, "adult": 375, "elder": 2000, "ascended": 10000}
_TIER_ORDER = ["hatchling", "juvenile", "adult", "elder", "ascended"]


def get_sublevel(total_xp):
    """Compute sublevel within tier: returns (tier, sublevel 1-4, progress 0.0-1.0)."""
    tier = "hatchling"
    for t in reversed(_TIER_ORDER):
        if total_xp >= _TIER_THRESHOLDS[t]:
            tier = t
            break
    span = _SUBLEVEL_SPANS[tier]
    xp_into = total_xp - _TIER_THRESHOLDS[tier]
    raw = xp_into // span if span > 0 else 0
    sublevel = min(raw, 3)
    xp_sub = xp_into - sublevel * span
    progress = min(xp_sub / span, 1.0) if span > 0 else 0
    return tier, int(sublevel + 1), round(progress, 3)


# === Evolution Form Art Cache (loaded from species.ts via node subprocess) ===
_evo_art_cache = {}


def load_evolution_form_art(form_id):
    """Load static art from EVOLUTION_FORM_ART in species.ts via node. Cached."""
    if form_id in _evo_art_cache:
        return _evo_art_cache[form_id]
    project_dir = os.path.dirname(os.path.abspath(__file__))
    # Try compiled JS first, then tsx for raw TypeScript
    for cmd in [
        ['node', '-e',
         "const {EVOLUTION_FORM_ART} = require('./packages/core/src/species.js');"
         f"const a = EVOLUTION_FORM_ART['{form_id}'];"
         "if(a) process.stdout.write(JSON.stringify(a));"],
        ['npx', 'tsx', '-e',
         "import {EVOLUTION_FORM_ART} from './packages/core/src/species.js';"
         f"const a = EVOLUTION_FORM_ART['{form_id}'];"
         "if(a) process.stdout.write(JSON.stringify(a));"],
    ]:
        try:
            r = subprocess.run(cmd, capture_output=True, text=True, timeout=8, cwd=project_dir)
            if r.returncode == 0 and r.stdout.strip():
                art = json.loads(r.stdout.strip())
                _evo_art_cache[form_id] = art
                return art
        except Exception:
            continue
    _evo_art_cache[form_id] = None
    return None

# === Character Designs ===
# Each design: list of frames, each frame is list of (line, color_pair_id)
# Larger, more detailed characters with multiple animation states

CHARACTERS = {
    "turtle_scholar": {
        "idle": [
            [
                "       .════════.",
                "      ╱ ✦    ✦  ╲",
                "     │   ⌣⌣⌣⌣   │",
                "     │  ╌╌╌╌╌╌  │ 📜",
                "      ╲________╱",
                "     ╱══════════╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "      ╰╯    ╰╯",
            ],
            [
                "       .════════.",
                "      ╱ ─    ─  ╲",
                "     │   ⌣⌣⌣⌣   │",
                "     │  ╌╌╌╌╌╌  │ 📜",
                "      ╲________╱",
                "     ╱══════════╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "      ╰╯    ╰╯",
            ],
            [
                "       .════════.",
                "      ╱ ✦    ✦  ╲",
                "     │   ⌣⌣⌣⌣   │",
                "     │  ╌╌╌╌╌╌  │  ",
                "      ╲________╱",
                "     ╱══════════╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "     ╰╯     ╰╯",
            ],
        ],
        "happy": [
            [
                "       .════════.",
                "      ╱ ^    ^  ╲",
                "     │   ^ωω^   │",
                "     │  ╌╌╌╌╌╌  │ ♥",
                "      ╲________╱",
                "     ╱══════════╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "      ╰╯    ╰╯",
            ],
        ],
        "sleep": [
            [
                "       .════════.",
                "      ╱ ─    ─  ╲",
                "     │   ....   │",
                "     │  ╌╌╌╌╌╌  │   z",
                "      ╲________╱   z",
                "     ╱══════════╲ z",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "      ╰╯    ╰╯",
            ],
            [
                "       .════════.",
                "      ╱ ─    ─  ╲",
                "     │   ....   │    Z",
                "     │  ╌╌╌╌╌╌  │  Z",
                "      ╲________╱  Z",
                "     ╱══════════╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "      ╰╯    ╰╯",
            ],
        ],
    },

    "dragon_fire": {
        "idle": [
            [
                "         /\\    /\\",
                "        /  \\__/  \\",
                "       / ✦      ✦ \\",
                "      │    \\  /    │",
                "      │     \\/     │",
                "       \\  ~~~~  /",
                "        \\______/",
                "       /│\\  /│\\",
                "      / │ \\/ │ \\",
                "     ╱  │    │  ╲",
            ],
            [
                "         /\\    /\\",
                "        /  \\__/  \\",
                "       / ─      ─ \\",
                "      │    \\  /    │",
                "      │     \\/     │",
                "       \\  ~~~~  /",
                "        \\______/",
                "       /│\\  /│\\",
                "      / │ \\/ │ \\",
                "     ╱  │    │  ╲",
            ],
            [
                "        /\\     /\\",
                "       /  \\___/  \\",
                "      / ✦       ✦ \\",
                "     │    \\   /    │",
                "     │     \\/      │",
                "      \\   ~~~~  /",
                "       \\______/",
                "      /│\\   /│\\",
                "     / │ \\ / │ \\",
                "    ╱  │   │   │ ╲",
            ],
        ],
        "happy": [
            [
                "      ~~ /\\    /\\ ~~",
                "     ~~ /  \\__/  \\ ~~",
                "       / ^      ^ \\",
                "      │    \\  /    │",
                "      │     \\/     │",
                "       \\  ^ww^  /",
                "        \\______/",
                "    ~~ /│\\  /│\\ ~~",
                "      / │ \\/ │ \\",
                "     ╱  │    │  ╲",
            ],
        ],
    },

    "phoenix": {
        "idle": [
            [
                "        ·*·",
                "       / ✦ \\",
                "      /  <>  \\",
                "     <   ||   >",
                "      \\  ||  /",
                "     ~ \\ || / ~",
                "    ~~ \\\\||// ~~",
                "     ~~ \\||/ ~~",
                "        VV",
            ],
            [
                "       · * ·",
                "       / ✦ \\",
                "      /  <>  \\",
                "     <   ||   >",
                "      \\  ||  /",
                "    ~  \\ || /  ~",
                "   ~~  \\\\||//  ~~",
                "    ~~  \\||/  ~~",
                "        VV",
            ],
            [
                "        ·*·",
                "       / ─ \\",
                "      /  <>  \\",
                "     <   ||   >",
                "      \\  ||  /",
                "     ~ \\ || / ~",
                "    ~~ \\\\||// ~~",
                "     ~~ \\||/ ~~",
                "         VV",
            ],
        ],
    },

    "cat_hunter": {
        "idle": [
            [
                "      /\\_____/\\",
                "     /  ✦   ✦  \\",
                "    │    >ω<    │",
                "     \\  ╌╌╌╌  /",
                "      │      │",
                "      │  /\\  │",
                "       \\/ │\\/",
                "          │",
                "        ~~~~~",
            ],
            [
                "      /\\_____/\\",
                "     /  ─   ─  \\",
                "    │    >ω<    │",
                "     \\  ╌╌╌╌  /",
                "      │      │",
                "      │  /\\  │",
                "       \\/ │\\/",
                "          │",
                "        ~~~~~",
            ],
            [
                "      /\\_____/\\",
                "     /  ✦   ✦  \\",
                "    │    >ω<    │",
                "     \\  ╌╌╌╌  /",
                "      │      │",
                "      │  /\\  │",
                "       \\/ │\\/",
                "         │",
                "       ~~~~~ ",
            ],
        ],
    },

    "turtle_trickster": {
        "idle": [
            [
                "       .═══~═══.",
                "      ╱ ~    ~  ╲",
                "     │   >vv<   │",
                "     │  ╌╌  ╌╌  │",
                "      ╲___~~___╱",
                "     ╱═══~══~═══╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲══════~══════╱",
                "      ╰╯    ╰╯",
            ],
            [
                "       .═══~═══.",
                "      ╱ ─    ─  ╲",
                "     │   >vv<   │",
                "     │  ╌╌  ╌╌  │",
                "      ╲___~~___╱",
                "     ╱═══~══~═══╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲══════~══════╱",
                "      ╰╯    ╰╯",
            ],
            [
                "       .═══~═══.",
                "      ╱ ~    ~  ╲",
                "     │   >vv<    │",
                "     │  ╌╌  ╌╌  │",
                "      ╲___~~___╱",
                "     ╱═══~══~═══╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲══════~══════╱",
                "     ╰╯     ╰╯",
            ],
        ],
        "happy": [
            [
                "       .═══~═══.",
                "      ╱ ^    ^  ╲",
                "     │   >ww<   │",
                "     │  ╌╌  ╌╌  │ hehe",
                "      ╲___~~___╱",
                "     ╱═══~══~═══╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲══════~══════╱",
                "      ╰╯    ╰╯",
            ],
        ],
    },

    "turtle_ancient_sage": {
        "idle": [
            [
                "          ◉",
                "       .════|══.",
                "      ╱ ◉    ◉  ╲",
                "     │  ~~~~~~~~  │",
                "     │  ╌╌╌╌╌╌╌  │",
                "      ╲________╱",
                "     ╱══════════╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "      ╰╯    ╰╯",
            ],
            [
                "          ◉",
                "       .════|══.",
                "      ╱ ─    ─  ╲",
                "     │  ~~~~~~~~  │",
                "     │  ╌╌╌╌╌╌╌  │",
                "      ╲________╱",
                "     ╱══════════╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "      ╰╯    ╰╯",
            ],
            [
                "         ◉",
                "       .════|══.",
                "      ╱ ◉    ◉  ╲",
                "     │  ~~~~~~~~  │",
                "     │  ╌╌╌╌╌╌╌  │",
                "      ╲________╱",
                "     ╱══════════╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "     ╰╯     ╰╯",
            ],
        ],
        "happy": [
            [
                "          ◉",
                "       .════|══.",
                "      ╱ ^    ^  ╲",
                "     │   ^ωω^    │",
                "     │  ╌╌╌╌╌╌╌  │",
                "      ╲________╱",
                "     ╱══════════╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "      ╰╯    ╰╯",
            ],
        ],
        "sleep": [
            [
                "          ◉",
                "       .════|══.",
                "      ╱ ─    ─  ╲",
                "     │   ....    │",
                "     │  ╌╌╌╌╌╌╌  │   z",
                "      ╲________╱   z",
                "     ╱══════════╲ z",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "      ╰╯    ╰╯",
            ],
        ],
    },

    "turtle_librarian": {
        "idle": [
            [
                "      ┌─┐┌─┐",
                "      │B││B│.════.",
                "      └─┘└─╱ ◉  ◉ ╲",
                "           │  ⌣⌣⌣  │",
                "           │  ╌╌╌╌  │",
                "            ╲_____╱",
                "           ╱══╬════╲",
                "          ╱ ┃┃╬ ┃┃  ╲",
                "          ╲══╬══════╱",
                "            ╰╯   ╰╯",
            ],
            [
                "      ┌─┐┌─┐",
                "      │B││B│.════.",
                "      └─┘└─╱ ─  ─ ╲",
                "           │  ⌣⌣⌣  │",
                "           │  ╌╌╌╌  │",
                "            ╲_____╱",
                "           ╱══╬════╲",
                "          ╱ ┃┃╬ ┃┃  ╲",
                "          ╲══╬══════╱",
                "            ╰╯   ╰╯",
            ],
            [
                "      ┌─┐┌─┐",
                "      │B││B│.════.",
                "      └─┘└─╱ ◉  ◉ ╲",
                "           │  ⌣⌣⌣  │",
                "           │  ╌╌╌╌  │",
                "            ╲_____╱",
                "           ╱══╬════╲",
                "          ╱ ┃┃╬ ┃┃  ╲",
                "          ╲══╬══════╱",
                "           ╰╯    ╰╯",
            ],
        ],
        "happy": [
            [
                "      ┌─┐┌─┐",
                "      │B││B│.════.",
                "      └─┘└─╱ ^  ^ ╲",
                "           │  ^ωω^ │ ♥",
                "           │  ╌╌╌╌  │",
                "            ╲_____╱",
                "           ╱══╬════╲",
                "          ╱ ┃┃╬ ┃┃  ╲",
                "          ╲══╬══════╱",
                "            ╰╯   ╰╯",
            ],
        ],
    },

    "turtle_jester": {
        "idle": [
            [
                "        ♪ ♪ ♪",
                "       .═▲═▲═.",
                "      ╱ ~    ~  ╲",
                "     │  >wwww<  │",
                "     │  ╌╌╌╌╌╌  │",
                "      ╲________╱ ♪",
                "     ╱══════════╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "      ╰╯    ╰╯",
            ],
            [
                "        ♪ ♪ ♪",
                "       .═▲═▲═.",
                "      ╱ ─    ─  ╲",
                "     │  >wwww<  │",
                "     │  ╌╌╌╌╌╌  │",
                "      ╲________╱ ♪",
                "     ╱══════════╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "      ╰╯    ╰╯",
            ],
            [
                "       ♪  ♪  ♪",
                "       .═▲═▲═.",
                "      ╱ ~    ~  ╲",
                "     │  >wwww<   │",
                "     │  ╌╌╌╌╌╌  │",
                "      ╲________╱  ♪",
                "     ╱══════════╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "     ╰╯     ╰╯",
            ],
        ],
        "happy": [
            [
                "       ♪♪ ♪♪ ♪♪",
                "       .═▲═▲═.",
                "      ╱ ^    ^  ╲",
                "     │  >WWWW<  │",
                "     │  ╌╌╌╌╌╌  │ HA!",
                "      ╲________╱",
                "     ╱══════════╲",
                "    ╱  ┃┃    ┃┃  ╲",
                "    ╲════════════╱",
                "      ╰╯    ╰╯",
            ],
        ],
    },

    "turtle_phantom": {
        "idle": [
            [
                "      ✧   ✧",
                "    ░══════░",
                "   ░ ·    ·  ░",
                "  ░   ····   ░",
                "  ░  ╌╌╌╌╌╌  ░",
                "   ░________░",
                "  ░══════════░",
                " ░  ┃┃    ┃┃  ░",
                "  ░══════════░",
                "    ·╰╯  ╰╯·  ✧",
            ],
            [
                "       ✧  ✧",
                "    ░══════░",
                "   ░ ─    ─  ░",
                "  ░   ····   ░",
                "  ░  ╌╌╌╌╌╌  ░",
                "   ░________░",
                "  ░══════════░",
                " ░  ┃┃    ┃┃  ░",
                "  ░══════════░",
                "   ·╰╯  ╰╯·   ✧",
            ],
            [
                "     ✧    ✧",
                "     ░══════░",
                "    ░ ·    ·  ░",
                "   ░   ····   ░",
                "   ░  ╌╌╌╌╌╌  ░",
                "    ░________░",
                "   ░══════════░",
                "  ░  ┃┃    ┃┃  ░",
                "   ░══════════░",
                "     ·╰╯  ╰╯· ✧",
            ],
        ],
    },

    "ghost_specter": {
        "idle": [
            [
                "      .───.",
                "     /  ✦  \\",
                "    │       │",
                "    │  ───  │",
                "    │       │",
                "    │       │",
                "     \\ _ _ /",
                "      ╰ ╯╰╯",
            ],
            [
                "       .───.",
                "      /  ✦  \\",
                "     │       │",
                "     │  ───  │",
                "     │       │",
                "     │       │",
                "      \\ _ _ /",
                "       ╰ ╯╰╯",
            ],
            [
                "      .───.",
                "     /  ─  \\",
                "    │       │",
                "    │  ───  │",
                "    │       │",
                "    │       │",
                "     \\ _ _ /",
                "      ╰╯ ╰╯",
            ],
        ],
    },

    "robot_quantum": {
        "idle": [
            [
                "     ┌═══════┐",
                "     │ ╔═══╗ │",
                "     │ ║✦ ✦║ │",
                "     │ ║ ▬ ║ │",
                "     │ ╚═══╝ │",
                "     └──┬┬──┘",
                "      ┌─┤├─┐",
                "      │ ││ │",
                "      ╘═╧╧═╛",
            ],
            [
                "     ┌═══════┐",
                "     │ ╔═══╗ │",
                "     │ ║─ ─║ │",
                "     │ ║ ▬ ║ │",
                "     │ ╚═══╝ │",
                "     └──┬┬──┘",
                "      ┌─┤├─┐",
                "      │ ││ │",
                "      ╘═╧╧═╛",
            ],
        ],
    },
}

# === Color Pairs ===
# Rarity → color scheme
RARITY_COLORS = {
    "common": (curses.COLOR_WHITE, -1),
    "uncommon": (curses.COLOR_GREEN, -1),
    "rare": (curses.COLOR_CYAN, -1),
    "epic": (curses.COLOR_MAGENTA, -1),
    "legendary": (curses.COLOR_YELLOW, -1),
}

# Rarity → curses attributes (bold, blink)
RARITY_ATTRS = {
    "common": 0,
    "uncommon": curses.A_BOLD,
    "rare": curses.A_BOLD,
    "epic": curses.A_BOLD,
    "legendary": curses.A_BOLD | curses.A_BLINK,
}

# Mood → color
MOOD_PAIR = {
    "happy": 3,      # yellow
    "content": 1,    # white
    "excited": 5,    # magenta
    "tired": 8,      # dim
    "lonely": 4,     # blue
    "grumpy": 2,     # red
    "curious": 6,    # cyan
    "proud": 3,      # yellow
    "zen": 7,        # green
    "mischievous": 5, # magenta
}

def load_soul():
    try:
        return json.load(open(SOUL_PATH))
    except:
        return None

def draw_box(win, y, x, h, w, color):
    """Draw a box with double-line borders."""
    win.attron(curses.color_pair(color))
    win.addstr(y, x, "╔" + "═" * (w - 2) + "╗")
    for i in range(1, h - 1):
        win.addstr(y + i, x, "║")
        win.addstr(y + i, x + w - 1, "║")
    win.addstr(y + h - 1, x, "╚" + "═" * (w - 2) + "╝")
    win.attroff(curses.color_pair(color))

def draw_stat_bar(win, y, x, label, value, color_pair, width=10):
    """Draw a colored stat bar."""
    filled = int(value / 100 * width)
    win.addstr(y, x, f"{label:6s} ", curses.color_pair(1))
    win.addstr(y, x + 7, "█" * filled, curses.color_pair(color_pair) | curses.A_BOLD)
    win.addstr(y, x + 7 + filled, "░" * (width - filled), curses.A_DIM)
    win.addstr(y, x + 7 + width + 1, f"{int(value):3d}", curses.color_pair(1))

def draw_character(win, y, x, frames, frame_idx, color_pair, attrs=0):
    """Draw animated character with optional curses attributes (bold, blink)."""
    frame = frames[frame_idx % len(frames)]
    for i, line in enumerate(frame):
        try:
            win.addstr(y + i, x, line, curses.color_pair(color_pair) | attrs)
        except:
            pass

def main(stdscr):
    # Setup
    curses.curs_set(0)
    curses.use_default_colors()
    stdscr.timeout(100)  # 100ms for smooth animation
    stdscr.nodelay(True)

    # Init color pairs
    curses.init_pair(1, curses.COLOR_WHITE, -1)
    curses.init_pair(2, curses.COLOR_RED, -1)
    curses.init_pair(3, curses.COLOR_YELLOW, -1)
    curses.init_pair(4, curses.COLOR_BLUE, -1)
    curses.init_pair(5, curses.COLOR_MAGENTA, -1)
    curses.init_pair(6, curses.COLOR_CYAN, -1)
    curses.init_pair(7, curses.COLOR_GREEN, -1)
    curses.init_pair(8, curses.COLOR_WHITE, -1)  # dim

    RARITY_PAIR = {"common": 1, "uncommon": 7, "rare": 6, "epic": 5, "legendary": 3}
    TIER_PAIR = {"hatchling": 8, "juvenile": 4, "adult": 5, "elder": 3, "ascended": 3}
    STAT_COLORS = {"SNARK": 2, "DEBUGGING": 4, "WISDOM": 5, "CHAOS": 3, "PATIENCE": 7}

    frame_idx = 0
    tick = 0
    menu_idx = 0
    mode = "dashboard"  # dashboard | menu | character_select | inventory
    char_select_idx = 0
    inv_scroll = 0

    available_chars = list(CHARACTERS.keys())

    # Animation timing
    BLINK_INTERVAL = 30    # ticks (3 seconds at 100ms)
    MOVE_INTERVAL = 50     # ticks (5 seconds)
    pet_x_offset = 0       # horizontal movement offset

    while True:
        soul = load_soul()
        if not soul:
            stdscr.clear()
            stdscr.addstr(2, 4, "No buddy yet. Run /buddy-setup in Claude Code.", curses.color_pair(2))
            stdscr.refresh()
            time.sleep(1)
            continue

        term_h, term_w = stdscr.getmaxyx()
        if term_h < 24 or term_w < 60:
            stdscr.clear()
            stdscr.addstr(0, 0, f"Terminal too small ({term_w}x{term_h}). Need 60x24+.", curses.color_pair(2))
            stdscr.refresh()
            time.sleep(0.5)
            continue

        # Fixed content width, centered
        W = min(64, term_w - 2)
        h = term_h
        w = W
        x_off = max(0, (term_w - W) // 2)

        name = soul["name"]
        species = soul["bones"]["species"]
        rarity = soul["bones"]["rarity"]
        tier = soul["tier"]
        xp = soul["totalXP"]
        sessions = soul["totalSessions"]
        stats = soul.get("stats", {})
        achs = soul.get("achievements", [])
        streak = soul.get("streak", {}).get("currentDays", 0)
        personality = soul.get("personality", "stoic")
        evo_form = soul.get("evolutionChoices", {}).get("level5", "")
        inventory = soul.get("inventory", [])
        equipped = soul.get("equippedItems", {})
        emo = soul.get("emotionalState", {})
        energy = emo.get("energy", 70)
        affection = emo.get("affection", 50)
        mood = emo.get("mood", "content")

        rp = RARITY_PAIR.get(rarity, 1)
        tp = TIER_PAIR.get(tier, 1)
        mp = MOOD_PAIR.get(mood, 1)

        # Tier thresholds
        th = {"hatchling": 0, "juvenile": 100, "adult": 500, "elder": 2000, "ascended": 10000}
        tiers = ["hatchling", "juvenile", "adult", "elder", "ascended"]
        idx = tiers.index(tier)
        next_t = tiers[idx + 1] if idx < len(tiers) - 1 else None
        remaining = th[next_t] - xp if next_t else 0

        # Animation logic
        tick += 1
        if tick % BLINK_INTERVAL == 0:
            frame_idx = 1  # blink
        elif tick % BLINK_INTERVAL == 3:
            frame_idx = 0  # back to idle
        if tick % MOVE_INTERVAL == 0:
            frame_idx = 2  # movement
        elif tick % MOVE_INTERVAL == 5:
            frame_idx = 0

        # Gentle horizontal sway
        pet_x_offset = int(math.sin(tick / 20) * 1)

        stdscr.erase()

        # All drawing uses x_off for centering
        X = x_off

        # === Header ===
        draw_box(stdscr, 0, X, 3, W, tp)
        badge = {"common": "⚪", "uncommon": "🟢", "rare": "🔵", "epic": "🟣", "legendary": "🟡"}.get(rarity, "⚪")
        fire = " 🔥" if streak >= 3 else ""
        form_label = f" ({evo_form})" if evo_form else ""
        stdscr.addstr(1, X + 2, f"{badge} {name} the {species}{form_label}", curses.color_pair(rp) | curses.A_BOLD)
        # Sublevel display: "ADULT 2.3" (tier sublevel.progress_digit)
        _, sub_lvl, sub_prog = get_sublevel(xp)
        prog_digit = int(sub_prog * 10)
        tier_label = f"{tier.upper()} {sub_lvl}.{prog_digit}"
        stdscr.addstr(2, X + 2, tier_label, curses.color_pair(tp) | curses.A_BOLD)
        stdscr.addstr(2, X + 2 + len(tier_label) + 2, f"● {mood}", curses.color_pair(mp))

        # Select character design (live preview in character_select mode)
        if mode == "character_select":
            char = CHARACTERS.get(available_chars[char_select_idx], CHARACTERS["turtle_scholar"])
        else:
            evo_key = evo_form.replace("-", "_")
            form_char_key = f"{species}_{evo_key}"
            if form_char_key in CHARACTERS:
                char = CHARACTERS[form_char_key]
            elif evo_form:
                # Fallback: load evolution form art from species.ts via node subprocess
                node_art = load_evolution_form_art(evo_form)
                if node_art:
                    char = {"idle": [node_art]}
                else:
                    fallback = next((k for k in CHARACTERS if k.startswith(species)), list(CHARACTERS.keys())[0])
                    char = CHARACTERS[fallback]
            else:
                base_key = species if species in CHARACTERS else next(
                    (k for k in CHARACTERS if k.startswith(species)), list(CHARACTERS.keys())[0])
                char = CHARACTERS.get(base_key, CHARACTERS["turtle_scholar"])

        if mood == "tired" and "sleep" in char:
            anim = char["sleep"]
        elif mood in ("happy", "excited") and "happy" in char:
            anim = char["happy"]
        else:
            anim = char["idle"]

        # === Pet Area (left, 28 chars wide) ===
        PET_W = 28
        STATS_W = W - PET_W
        draw_box(stdscr, 3, X, 13, PET_W, tp)
        rarity_attr = RARITY_ATTRS.get(rarity, 0)
        draw_character(stdscr, 5, X + 3 + pet_x_offset, anim, frame_idx, rp, rarity_attr)

        # Emote under pet
        emote_map = {"happy": "♥", "excited": "!", "tired": "zzz", "lonely": "...", "grumpy": "hmph", "mischievous": "hehe"}
        emote_str = emote_map.get(mood, "")
        if emote_str:
            stdscr.addstr(14, X + 4, emote_str, curses.color_pair(mp))

        # === Stats Area (right) ===
        draw_box(stdscr, 3, X + PET_W, 13, STATS_W, tp)
        sx = X + PET_W + 2

        # XP bar
        if next_t:
            pct = (xp - th[tier]) / (th[next_t] - th[tier])
            bar_w = min(14, STATS_W - 22)
            bar_filled = int(pct * bar_w)
            stdscr.addstr(4, sx, f"XP: {xp}", curses.color_pair(1))
            stdscr.addstr(4, sx + 9, "█" * bar_filled, curses.color_pair(3) | curses.A_BOLD)
            stdscr.addstr(4, sx + 9 + bar_filled, "░" * (bar_w - bar_filled), curses.A_DIM)
            stdscr.addstr(4, sx + 9 + bar_w + 1, f"{int(pct * 100)}%", curses.color_pair(1))
            stdscr.addstr(5, sx, f"→ {next_t} ({remaining} left)", curses.A_DIM)
        else:
            stdscr.addstr(4, sx, "XP: MAX ★", curses.color_pair(3) | curses.A_BOLD)

        # Stats
        bar_w_stat = min(10, STATS_W - 16)
        draw_stat_bar(stdscr, 7, sx, "SNARK", stats.get("SNARK", 0), STAT_COLORS["SNARK"], bar_w_stat)
        draw_stat_bar(stdscr, 8, sx, "DEBUG", stats.get("DEBUGGING", 0), STAT_COLORS["DEBUGGING"], bar_w_stat)
        draw_stat_bar(stdscr, 9, sx, "WISDM", stats.get("WISDOM", 0), STAT_COLORS["WISDOM"], bar_w_stat)
        draw_stat_bar(stdscr, 10, sx, "CHAOS", stats.get("CHAOS", 0), STAT_COLORS["CHAOS"], bar_w_stat)
        draw_stat_bar(stdscr, 11, sx, "PATCE", stats.get("PATIENCE", 0), STAT_COLORS["PATIENCE"], bar_w_stat)

        # Energy / Affection
        ebar = int(energy / 100 * 6)
        abar = int(affection / 100 * 6)
        stdscr.addstr(13, sx, "⚡", curses.color_pair(3))
        stdscr.addstr(13, sx + 2, "█" * ebar + "░" * (6 - ebar), curses.color_pair(3))
        stdscr.addstr(13, sx + 9, f"{int(energy):3d}", curses.color_pair(1))
        stdscr.addstr(13, sx + 14, "♥", curses.color_pair(2))
        stdscr.addstr(13, sx + 16, "█" * abar + "░" * (6 - abar), curses.color_pair(2))
        stdscr.addstr(13, sx + 23, f"{int(affection):3d}", curses.color_pair(1))

        # === Bottom Section (with inventory strip) ===
        draw_box(stdscr, 16, X, 6, W, tp)

        # Achievements
        if achs:
            icons = " ".join(a["icon"] for a in achs[-8:])
            try:
                stdscr.addstr(17, X + 2, f"🏆 {icons} ({len(achs)} total)", curses.color_pair(1))
            except:
                stdscr.addstr(17, X + 2, f"Achievements: {len(achs)} total", curses.color_pair(1))

        stdscr.addstr(18, X + 2, f"Sessions: {sessions} | Streak: {streak}d | {personality}", curses.color_pair(1))

        # Inventory strip: equipped items + count
        inv_parts = []
        item_map = {item.get("id"): item for item in inventory}
        for slot in ["hat", "accessory", "background"]:
            eq_id = equipped.get(slot)
            if eq_id and eq_id in item_map:
                inv_parts.append(f"{item_map[eq_id].get('icon', '?')}{item_map[eq_id].get('name', eq_id)}")
        eq_str = " ".join(inv_parts) if inv_parts else "none equipped"
        inv_count = len(inventory)
        try:
            stdscr.addstr(19, X + 2, f"{eq_str}  📦 {inv_count}/15", curses.color_pair(1))
        except Exception:
            pass

        # Menu hints — different per mode
        if mode == "character_select":
            stdscr.addstr(20, X + 2, "↑↓ Browse  Enter=Select  Esc=Back", curses.color_pair(6))
        elif mode == "inventory":
            stdscr.addstr(20, X + 2, "↑↓ Browse  Esc=Back", curses.color_pair(6))
        elif mode == "menu":
            stdscr.addstr(20, X + 2, "↑↓ Navigate  Enter=Select  Esc=Back", curses.color_pair(5))
        else:
            stdscr.addstr(20, X + 2, "[M]enu  [I]nventory  [C]haracter  [Q]uit", curses.A_DIM)

        # === Character Select — sidebar list ===
        if mode == "character_select":
            list_w = 22
            list_x = X + W + 1
            if list_x + list_w < term_w:
                # Draw list to the right of main panel
                draw_box(stdscr, 3, list_x, len(available_chars) + 4, list_w, 6)
                stdscr.addstr(4, list_x + 2, "CHARACTERS", curses.color_pair(6) | curses.A_BOLD)
                for i, ch_name in enumerate(available_chars):
                    attr = curses.A_REVERSE if i == char_select_idx else curses.color_pair(1)
                    label = ch_name.replace("_", " ").title()
                    stdscr.addstr(6 + i, list_x + 2, f" {label:<18s}", attr)
            else:
                # No room on the right — overlay on pet area
                for i, ch_name in enumerate(available_chars):
                    attr = curses.A_REVERSE if i == char_select_idx else curses.color_pair(1)
                    label = ch_name.replace("_", " ").title()
                    try:
                        stdscr.addstr(4 + i, X + 2, f" {label:<20s}", attr)
                    except:
                        pass

        # === Menu Overlay ===
        if mode == "menu":
            mw, mh = 26, 9
            mx = X + W // 2 - mw // 2
            my = 6
            draw_box(stdscr, my, mx, mh, mw, 5)
            stdscr.addstr(my + 1, mx + 2, " MENU ", curses.color_pair(5) | curses.A_BOLD)
            menu_items = ["Pet Buddy", "Talk", "Inventory", "Characters", "Back"]
            for i, item in enumerate(menu_items):
                attr = curses.A_REVERSE if i == menu_idx else curses.color_pair(1)
                stdscr.addstr(my + 3 + i, mx + 3, f" {item:<20s}", attr)

        # === Inventory Overlay ===
        if mode == "inventory":
            inv_w, inv_h = 36, min(len(inventory) + 5, 16)
            inv_x = X + W // 2 - inv_w // 2
            inv_y = 4
            draw_box(stdscr, inv_y, inv_x, inv_h, inv_w, 6)
            stdscr.addstr(inv_y + 1, inv_x + 2, f" INVENTORY ({len(inventory)}/15) ", curses.color_pair(6) | curses.A_BOLD)
            if not inventory:
                stdscr.addstr(inv_y + 3, inv_x + 3, "No items yet!", curses.color_pair(8))
            else:
                visible = inv_h - 4
                start = max(0, min(inv_scroll, len(inventory) - visible))
                for i, item in enumerate(inventory[start:start + visible]):
                    item_id = item.get("id", "")
                    icon = item.get("icon", "?")
                    item_name = item.get("name", item_id)
                    item_type = item.get("type", "")
                    is_eq = (equipped.get("hat") == item_id or
                             equipped.get("accessory") == item_id or
                             equipped.get("background") == item_id)
                    mark = "[✓]" if is_eq else "[ ]"
                    row = inv_y + 3 + i
                    attr = curses.color_pair(7) if is_eq else curses.color_pair(1)
                    try:
                        label = f"{mark} {icon} {item_name:<16s} {item_type}"
                        stdscr.addstr(row, inv_x + 2, label[:inv_w - 4], attr)
                    except Exception:
                        pass
                if len(inventory) > visible:
                    stdscr.addstr(inv_y + inv_h - 2, inv_x + 2, f"↕ {start + 1}-{min(start + visible, len(inventory))}/{len(inventory)}", curses.A_DIM)

        # Footer
        try:
            stdscr.addstr(term_h - 1, X, " buddy-evolution interactive ", curses.A_DIM)
        except:
            pass

        stdscr.refresh()

        # Input
        try:
            key = stdscr.getch()
        except:
            key = -1

        if key == ord('q') or key == ord('Q'):
            break
        elif key == ord('m') or key == ord('M'):
            mode = "menu" if mode != "menu" else "dashboard"
            menu_idx = 0
        elif key == ord('i') or key == ord('I'):
            mode = "inventory" if mode != "inventory" else "dashboard"
            inv_scroll = 0
        elif key == ord('c') or key == ord('C'):
            mode = "character_select" if mode != "character_select" else "dashboard"
            char_select_idx = 0
        elif key == curses.KEY_UP:
            if mode == "menu":
                menu_idx = max(0, menu_idx - 1)
            elif mode == "character_select":
                char_select_idx = max(0, char_select_idx - 1)
            elif mode == "inventory":
                inv_scroll = max(0, inv_scroll - 1)
        elif key == curses.KEY_DOWN:
            if mode == "menu":
                menu_idx = min(4, menu_idx + 1)
            elif mode == "character_select":
                char_select_idx = min(len(available_chars) - 1, char_select_idx + 1)
            elif mode == "inventory":
                inv_scroll = min(max(0, len(inventory) - 1), inv_scroll + 1)
        elif key == 10:  # Enter
            if mode == "menu":
                if menu_idx == 4:  # Back
                    mode = "dashboard"
                elif menu_idx == 2:  # Inventory
                    mode = "inventory"
                    inv_scroll = 0
                elif menu_idx == 3:  # Characters
                    mode = "character_select"
                    char_select_idx = 0
            elif mode == "character_select":
                # Apply selected character as preview (stays until next session)
                mode = "dashboard"
        elif key == 27:  # Escape
            mode = "dashboard"

        time.sleep(0.05)

if __name__ == "__main__":
    try:
        curses.wrapper(main)
    except KeyboardInterrupt:
        pass
