#!/bin/bash
# Buddy Evolution Companion — live status in a small terminal window
# Opens automatically at session start, refreshes every 30s

clear
while true; do
  # Move cursor to top
  tput cup 0 0 2>/dev/null

  python3 << 'PYEOF'
import json, os, time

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

badge = {"common":"⚪","uncommon":"🟢","rare":"🔵","epic":"🟣","legendary":"🟡"}.get(rarity, "⚪")
fire = " 🔥" if streak >= 3 else ""

# Tier thresholds
th = {"hatchling":0,"juvenile":100,"adult":500,"elder":2000,"ascended":10000}
tiers = ["hatchling","juvenile","adult","elder","ascended"]
idx = tiers.index(tier)
next_t = tiers[idx+1] if idx < len(tiers)-1 else None
remaining = th[next_t] - xp if next_t else 0

# ASCII art
ARTS = {
    "turtle": ["    .----.", "   / °  ° \\", "  |  ~~~~  |", "   \\______/", "  /========\\"],
    "cat": ["   /\\_/\\", "  ( ° ° )", "  (  >  )", "   |   |", "   (~~~)"],
    "dragon": ["    /\\_____/\\", "   / °     ° \\", "  |  \\   /  |", "   \\  ~~~  /", "    \\_____/", "      /|\\"],
    "ghost": ["   .-.", "  ( ° )", "  |   |", "  |   |", "  '~'~'"],
    "robot": ["   [===]", "   [° °]", "   [___]", "   /| |\\", "    | |"],
    "owl": ["   {o,o}", "   |)°(|", "   -\"-\"-", "    ^ ^"],
    "penguin": ["     __", "   (°  °)", "  /(    )\\", "   \\    /", "    \\__/"],
}
art = ARTS.get(species, ["   (?)", f"  ({species})"])

# Progress bar
if next_t:
    cur_th = th[tier]
    pct = (xp - cur_th) / (th[next_t] - cur_th)
    filled = int(pct * 20)
    bar = "█" * filled + "░" * (20 - filled)
    pct_str = f"{int(pct*100)}%"
else:
    bar = "█" * 20
    pct_str = "MAX"

# Stat bars
def sbar(v):
    f = int(v / 100 * 12)
    return "█" * f + "░" * (12 - f)

# Output
print(f"\033[1;36m  ╔══════════════════════════════════════════╗\033[0m")
print(f"\033[1;36m  ║\033[0m  {badge} \033[1m{name}\033[0m the {species}              \033[1;36m║\033[0m")
print(f"\033[1;36m  ║\033[0m  {tier.upper()}{fire}                            \033[1;36m║\033[0m")
print(f"\033[1;36m  ╠══════════════════════════════════════════╣\033[0m")

# Side by side: art + stats
stat_lines = [
    f"  XP: {xp} {bar} {pct_str}",
    f"  → {next_t or 'MAX'} ({remaining} remaining)" if next_t else "  ★ MAXIMUM TIER",
    f"",
    f"  SNARK   {sbar(stats.get('SNARK',0)):12s} {int(stats.get('SNARK',0)):3d}",
    f"  DEBUG   {sbar(stats.get('DEBUGGING',0)):12s} {int(stats.get('DEBUGGING',0)):3d}",
    f"  WISDOM  {sbar(stats.get('WISDOM',0)):12s} {int(stats.get('WISDOM',0)):3d}",
    f"  CHAOS   {sbar(stats.get('CHAOS',0)):12s} {int(stats.get('CHAOS',0)):3d}",
    f"  PATIEN  {sbar(stats.get('PATIENCE',0)):12s} {int(stats.get('PATIENCE',0)):3d}",
]

max_lines = max(len(art), len(stat_lines))
for i in range(max_lines):
    a = art[i] if i < len(art) else ""
    s = stat_lines[i] if i < len(stat_lines) else ""
    print(f"\033[1;36m  ║\033[0m {a:20s} {s:38s}\033[1;36m║\033[0m")

print(f"\033[1;36m  ╠══════════════════════════════════════════╣\033[0m")

# Achievements
if achs:
    icons = " ".join(a["icon"] for a in achs[-8:])
    print(f"\033[1;36m  ║\033[0m  🏆 {icons} ({len(achs)} total)             \033[1;36m║\033[0m")

# Activity
total = sum(totals.values())
if total > 0:
    parts = [f"{k} {int(v/total*100)}%" for k,v in totals.items() if v > 0]
    act_str = " · ".join(parts)
    print(f"\033[1;36m  ║\033[0m  {act_str:40s}\033[1;36m║\033[0m")

# Streak & Sessions
print(f"\033[1;36m  ║\033[0m  Sessions: {sessions} | Streak: {streak}d (best: {longest}d)   \033[1;36m║\033[0m")

# Projects
if projects:
    print(f"\033[1;36m  ╠══════════════════════════════════════════╣\033[0m")
    for p_path, p_data in sorted(projects.items(), key=lambda x: -x[1].get("xp",0))[:3]:
        short = p_path.replace(os.path.expanduser("~"), "~")[-30:]
        print(f"\033[1;36m  ║\033[0m  {short:30s} {p_data['xp']:4d}XP \033[1;36m║\033[0m")

print(f"\033[1;36m  ╚══════════════════════════════════════════╝\033[0m")
print(f"\033[2m  buddy-evolution | refreshes every 30s | Ctrl+C to close\033[0m")
PYEOF

  sleep 30
done
