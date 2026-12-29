# 2026-12-24-one-to-eight-trios (amc_practice_amc8_counting_template:c1-672, level 4)
**Answer:** 20, choice C (index 2). **Variant** (four of 1 to 11): 70.

**Prompt (verbatim):** How many ways can you choose \(3\) of the numbers \(1\) to \(8\) so that no two chosen numbers are consecutive?
**Choices:** A 10, B 15, C 20, D 35, E 56

**Parent (TWIN):** 2026-11-18-three-numbers-gap-3 (siblings: three-from-ten-apart, three-spread-one-to-nine). Reuse its tiles, squeeze lines and trap cards.
**Differences:** 8 tiles, gap at least 2, shifts 0, 1, 2, the squeezed line runs 1 to 6. **Solution 1 is new:** a list sorted by the smallest number, no middle table.
Colours: picked green #0cc281, squeeze arrows and gap braces violet #7b61ff, neighbors / traps red #ef4343. Write products and fractions, no binomial signs
and no "!". Line numbers are 1-based (`at()` is 0-based). Numbers >= 48 px. No bank figure, nothing to scale.

## Not on screen before
- 20, or choice C lit: rest L6 (L5 ends "10 + 6 + 3 + 1 = ?"). 6 as the squeezed top: squeeze L5.
- Variant 70: variant-answer L6 (L5 "1680 / 24 = ?"). 15, 35, 56 only in the choices row and on their cards.

## Scenes
- intro L1: tiles 1 to 8, three rings "?", a red bar flashes between two neighbors. question L1 name line, prompt card + choices from L2; L3 mark "no two ... consecutive".
- asked: L1 1, 4, 6 tick, then 1, 4, 5 with a red bar on 4 and 5; L2 chips {6, 4, 1} and {1, 4, 6}, "same pick". try1: pause card, 5 s.
- list: L1 tile 1 green, heading "smallest = 1"; L2 tile 2 greyed, 3 to 8 framed; L3 row "1, 3, _" with 5, 6, 7, 8, "4 ways"; L4 row "1, 4, _" with 6, 7, 8,
  "3 ways", then "1, 5, _" with 7, 8 and "1, 6, _" with 8; L5 tile 7 as the middle, no tile left above it, cross; then 4 + 3 + 2 + 1 = 10.
- rest: L1 heading "smallest = 2", the row of four fades; L2 3 + 2 + 1 = 6; L3 "smallest = 3": 2 + 1 = 3, "smallest = 4": trio 4, 6, 8, "1"; L4 tiles 5, 7 and a
  ghost 9 off the end, cross; L5 10 + 6 + 3 + 1 = ?; L6 reveal 20, badge C (strong beat).
- squeeze (two stacked lines): L1 top 1, 4, 6; L2 arrows −0, −1, −2; L3 lands on 1, 3, 4; L4 brace "gap 2 → 1"; L5 tile 8 → 6, bottom line runs 1 to 6.
- back: L1 bottom 3, 4, 6, arrows +0, +1, +2, top 3, 5, 8; L2 "+1" on both gaps; L3 slots 6, 5, 4; L4 6 × 5 × 4 = 120; L5 the six orders; L6 120 / 6 = 20, tick; L7 tip card.
- traps (below): L1 E; L2 D; L3 three picks, two braces "−1", "−1", 8 → 6; L4 A, the list with only its first block lit; L5 B, 6 × 5 / 2.
- variant L1: tiles 1 to 11, four empty rings, "no two consecutive". try2: pause card, 5 s.
- variant-answer: L1 arrows −0 to −3; L2 11 − 3 = 8, tiles 1 to 8; L3 8 × 7 × 6 × 5 = 1680; L4 4 × 3 × 2 × 1 = 24; L5 1680 / 24 = ?; L6 reveal 70.
- recap: L1 arrows −0, −1, −2, ...; L2 the smaller line, "no gap rule"; L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy squeezing!" />`.

## Traps
- A 10: the list stopped after the trios that start with 1. B 15: squeezed to 6 numbers, then only 2 picked: 6 × 5 / 2.
- D 35: the big number drops by just 1: trios from 1 to 7. E 56: no rule at all, any 3 of 8 (bank note).

**Thumb:** chip "AMC 8 Practice", hook "No Touching!" (red), tiles 1 to 8 in two rows of four, 2 and 3 with a red cross between them. No 20, no list.

## As built (differences from the plan above)
- 8-tile line is centred (pitch 150, tile 120; `nl.tsx` PITCH/X1); the variant's 1 to 11 line uses pitch 130, tile 104. Level badge "AMC 8-style · Level 4".
- list: rows "1, m, _" with the candidate tiles stack under the line (rows for middles 3 to 6), 4 + 3 + 2 + 1 = 10 sits on the right; rest: heading tag changes per smallest (2, 3, 4, red 5 with a ghost 9 "off the end"), ways 3, 2, 1 under tiles 4, 5, 6, 10 + 6 + 3 + 1 = ? swaps to 20 on "twenty", badge "C · 20".
- squeeze/back: lower line is 1 to 6 (tiles 5, 6 appear when the big one is squeezed); the six orders of 3, 4, 6 are 346 … 643.
- traps: D shows the line 1 to 8 with the "−1, −1" braces and 8 → 6; A shows the four "smallest k" counts with only the first lit; B shows 6 × 5 / 2 over the line 1 to 6.
- variant answer uses the example 1, 3, 5, 7 squeezed to 1, 2, 3, 4. Thumb: "No Touching!", tiles 1 to 8, red cross between 2 and 3.

- After review: asked also shows the choices; both pause cards show the number tiles; trap A's "list stopped here" sits beside "smallest 1: 10"; the squeeze gap braces stay until "after the squeeze".
