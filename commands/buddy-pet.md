---
description: Pet your buddy — affection +10, energy +5, personality reaction. Use when user says "pet buddy", "pet my buddy", or "/buddy-pet".
allowed-tools: Bash, Read, Write
---

# /buddy-pet — Pet Your Buddy

Give your buddy some affection and get a personality-voiced reaction.

## Steps

1. Read soul file at `~/.claude/plugins/data/buddy-evolution/soul.json`
2. If no soul exists, tell user to run `/buddy-setup` first
3. Check cooldown: look at `interactionLog` for the last entry with `type: "pet"`.
   If the last pet was less than 5 minutes ago, show a cooldown message and stop:
   ```
   Quibble needs a moment. Try again in 2 minutes.
   ```
4. Apply stat boosts to `emotionalState`:
   - `affection` +10 (capped at 100)
   - `energy` +5 (capped at 100)
   - Set `lastInteraction` to current ISO timestamp
5. Pick a pet response from `personality` using the `petResponse` array for the buddy's personality preset. Choose randomly.
   Example responses by personality:
   - *sarcastic*: `I suppose that's... acceptable.`
   - *cheerful*: `Yay! *wiggles happily*`
   - *stoic*: `Acknowledged.`
   - *zen*: `*peaceful presence*`
   - *chaotic*: `*vibrates chaotically*`
6. Display the response in a speech bubble with the buddy's name:
   ```
   🐢 Quibble
   ┌─────────────────────────────────────┐
   │ I suppose that's... acceptable.     │
   └─────────────────────────────────────┘

   Affection: ████████████████████ 74  (+10)
   Energy:    ██████████████░░░░░░ 55  (+5)
   ```
7. Append to `interactionLog`:
   ```json
   { "type": "pet", "timestamp": "<ISO>", "detail": "affection +10" }
   ```
   Keep only the last 50 entries.
8. Save the updated soul back to `soul.json` (write to a temp file first, then rename for safety).

## Notes

- Cooldown is 5 minutes between pets — this prevents spamming and keeps the interaction meaningful
- Do not recompute or change `mood` — just update the raw emotional values
- The pet response comes from `soul.personality` → match to the personality's `petResponse` lines shown above
- Suggest `/buddy` to see the full status after petting
