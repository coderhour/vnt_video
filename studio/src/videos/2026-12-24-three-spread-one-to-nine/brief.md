# 2026-12-24-three-spread-one-to-nine (amc_practice_amc8_counting_template:c1-295, level 4)
**Answer:** 35, choice C (index 2). **Variant** (four of 1 to 9): 15.

**Prompt (verbatim):** Three different whole numbers are chosen from \(1\) to \(9\) so that no two of them are consecutive. In how many ways can they be chosen?
**Choices:** A 20, B 28, C 35, D 56, E 84

**Parent (TWIN):** 2026-11-18-three-numbers-gap-3; closest sibling 2026-12-24-three-from-ten-apart (1 to 10; same scenes, no recorded voice yet).
Reuse the number line tiles, middle table, squeeze lines and trap cards. The row's listed "nearest" video (dodge-three-in-a-row) is another problem.
**Differences:** 9 tiles; gap at least 2, so only the next-door tile is greyed; shifts 0, 1, 2; the squeezed line runs 1 to 7.
Colours: picked green #0cc281, squeeze arrows and gap braces violet #7b61ff, neighbors / traps red #ef4343. Write products and fractions, no binomial signs
and no "!". Line numbers are 1-based (`at()` is 0-based). Numbers >= 48 px. No bank figure, nothing to scale.

## Not on screen before
- 35, or choice C lit: table L6 (L5 ends "5 + 8 + 9 + 8 + 5 = ?"). 7 as the squeezed top: squeeze L5.
- Variant 15: variant-answer L4; 6 not before L1. Trap numbers 20, 28, 56, 84 only in the choices row and on their cards.

## Scenes
- intro L1: tiles 1 to 9, three empty rings with "?"; 6 and 7 light up, a red bar joins them. question L1 name line, prompt card + choices from L2;
  L3 mark "no two of them are consecutive".
- asked: L1 chips {1, 5, 9} and {9, 5, 1}, "same pick"; L2 1, 4, 7 tick, then 1, 2, 6 with a red bar on 1 and 2. try1: pause card, 5 s.
- middle: L1 slots small / middle / big; L2 tile 4 = middle, 3 greyed, 1 and 2 green, "2 choices"; L3 5 greyed, 6 to 9 green, "4 choices"; L4 lines from each
  small to each big tile, 2 × 4 = 8.
- table (middle | small | big | trios, rows 3 to 7): L1 middle steps to 3, then to 7; L2 row "3 | 1 × 5"; L3 arrows +1 / −1; L4 rows 2 × 4, 3 × 3, 4 × 2,
  5 × 1; L5 results 5, 8, 9, 8, 5, sum "= ?"; L6 reveal 35, badge C (strong beat).
- squeeze (two stacked lines): L1 top line 1 to 9 with 2, 4, 9; L2 arrows −0, −1, −2; L3 picks land on 2, 3, 7; L4 brace "gap 2 → 1"; L5 tile 9 → 7,
  bottom line runs 1 to 7, "any 3 different numbers".
- back: L1 bottom 1, 2, 5, arrows +0, +1, +2, top 1, 3, 7; L2 "+1" on both gap braces; L3 slots 7, 6, 5; L4 7 × 6 × 5 = 210; L5 the six orders of one trio;
  L6 210 / 6 = 35, tick; L7 tip card.
- traps (below): L1 E; L2 D; L3 A; L4 three picks with two braces "−1", "−1", 9 → 7; L5 B "28"; L6 eight red bars, 8 × 7 = 56; L7 84 − 56 = 28, tiles 1, 2, 3 picked;
  L8 bars 1–2 and 2–3 both flash "−1", the seven runs 123 ... 789 as chips, 28 + 7 = 35.
- variant L1: tiles 1 to 9, four empty rings, no choices. try2: pause card, 5 s.
- variant-answer: L1 arrows −0 to −3, tile 9 → 6; L2 tiles 1 to 6; L3 four green, two grey "left out", 6 × 5 / 2 = ?; L4 reveal 15.
- recap: L1 arrows −0, −1, −2, ...; L2 the smaller line, "no gap rule"; L3 `<SignOff start={at(scene, 2, 0.1)} text="Give them elbow room!" />`.

## Traps
- A 20: the big number drops by 3 (one per number, not per gap): trios from 1 to 6.
- B 28: 84 − 8 × 7, but the 7 runs like 1, 2, 3 are taken away twice.
- D 56: the big number drops by just 1: trios from 1 to 8 (bank note). E 84: no rule at all (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Keep Them Apart" (last word red), tiles 1 to 9, a "?" ring pushing 6 and 7 apart. No 35, no 1-to-7 line. (The sibling three-from-ten-apart uses 4 and 5 with a red bar.)
