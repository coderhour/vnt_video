# Script review: 2026-12-24-paint-n-cube-over-half
Blind answer 10 (E) = bank, script. Variant recoded from its wording: 9 = script. Trap stories B 25/49, C 8 + 2, D 343 < 364.5, A 64/216 checked.

1. MUST, sol2 L6: "multiply seven ninths by itself three times over" can be heard as four factors. Fix: say the three factors.
2. MUST, sol1 L12: "Below six?" lists counts but never says the conclusion. Fix: "Below six is no better: …"; verify.py now asserts n = 1–5 all fail.
3. MUST, brief "Not on screen": banned 512 before sol1 L9, but it is the whole-cube total in row 8 (L6). Fix: only the BARE count 512 waits.
4. NICE, sol2 L10: four fifths is not a "small fraction". Fix: "friendly fraction".
5. NICE, variant-answer L1 and L6: caption and voice differed. Fix: same words in both.

## Fixed
1. sol2 L6 reworded, verify.py `heard` updated.
2. sol1 L12 reworded, assert added.
3. brief.md line corrected.
4. sol2 L10 reworded.
5. variant-answer L1, L6: voice and caption now match.
