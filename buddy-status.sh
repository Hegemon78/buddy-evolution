#!/bin/bash
# Buddy Evolution statusline — shows in Claude Code bottom bar
python3 << 'PYEOF'
import json, os
p = os.path.expanduser("~/.claude/plugins/data/buddy-evolution/soul.json")
try:
    d = json.load(open(p))
    name = d["name"]
    species = d["bones"]["species"]
    xp = d["totalXP"]
    tier = d["tier"]
    sessions = d["totalSessions"]
    achs = len(d.get("achievements", []))
    streak = d.get("streak", {}).get("currentDays", 0)

    # Progress bar (10 chars)
    thresholds = {"hatchling":0,"juvenile":100,"adult":500,"elder":2000,"ascended":10000}
    tiers = ["hatchling","juvenile","adult","elder","ascended"]
    idx = tiers.index(tier)
    if idx < len(tiers)-1:
        next_t = tiers[idx+1]
        cur_th = thresholds[tier]
        next_th = thresholds[next_t]
        pct = (xp - cur_th) / (next_th - cur_th)
        filled = int(pct * 8)
        bar = "█" * filled + "░" * (8 - filled)
        target = f"→{next_t[:3]}"
    else:
        bar = "████████"
        target = "MAX"

    rarity_icon = {"common":"⚪","uncommon":"🟢","rare":"🔵","epic":"🟣","legendary":"🟡"}.get(d["bones"]["rarity"],"⚪")
    fire = "🔥" if streak >= 3 else ""

    print(f"{rarity_icon} {name} {tier[:3].upper()} {bar} {xp}XP {target} | 🏆{achs} | {streak}d{fire}")
except:
    pass
PYEOF
