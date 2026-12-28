# Review: 2026-12-24-five-by-five-dot-squares
Math: verify.py passes (50 = D, variant 70); on-screen numbers, chips, letters and figures match the question; no parent leftovers; no leaks.
1. MUST traps:1: "+ 1 big = 40" is on screen for under 1 s before the next trap. Fix: show the sum from "diamonds".
2. MUST traps:2: "30 + 9 + 4 + 1 = 44" is on screen for about 1.3 s. Fix: show it, and the missing twin, from "every box".
3. NICE traps:2: 9 + 4 + 1 has no "where from". Fix: write "boxes" after them.
4. NICE tilted:5: the 3 by 3 box is not explained, though the 2 by 2 box was (1 + 1 = 2). Fix: a "2 + 1 = 3" chip.
5. NICE boxtrick:3-4: the voice says corners step from dot to dot, but no corner is marked. Fix: red dots on the four corners.

## Fixed
1. The sum shows from "diamonds", about 2.8 s.
2. The twin shows from "every box" and the sum 6 frames later, about 2 s.
3. Now "30 + (9 + 4 + 1) boxes = 44".
4. "2 + 1 = 3" chip from "three" to the end of the line.
5. Red corner dots jump 0, 1, 2, 3 steps with the voice.
Narration and voice unchanged. Stills (`--lines`, `--at 0.5`, single frames) checked again after the edits.
