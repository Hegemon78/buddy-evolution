#!/bin/bash
# Buddy Evolution Companion — live animated status dashboard
# Colored ASCII art, mood expressions, animation frames
# Refreshes every 3s for smooth animation

clear
FRAME=0
while true; do
  # Move cursor to top
  tput cup 0 0 2>/dev/null

  python3 - "$FRAME" << 'PYEOF'
import json, os, time, sys, unicodedata, math
from datetime import datetime, timezone

frame_idx = int(sys.argv[1]) if len(sys.argv) > 1 else 0

p = os.path.expanduser("~/.claude/plugins/data/buddy-evolution/soul.json")
try:
    d = json.load(open(p))
except:
    print("  No buddy yet. Run /buddy-setup")
    exit()

name = d["name"]
species = d["bones"]["species"]
rarity = d["bones"]["rarity"]
tier = d["tier"]
xp = d["totalXP"]
sessions = d["totalSessions"]
achs = d.get("achievements", [])
streak = d.get("streak", {}).get("currentDays", 0)
longest = d.get("streak", {}).get("longestDays", 0)
stats = d.get("stats", {})
totals = d.get("activityTotals", {})
projects = d.get("projects", {})
personality = d.get("personality", "stoic")
evo_choices = d.get("evolutionChoices", {})
evo_form = evo_choices.get("level5", "")

# Emotional state (v2)
emo = d.get("emotionalState", {})
energy = emo.get("energy", 70)
affection = emo.get("affection", 50)
excitement = emo.get("excitement", 0)
last_interact = emo.get("lastInteraction", d.get("createdAt", ""))

# Compute mood from emotional state
def compute_mood():
    if not last_interact:
        return "curious"
    try:
        last = datetime.fromisoformat(last_interact.replace('Z', '+00:00'))
        hours = (datetime.now(timezone.utc) - last).total_seconds() / 3600
    except:
        hours = 0
    if hours >= 168: return "tired"
    if hours >= 72: return "lonely"
    if excitement > 70: return "excited"
    if energy < 20: return "tired"
    if streak >= 7 and energy > 40: return "proud"
    if affection > 80 and energy > 50: return "happy"
    if affection < 25 and energy < 40: return "lonely"
    BIAS = {"sarcastic":"grumpy","zen":"zen","chaotic":"mischievous","cheerful":"happy",
            "curious":"curious","dramatic":"excited","trickster":"mischievous","scholarly":"curious"}
    bias = BIAS.get(personality)
    if bias and energy > 30 and affection > 30: return bias
    if energy > 60 and affection > 50: return "happy"
    return "content"

mood = compute_mood()

# === ANSI Colors ===
def fg256(n): return f"\033[38;5;{n}m"
R = "\033[0m"
B = "\033[1m"
DIM = "\033[2m"

RARITY_COLORS = {
    "common": fg256(252), "uncommon": fg256(78), "rare": fg256(69),
    "epic": fg256(135), "legendary": fg256(220),
}
RARITY_GLOW = {"uncommon": B, "rare": B, "epic": B, "legendary": B}

MOOD_COLORS = {
    "happy": fg256(228), "content": fg256(252), "excited": fg256(213),
    "tired": fg256(245), "lonely": fg256(111), "curious": fg256(117),
    "proud": fg256(220), "grumpy": fg256(203), "zen": fg256(157), "mischievous": fg256(171),
}

MOOD_EYES = {
    "happy": "^", "content": "·", "excited": "✦", "tired": "-", "lonely": "·",
    "curious": "?", "proud": "★", "grumpy": ">", "zen": "◦", "mischievous": "~",
}
MOOD_EMOTE = {
    "happy": "♥", "excited": "!", "tired": "zzz", "lonely": "...",
    "grumpy": "hmph", "mischievous": "hehe", "curious": "?",
}

badge = {"common":"⚪","uncommon":"🟢","rare":"🔵","epic":"🟣","legendary":"🟡"}.get(rarity, "⚪")
fire = " 🔥" if streak >= 3 else ""
rc = RARITY_COLORS.get(rarity, "")
rg = RARITY_GLOW.get(rarity, "")
mc = MOOD_COLORS.get(mood, "")
eye = MOOD_EYES.get(mood, "·")
emote = MOOD_EMOTE.get(mood, "")

# Tier thresholds
th = {"hatchling":0,"juvenile":100,"adult":500,"elder":2000,"ascended":10000}
tiers_list = ["hatchling","juvenile","adult","elder","ascended"]
tier_idx = tiers_list.index(tier)
next_t = tiers_list[tier_idx+1] if tier_idx < len(tiers_list)-1 else None
remaining = th[next_t] - xp if next_t else 0

# === Animated ASCII Art ===
ANIMATIONS = {
    "turtle": {
        "idle": [
            ["    .----.", f"   / {eye}  {eye} \\", "  |  ~~~~  |", "   \\______/", "  /========\\"],
            ["    .----.", f"   / -  - \\", "  |  ~~~~  |", "   \\______/", "  /========\\"],
            ["    .----.", f"   / {eye}  {eye} \\", "  |  ~~~~ |", "   \\______/", "  /========\\"],
        ],
        "sleep": [
            ["    .----.", "   / -  - \\", "  |  ....  |", "   \\______/", "  /========\\"],
        ],
    },
    "dragon": {
        "idle": [
            ["    /\\_____/\\", f"   / {eye}     {eye} \\", "  |  \\   /  |", "   \\  ~~~  /", "    \\_____/", "      /|\\"],
            ["    /\\_____/\\", "   / -     - \\", "  |  \\   /  |", "   \\  ~~~  /", "    \\_____/", "      /|\\"],
            ["    /\\_____/\\", f"   / {eye}     {eye} \\", "  |  \\   /  |", "   \\  ~~~ /", "    \\_____/", "     / |\\"],
        ],
    },
    "cat": {
        "idle": [
            ["   /\\_/\\", f"  ( {eye} {eye} )", "  (  >  )", "   |   |", "   (~~~)"],
            ["   /\\_/\\", "  ( - - )", "  (  >  )", "   |   |", "   (~~~)"],
            ["   /\\_/\\", f"  ( {eye} {eye} )", "  (  >  )", "   |   |", "   (~~ )"],
        ],
    },
    "ghost": {
        "idle": [
            ["   .-.", f"  ( {eye} )", "  |   |", "  |   |", "  '~'~'"],
            ["   .-.", f"  ( {eye} )", "  |   |", "  |   |", "  '~'~'"],
            ["    .-.", f"   ( {eye} )", "   |   |", "   |   |", "   '~'~'"],
        ],
    },
    "robot": {
        "idle": [
            ["   [===]", f"   [{eye} {eye}]", "   [___]", "   /| |\\", "    | |"],
            ["   [===]", "   [- -]", "   [___]", "   /| |\\", "    | |"],
        ],
    },
    "owl": {
        "idle": [
            ["{o,o}", f"   |){eye}(|", '   -"-"-', "    ^ ^"],
            ["{-,-}", f"   |){eye}(|", '   -"-"-', "    ^ ^"],
        ],
    },
}

# Premium dragon for elder/ascended
PREMIUM_DRAGON = {
    "elder": [
        "       ,  ,",
        f"      /( {eye} )\\",
        "     /  \\/  \\",
        f"    / {eye}    {eye} \\",
        "   |  \\    /  |",
        "   |   \\../   |",
        "    \\  ~~~~  /",
        "     \\______/",
        "    __|    |__",
        "   /  |    |  \\",
    ],
    "ascended": [
        "    ·  \\    /  ·",
        "   · · \\  / · ·",
        "      /\\  /\\",
        "     /  \\/  \\",
        f"    / ✧    ✧ \\",
        "   |          |",
        "   |  \\    /  |",
        "    \\  ~~~~  /",
        "     \\______/",
        "    __|    |__",
        "   /  \\    /  \\",
    ],
}

# Select art
if species == "dragon" and tier in PREMIUM_DRAGON:
    art = PREMIUM_DRAGON[tier]
else:
    anim = ANIMATIONS.get(species, {})
    if mood == "tired" and "sleep" in anim:
        frames = anim["sleep"]
    else:
        frames = anim.get("idle", [])
    if frames:
        art = frames[frame_idx % len(frames)]
    else:
        # Fallback to static
        STATIC = {
            "turtle": ["    .----.", f"   / {eye}  {eye} \\", "  |  ~~~~  |", "   \\______/", "  /========\\"],
            "duck": ["     __", f"   >({eye})___", "    (    >  /", "     \\____)_/"],
            "goose": ["       _", f"      ({eye})", "     / | \\", "    /  |  >", "       |", "      / \\"],
            "blob": ["   .~~~~~.", f"  ( {eye}   {eye} )", "  (  ~~~  )", "   '~~~~~'"],
            "cat": ["   /\\_/\\", f"  ( {eye} {eye} )", "  (  >  )", "   |   |", "   (~~~)"],
            "dragon": ["    /\\_____/\\", f"   / {eye}     {eye} \\", "  |  \\   /  |", "   \\  ~~~  /", "    \\_____/", "      /|\\"],
            "octopus": ["    .---.", f"   ( {eye} {eye} )", "    \\   /", "   /|||||\\", "  / ||||| \\"],
            "owl": ["   {o,o}", f"   |){eye}(|", '   -"-"-', "    ^ ^"],
            "penguin": ["     __", f"   ({eye}  {eye})", "  /(    )\\", "   \\    /", "    \\__/"],
            "snail": ["     @  @", f"   __{eye}__{eye}", "  /      \\___", " |  ~~~~  ___|", "  \\______/"],
            "ghost": ["   .-.", f"  ( {eye} )", "  |   |", "  |   |", "  '~'~'"],
            "axolotl": [f"  \\({eye})/", "   (  )", "  /|  |\\", "   ~~~~"],
            "capybara": ["    .---.", f"   / {eye} {eye} \\", "  |  ---  |", "   \\     /", "    '---'", "   /     \\"],
            "cactus": ["    |", f"   /{eye}\\", "  | ~ |--", "  | ~ |", "   \\_/", "   |||"],
            "robot": ["   [===]", f"   [{eye} {eye}]", "   [___]", "   /| |\\", "    | |"],
            "rabbit": ["   (\\  /)", f"   ( {eye}{eye} )", '   c(")(")'],
            "mushroom": ["    .---.", f"   / {eye} {eye} \\", "  (  ~~~  )", "   | | | |", "   |_____|"],
            "chonk": ["   .-----.", f"  / {eye}   {eye} \\", " |  ~~~~~  |", " |         |", "  \\_______/"],
        }
        art = STATIC.get(species, ["   (?)", f"  ({species})"])

# Progress bar
BAR_W = 14
if next_t:
    cur_th = th[tier]
    pct = (xp - cur_th) / (th[next_t] - cur_th)
    filled = int(pct * BAR_W)
    bar = "█" * filled + "░" * (BAR_W - filled)
    pct_str = f"{int(pct*100)}%"
else:
    bar = "█" * BAR_W
    pct_str = "MAX"

# Stat bars
def sbar(v, color=""):
    f = int(v / 100 * 10)
    return f"{color}{'█' * f}{DIM}{'░' * (10 - f)}{R}"

# Box drawing
W = 54

def vlen(s):
    """Visual width accounting for ANSI codes and emoji."""
    # Strip ANSI escape codes for width calculation
    import re
    clean = re.sub(r'\033\[[0-9;]*m', '', s)
    n = 0
    for c in clean:
        w = unicodedata.east_asian_width(c)
        n += 2 if w in ('W', 'F') else 1
    return n

# Border color based on tier
TIER_C = {"hatchling":fg256(245),"juvenile":fg256(69),"adult":fg256(135),"elder":fg256(178),"ascended":fg256(220)}
TC = TIER_C.get(tier, fg256(245))

def row(text):
    pad = W - vlen(text)
    if pad < 0: pad = 0
    return f"{TC}  ║{R}{text}{' '*pad}{TC}║{R}"

def sep(kind="mid"):
    chars = {"top": ("╔","═","╗"), "mid": ("╠","═","╣"), "bot": ("╚","═","╝")}
    l, m, r = chars[kind]
    return f"{TC}  {l}{'═'*W}{r}{R}"

# === Render ===
print(sep("top"))

# Header with mood indicator
mood_dot = f"{mc}●{R}" if mc else "●"
form_label = f" ({evo_form})" if evo_form else ""
print(row(f"  {badge} {B}{name}{R} the {species}{form_label}"))
print(row(f"  {rc}{rg}{tier.upper()}{R}{fire}  {mood_dot} {mc}{mood}{R}"))
print(sep())

# Side by side: art + stats
stat_lines = [
    f"XP: {xp}  {bar}  {pct_str}",
    f"→ {next_t or 'MAX'} ({remaining} remaining)" if next_t else "★ MAXIMUM TIER",
    "",
    f"SNARK  {sbar(stats.get('SNARK',0), fg256(203))} {int(stats.get('SNARK',0)):3d}",
    f"DEBUG  {sbar(stats.get('DEBUGGING',0), fg256(69))} {int(stats.get('DEBUGGING',0)):3d}",
    f"WISDM  {sbar(stats.get('WISDOM',0), fg256(135))} {int(stats.get('WISDOM',0)):3d}",
    f"CHAOS  {sbar(stats.get('CHAOS',0), fg256(208))} {int(stats.get('CHAOS',0)):3d}",
    f"PATCE  {sbar(stats.get('PATIENCE',0), fg256(78))} {int(stats.get('PATIENCE',0)):3d}",
]

# Energy/Affection bars
ebar = int(energy / 100 * 8)
abar = int(affection / 100 * 8)
stat_lines.append("")
stat_lines.append(f"{fg256(220)}⚡{R} {'█'*ebar}{'░'*(8-ebar)} {int(energy):3d}  {fg256(205)}♥{R} {'█'*abar}{'░'*(8-abar)} {int(affection):3d}")

ART_W = 22
max_lines = max(len(art), len(stat_lines))
for i in range(max_lines):
    a = art[i] if i < len(art) else ""
    s = stat_lines[i] if i < len(stat_lines) else ""
    a_colored = f"{rc}{rg}{a}{R}" if a else ""
    a_pad = ART_W - vlen(a)
    inner = f" {a_colored}{' '*max(a_pad,0)} {s}"
    print(row(inner))

# Emote line
if emote:
    print(row(f"  {mc}{emote}{R}"))

print(sep())

# Achievements
if achs:
    icons = " ".join(a["icon"] for a in achs[-8:])
    print(row(f"  🏆 {icons} ({len(achs)} total)"))

# Activity
total = sum(totals.values())
if total > 0:
    cats = {"coding": fg256(69), "research": fg256(135), "pm": fg256(178), "creative": fg256(203)}
    parts = [f"{cats.get(k,'')}{k} {int(v/total*100)}%{R}" for k,v in totals.items() if v > 0]
    print(row(f"  {' · '.join(parts)}"))

# Streak & Sessions
print(row(f"  Sessions: {sessions} | Streak: {streak}d (best: {longest}d)"))

# Projects
if projects:
    print(sep())
    for p_path, p_data in sorted(projects.items(), key=lambda x: -x[1].get("xp",0))[:3]:
        short = p_path.replace(os.path.expanduser("~"), "~")[-28:]
        print(row(f"  {DIM}{short:<28s}{R}  {p_data['xp']:4d}XP"))

print(sep("bot"))
print(f"{DIM}  buddy-evolution | {personality} | refreshes every 3s | Ctrl+C{R}")
PYEOF

  FRAME=$((FRAME + 1))
  sleep 3
done
