# 2026-12-24-two-rows-four-dots-lines (amc_practice_amc8_counting_template:c1-559)
**Answer:** 18, choice B (index 1). **Variant:** 3 points above 5 points: 17
**Parent:** none (NEAR). The nearest dot-grid video, 2026-12-14-garden-stake-triangles, counts triangles; only its dot style is useful.

**Prompt (verbatim):** The figure shows 8 points in two rows of 4, equally spaced. How many different lines pass through at least two of these points?
**Choices:** A \(16\), B \(18\), C \(20\), D \(26\), E \(28\)

Lines are counted from 0 (scene:line). Digits at least 48 px; captions carry fractions as a/b, on screen use \dfrac.
Colours: main shapes purple #7b61ff, key highlight amber, correct green #21c45d, traps red #ef4343.
Dots, equally spaced both ways, as in the bank figure; no labelled lengths, so no off-scale concern. Dots radius 14 at x = 260 + 200i, y = 300 (top) and 500 (bottom).
Lines run past the dots at both ends. Draw crossing lines one top dot at a time, then fade that fan to 20 percent so the mesh stays readable.

## Scenes
- intro:0 the 8 dots from frame 0; a ruler swings across two dots and stops, "?" tag. No line counter.
- question: :1 dots pulse row by row; :2 prompt card; :3 choice chips.
- asked: :0 a ruler on two dots of different rows, one line drawn; :1 in the top row, dots 1 and 2, then dots 3 and 4, both give the same line; tag "same line, count once".
- try1: pause card, 5 s, dots without lines.
- sol1-rows: :0 two cards "same row", "different rows"; :1 several pairs in the top row flash, the same line stays; :2 bottom row line, counter 2.
- sol1-cross: :0 one top dot and one bottom dot light up; :1 fans of 4 lines from each top dot, 4 × 4 = 16; :2 one crossing line, a dot rides along it and meets each row once;
  :3 its two dots ringed, "16 different lines"; :4 2 + 16, no result; :5 REVEAL 18, chip B green, chime at line end.
- sol2: :0 header "all pairs − repeats"; :1 8 × 7 = 56; :2 56 ÷ 2 = 28; :3 a crossing pair keeps its own line, then arcs in one row, 3 + 2 + 1 = 6; :4 six arcs fall onto one line, "keep 1, 5 repeats";
  :5 5 + 5 = 10, 28 − 10 = 18; :6 "when to use" pill.
- traps, in the order spoken: :0 A, the row lines flash "forgot these"; :1 E, six arcs on one row line; :2 and :3 D, 28 − 2 against five repeats in each row; :4 and :5 C, the four upright lines, already lit inside the 16.
- variant: 3 dots above 5 dots, same spacing, the 3 centred over the 5. try2: pause 5 s.
- variant-answer: :0 two row lines, 2; :1 fans 3 × 5 = 15; :2 2 + 15, no result; :3 REVEAL 17, chime; :4 28 pairs; :5 arcs on top, 2 + 1 = 3 pairs, 2 repeats; :6 arcs below, 4 + 3 + 2 + 1 = 10 pairs, 9 repeats; :7 2 + 9 = 11, 28 − 11 = 17, tick.
- recap: :0 one row with its line, "1 line"; :1 "top choices × bottom choices"; :2 SignOff text "See you next time!".

## Traps
- A 16: only the crossing lines, not the two rows (bank note).
- C 20: the 4 upright lines added on top of the 16 that already include them.
- D 26: one pair taken away for each row instead of five.
- E 28: every pair counted as its own line (bank note).

## Not on screen early
- Any crossing fan, 2 or 16 as a count before sol1-rows:2 / sol1-cross:1; 18 outside the choice row before sol1-cross:5.
- 15 before variant-answer:1; 17 before variant-answer:3.

## Thumb
Hook "Grab a Ruler!"; chip "AMC 8 Practice"; the 8 dots with one slanted purple line through two of them and a ruler edge, tagged "?". No row line, no fan, no numbers.
