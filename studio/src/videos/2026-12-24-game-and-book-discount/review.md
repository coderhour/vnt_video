# Review: 2026-12-24-game-and-book-discount

1. MUST sol2 L2: the 160¢ and 200¢ bars came 10 and 8 frames after the voice starts them (cues at 116 and 164, voice at 106 and 156 by waveform and re-transcribed clips). Fix: offsets -24 and -18. 120¢ (cue 64, voice 65) is right.
2. NICE sol2 L3: $3.25 per 5% jump had no "where from". Fix: show "1% of $65 = 65¢" and "5 × 65¢ = $3.25".
3. NICE sol2 L2: "at every fifth step" stayed under 2 s. Fix: start it on "at", not "every".

Checked, no change needed: sol1-reveal L4 and traps L5 have bunched words ("percent the game", "percent the first"), but no cue uses the wrong ones; "game" is about 5 frames early.

## Fixed

1. Offsets changed; frames on both sides of each cue checked.
2. Two rows added on the right until L5; assert in verify.py.
3. Cue moved to "at" (about 2 s on screen).
