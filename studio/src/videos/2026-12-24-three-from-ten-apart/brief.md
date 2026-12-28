# 2026-12-24-three-from-ten-apart (amc_practice_amc8_mixed_template:c1-485)
**Answer:** 56, choice B (index 1). **Variant** (five of 1 to 11): 21.

**Prompt (verbatim):** How many ways can you choose \(3\) different numbers from \(1\) to \(10\) so that no two of the chosen numbers are consecutive, like \(4\) and \(5\)? The order does not matter.
**Choices:** A 48, B 56, C 64, D 84, E 120

**Parent:** 2026-11-18-three-numbers-gap-3 (TWIN). Reuse its number line tiles, option glows, middle table, squeeze lines, trap cards.
**Differences:** 10 tiles (not 15); gap at least 2 (not 3), so only the next-door tile is greyed; shifts 0, 1, 2 (not 0, 2, 4); the squeezed line runs 1 to 8.
Colours: picked green #0cc281, squeeze arrows and gap braces violet #7b61ff, neighbors / traps red #ef4343. Write products and fractions,
no "!" or binomial signs. Line numbers start at 0 in each scene.

## Not on screen before
- 56, or choice B lit: table:5. On table:4 the total stays "28 + 28 = ?".
- "8" as the squeezed top: squeeze:4. Variant 21: variant-answer:4; 7 not before variant-answer:1, 42 not before :3.
- 120, 64, 48, 84 only in the choices row and on their own trap cards. No counter that ticks through a choice value.

## Scenes
- intro:0 tiles 1 to 10; 4 and 5 light up together, a red bar joins them; three empty pick rings with "?" above. No counts.
- question:0 full prompt card + choices row at once, name line; :1 mark "3 different numbers from 1 to 10"; :2 mark "consecutive", choices pulse.
- asked (parent):0 chips {1, 5, 9} and {9, 5, 1}, "same pick"; :1 1, 4, 7 with a tick, then 1, 2, 6 with a red bar between 1 and 2.
- try1:0 pause card, 5 s, prompt + choices visible.
- middle (parent):0 slots small / middle / big; :1 tile 5 = middle, 4 greyed; :2 tiles 1, 2, 3 green, "3 choices"; :3 tile 6 greyed, 7 to 10 green,
  "4 choices"; :4 the 12 trios as a grid (row = small, column = big), 3 × 4 = 12.
- table (parent; middle | small | big | trios, rows 3 to 8; the tiles show the row being read):0 middle steps to 3 (1 below), then to 8 (10 above); :1 row "3 | 1 × 6", tiles 5 to 10 glow;
  :2 tags small +1 / big −1; :3 rows 1 × 6, 2 × 5, 3 × 4, 4 × 3, 5 × 2, 6 × 1; :4 results 6, 10, 12, 12, 10, 6, two brackets "28", "28 + 28 = ?";
  :5 reveal 56, badge B (strong beat).
- squeeze (parent, two stacked lines):0 top line 1 to 10 with 1, 3, 6; :1 arrows −0, −1, −2; :2 picks land on 1, 2, 4; :3 brace "gap 2 → 1";
  :4 tile 10 → 8, bottom line runs 1 to 8; :5 label "any 3 different numbers, 1 to 8".
- back (parent):0 bottom 2, 3, 8, arrows +0, +1, +2, top 2, 4, 10; :1 braces "gap 1 → 2" and "gap 5 → 6"; :2 slots 8, 7, 6; :3 8 × 7 × 6 = 336;
  :4 the six orders of one trio, 3 × 2 × 1 = 6; :5 336 / 6 = 56, tick, above the six orders and 3 × 2 × 1 = 6 (they stay up); :6 tip card.
- traps:0 card E, 10 × 9 × 8 / 6 = 120; :1 card C, a bar of 120 split into 64 "has neighbors" (red) and 56 "no neighbors" (green), 120 − 64 = 56;
  :2 card A "48"; :3 nine red bars on the tiles, 9 × 8 = 72 (stays up into :4); :4 120 − 72 = 48, tiles 1, 2, 3 picked; :5 bars 1–2 and 2–3 both flash "−1", then the
  eight runs 123, 234, 345, 456, 567, 678, 789, 8-9-10 as chips, 48 + 8 = 56; :6 card D, 10 → 9, 9 × 8 × 7 / 6 = 84; :7 three picks, two braces "−1", "−1", 10 → 8.
- variant:0 tiles 1 to 11, five empty rings; :1 "no two consecutive". No example pick, no choices. try2:0 pause card, 5 s.
- variant-answer:0 arrows −0 to −4; :1 11 − 4 = 7, tiles 1 to 7; :2 five green tiles, two red "left out"; :3 7 × 6 = 42, "÷ 2", "= ?"; :4 reveal 21.
- recap:0 arrows −0, −1, −2, ...; :1 the smaller line, "no gap rule"; :2 SignOff "Go close some gaps!".

## Traps
- A 48: 120 − 9 × 8, but the 8 runs like 1, 2, 3 are taken away twice.
- C 64: the number of trios that break the rule (120 − 56).
- D 84: the big number drops by 1 instead of 2, plain trios from 1 to 9.
- E 120: no rule at all, any 3 of 10 (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Which Trios Survive?" (last word red), tiles 1 to 10 with 4 and 5 joined by a red bar and three "?" rings. No 56, no 1-to-8 line.
