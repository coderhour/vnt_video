# 2026-12-24-four-apart-from-twelve (amc_practice_amc8_counting_template:c1-686)
**Answer:** 126, choice B (index 1). **Variant** (six of 1 to 13): 28.

**Prompt (verbatim):** How many ways can you choose \(4\) of the numbers \(1\) to \(12\) so that no two chosen numbers are consecutive?
**Choices:** A 70, B 126, C 210, D 330, E 495

**Parent:** 2026-11-18-three-numbers-gap-3 (TWIN). Reuse its number line tiles, option glows, table, squeeze arrows (two stacked lines) and
trap cards. **Differences:** 12 tiles, 4 picks, gap at least 2 (not 3); Solution 1 fixes the SECOND number and counts pairs on the right;
shifts are 0, 1, 2, 3 (parent 0, 2, 4).

Colours: picked green #0cc281, squeeze arrows and gap braces violet #7b61ff, too close / traps red #ef4343. Write products and fractions,
no "!" or binomial signs. Line numbers start at 0 in each scene.

## Not on screen before
- 126, or choice B lit: table:6. The sum's right side stays "?" on table:5.
- "9" as the squeezed top: squeeze:4. Variant 28: variant-answer:4; 8 and 56 not before variant-answer:1 / :3.
- No counter that ticks through 70, 126, 210, 330 or 495.

## Scenes
- intro:0 tiles 1 to 12, four empty pick rings hover above; a pair of touching tiles flashes red. No picks, no counts.
- question:0 full prompt card + choices row at once, mark "4 of the numbers 1 to 12"; :1 mark "no two ... consecutive", choices pulse; :2 name line.
- asked:0 picks 1, 3, 6, 10 with a tick, then 1, 2, 6, 10 with a red bar between 1 and 2; :1 chips {10, 6, 3, 1} and {1, 3, 6, 10}, "same pick".
- try1:0 pause card, 5 s, prompt + choices visible.
- second (parent `middle` layout):0 slots "first, second, third, fourth"; :1 tile 3 picked as second, 2 greyed, 1 green, "1 choice"; :2 tile 4
  greyed, 5 to 12 glow; :3 third = 5, tile 6 greyed, 7 to 12 green, "6"; :4 stair of rows, third 5, 6, 7, 8, 9, 10 with 6, 5, 4, 3, 2, 1 dots (one dot per
  fourth number); :5 6 + 5 + 4 + 3 + 2 + 1 = 21; :6 table row "3 | 1 × 21".
- table (columns: second | first choices | pairs after it):0 second = 4, tiles 1, 2 green, "2 choices"; :1 the stair loses its 6-dot row,
  21 − 6 = 15, row "4 | 2 × 15"; :2 arrows "+1" on the first column, stair rows peel off 5, 4, 3, 2; :3 rows 5: 3 × 10, 6: 4 × 6, 7: 5 × 3, 8: 6 × 1;
  :4 second = 8 on the number line, 10 and 12 picked; :5 results 21, 30, 30, 24, 15, 6, sum "= ?"; :6 reveal 126, badge B (strong beat).
- squeeze (parent):0 top line 1 to 12 with 1, 3, 6, 10; :1 arrows −0, −1, −2, −3; :2 picks land on 1, 2, 4, 7 on the bottom line; :3 brace
  "gap 2 → 1"; :4 tile 12 → 9, bottom line runs 1 to 9.
- back (parent):0 bottom 1, 2, 3, 9, arrows +0, +1, +2, +3, top 1, 3, 5, 12; :1 card "any 4 different numbers, 1 to 9"; :2 9 × 8 × 7 × 6 = 3024;
  :3 4 × 3 × 2 × 1 = 24; :4 3024 / 24 = 126, tick; :5 tip card.
- traps: one card each, all on the squeeze picture, top 12 dropping to a wrong place:0 A −4 → 8, "70"; :1 C −2 → 10, "210"; :2 D −1 → 11, "330";
  :3 four picks, three braces between them numbered 1, 2, 3, "−3 → 9" in green; :4 E no drop, 12, neighbors 1, 2 picked, "495".
- variant:0 tiles 1 to 13, six empty rings; :1 "no two consecutive". No example pick, no choices. try2:0 pause card, 5 s.
- variant-answer:0 six picks, five braces, "−5"; :1 13 − 5 = 8, tiles 1 to 8; :2 six green tiles, two grey "left out"; :3 8 × 7 = 56, "÷ 2",
  "= ?"; :4 reveal 28.
- recap:0 arrows −0, −1, −2, ...; :1 the smaller line, "no gap rule"; :2 SignOff "Go squeeze some gaps!".

Built in Composition.tsx (parts.tsx, nl.tsx): trap cards A/C/D show the wrong drop from 12, D card 3 gaps, E card neighbors allowed.

## Traps
- A 70: takes 4 off the top, plain picks from 1 to 8.
- C 210: takes only 2 off the top, picks from 1 to 10 (bank note).
- D 330: takes only 1 off the top, picks from 1 to 11.
- E 495: no gap rule at all, any 4 of 12 (bank note).

**Thumb:** chip "AMC 8 Practice", hook "No Touching Allowed!" (last word red), tiles 1 to 12 with 1, 3, 8, 10 green (none touch in the grid). No 9, no 126.
