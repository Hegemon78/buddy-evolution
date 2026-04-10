---
description: Talk to your buddy — contextual response in character. Use when user says "talk to buddy", "chat with buddy", or "/buddy-talk".
allowed-tools: Bash, Read, Write
---

# /buddy-talk — Talk to Your Buddy

Have a brief in-character conversation with your buddy. No cooldown.

## Steps

1. Read soul file at `~/.claude/plugins/data/buddy-evolution/soul.json`
2. If no soul exists, tell user to run `/buddy-setup` first
3. Pick a talk topic from the buddy's `talkTopics` array based on their personality. Choose randomly.
   Example topics by personality:
   - *sarcastic*: `Have you considered that your variable names are... creative?`
   - *cheerful*: `I bet today's going to be a great session!`
   - *stoic*: `Focus on what you can control.`
   - *curious*: `Have you noticed the pattern in your commit history?`
   - *dramatic*: `Shall I narrate your debugging journey? It's quite the epic.`
   - *zen*: `The best code is the code you don't write.`
   - *chaotic*: `What if we just... rewrote everything in Rust?`
   - *scholarly*: `May I suggest a refactoring approach based on established patterns?`
   - *protective*: `I noticed an unhandled edge case. Want me to flag it?`
   - *trickster*: `What's the weirdest thing in your node_modules?`
   - *nostalgic*: `Remember that bug from session #3? Good times.`
   - *philosophical*: `If your code could speak, what would it say about you?`
4. Also incorporate context if available:
   - If `streak.currentDays >= 3`, reference the streak
   - If `emotionalState.mood === 'lonely'`, buddy might ask why you've been away
   - If `emotionalState.mood === 'excited'`, buddy is energetic
5. Display the response in a speech bubble with the buddy's current mood:
   ```
   🐢 Quibble  [curious]
   ┌─────────────────────────────────────────────────────┐
   │ Have you noticed the pattern in your commit history? │
   └─────────────────────────────────────────────────────┘
   ```
6. Apply stat boosts to `emotionalState`:
   - `affection` +8 (capped at 100)
   - `energy` +3 (capped at 100)
   - Set `lastInteraction` to current ISO timestamp
7. Append to `interactionLog`:
   ```json
   { "type": "talk", "timestamp": "<ISO>", "detail": "<topic snippet>" }
   ```
   Keep only the last 50 entries.
8. Save the updated soul back to `soul.json` (write to a temp file first, then rename for safety).

## Notes

- No cooldown for talk — the buddy is always happy to chat
- Pick topic randomly from the personality's `talkTopics` list; use `Date.now()` as seed if needed
- Do not recompute or change `mood` — just update the raw emotional values
- After the response, you may invite the user to reply — but keep it brief and in character
