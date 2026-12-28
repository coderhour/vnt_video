# Review: 2026-12-24-digits-like-1334
Maths: verify.py passes (495 = C, variant 70); every number, chip, row and trap card on screen was checked against the question and narration. No parent leftovers, no early answer.
1. MUST intro:0: the scene lasts 9.1 s (limit 8 s) because the four digits are read one by one with long pauses. Fix: "One three three four. Can you count every number like it?"
2. MUST captions table-short:3, dots:6, dots:7: "down to 1. 9 plus 8", "by 24. 12 cancels" and "times 9. 495 again" read as decimals (1.9, 24.12, 9.495). Fix: caption overrides that start the second sentence with a word.
3. NICE traps: the card's bottom edge (y 850) touches the two-line caption. Fix: card 20 px shorter.
4. NICE forced:0: nothing on screen for the first 1.6 s. Fix: the four empty tiles come up at "skip".
5. NICE recap:0: nothing on screen for the first 1.5 s. Fix: the 1334 tiles come up at "big idea".
## Fixed
1. Line reworded and re-voiced (check: all lines match); intro is now 7.9 s, choices up by frame 180; chapter lines re-copied into meta.json.
2. Overrides: "down to 1. Nine plus 8", "by 24. Twelve cancels", "times 9: 495 again!". Spoken lines unchanged.
3. Card height 710 → 690.
4. Empty tiles start at "skip" (0.8 s).
5. Recap tiles start at "big" (0.1 s).
