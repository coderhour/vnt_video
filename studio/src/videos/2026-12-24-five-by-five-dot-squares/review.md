# Review: 2026-12-24-five-by-five-dot-squares
Math: verify.py passes (50 = D, variant 70); on-screen numbers, chips, letters and figures match the question; no parent leftovers; no leaks.
1. MUST traps:1: "+ 1 big = 40" is on screen for under 1 s before the next trap. Fix: show the sum from "diamonds".
2. MUST traps:2: "30 + 9 + 4 + 1 = 44" is on screen for about 1.3 s. Fix: show it, and the missing twin, from "every box".
3. NICE traps:2: 9 + 4 + 1 has no "where from". Fix: write "boxes" after them.
4. NICE tilted:5: the 3 by 3 box is not explained, though the 2 by 2 box was (1 + 1 = 2). Fix: a "2 + 1 = 3" chip.
5. NICE boxtrick:3-4: the voice says corners step from dot to dot, but no corner is marked. Fix: red dots on the four corners.

Follow-up (faults found later in the three copies of this video):
6. MUST traps:0-2: each card leaves with its own line (A's missed square is fully drawn for about 0.5 s) and "9 small + 1 big = 40" shows 1.2-2 s before the words. Fix: each number on its word; a card stays until the next choice's number is spoken.
7. MUST boxtrick:2: "= 2 squares" is up for about 1 s. Fix: hold the 2 by 2 box until "box" in line 3.
8. MUST tilted:7: the "3" and "1" brackets are gone after about 0.8 s. Fix: keep them until "fits" in line 8.
9. NICE traps:1: "9 small", but one small diamond is drawn. Fix: hop it through its 9 spots, leaving faint copies.
10. NICE recap: "holds 3 squares" is not strictly true (it also holds smaller ones). Fix: "3 snug squares", as the voice says.
11. NICE tilted:2: "= 2" shows about 1 s before "two". Fix: show it on the word.
12. NICE boxtrick:5: "x box size" is up for about 1.5 s.

## Fixed
1. The sum shows from "diamonds", about 2.8 s.
2. The twin shows from "every box" and the sum 6 frames later, about 2 s.
3. Now "30 + (9 + 4 + 1) boxes = 44".
4. "2 + 1 = 3" chip from "three" to the end of the line.
5. Red corner dots jump 0, 1, 2, 3 steps with the voice.
Narration and voice unchanged. Stills (`--lines`, `--at 0.5`, single frames) checked again after the edits.
6. Done; "Every tilted one is missing" and its figure stay 2.3 s, "= 40" 2.1 s, "= 44" (now on "bigger") 2.3 s. This replaces the timings in 1 and 2.
7. Done; stays 2.3 s.
8. Done; stays 2.3 s.
9. Done; all 9 show, then the big one.
10. Done.
11. Done.
12. Left, as in seven-by-five: earlier would run ahead of the voice, and the next lines use the same rule.
Follow-up: scene code only, narration and voice unchanged; single frames of tilted, boxtrick, traps and recap checked after the edits.
