# Review: 2026-12-24-nine-lights-even-lines

Maths, leaks and leftovers: clean (verify.py OK; 16 = B, variant 256; no parent numbers, no "blank doesn't count").

1. MUST, three-rows L3: "last row: 1 left" is on screen only 0.8 s, then all three counts vanish as 3 x 2 x 1 starts. Fix: keep the three counts above the product until L5.
2. MUST, three-rows L2 (kid test): "every column gets exactly 2" has no reason on screen, the 6 lights have just been cleared. Fix: keep "3 x 2 = 6 lights on" through L2.
3. NICE, rows L6: "leave one out, three ways" shows nothing left out. Fix: amber outline on the left-out row, then the left-out column.
4. NICE, recap L1: first 1.3 s has no content. Fix: show the example panel from frame 0.
5. NICE, rows L3: caption says "A row with lights on", the voice "Any other row". Same meaning, the caption is the clearer one.

## Fixed
1. The three counts stay until L5, the product sits under them.
2. "3 x 2 = 6 lights on" stays through L2, above "each column: 2 on".
3. Amber outlines on the left-out row and column.
4. Example panel on screen from frame 0 of the recap.
5. Left as it is (no narration change needed).
