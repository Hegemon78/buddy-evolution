#!/bin/bash
# Buddy Evolution — quick status check
python3 << 'EOF'
import json, os
p = os.path.expanduser("~/.claude/plugins/data/buddy-evolution/soul.json")
d = json.load(open(p))
print(f"{d['name']} the {d['bones']['species']}")
print(f"XP: {d['totalXP']} | Sessions: {d['totalSessions']} | Tier: {d['tier']}")
print(f"Streak: {d['streak']['currentDays']}d | Achievements: {len(d['achievements'])}")
if d.get('projects'):
    print("Projects:")
    for k,v in d['projects'].items():
        print(f"  {k}: {v['xp']} XP, {v['sessions']} sessions")
EOF
