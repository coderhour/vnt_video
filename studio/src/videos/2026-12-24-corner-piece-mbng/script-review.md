# Script review: 2026-12-24-corner-piece-mbng

Blind answer agrees: 24, variant 28.

1. MUST variant-answer L2: "Around B there are four of those pieces" is false: only BMG and BNG touch B. The four pieces fill everything outside triangle AGC.
2. MUST recap L1: "a line to a midpoint cuts a triangle into two equal areas" is only true for a line from the opposite corner.
3. NICE sol2 L4: one third of the base gives one third of the area only because the heights match, and that was not said.
4. NICE sol2 L5: caption "1/3 of 36, 12 again" reads as a list. Colon.

## Fixed

1. variant-answer L2 reworded; verify.py asserts the four pieces fill ABCG (56); brief updated.
2. recap L1: "from a corner to the middle of the opposite side".
3. sol2 L4 says "equally tall"; brief drops the shared height.
4. Colon in sol2 L5.
