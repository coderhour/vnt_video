# 2026-12-24-sum-84-gcf-12 (amc_practice_amc8_number_theory_template:c1-406)
**Answer:** 144, choice C (index 2); the numbers are 36 and 48
**Variant:** 126 (18 and 42; sum 60, greatest common factor 6)
**Parent:** 2026-11-19-lcm-gcf-squared (NEAR: only its block bars for g × x and g × y are reused).

**Prompt (verbatim):** Two positive integers have sum \(84\) and greatest common factor \(12\). What is the largest possible least common multiple of the two numbers?
**Choices:** A \(72\), B \(120\), C \(144\), D \(147\), E \(504\)

References are scene:line, lines counted from 0. Numbers on screen at 48 px or more; fractions with `\dfrac`.
12 (the common factor) green #0cc281, x and y violet #7b61ff. Write "greatest common factor" and "least common multiple" in full on screen.
No measured figure before the pause. Bars before sol1-list:0 stay generic ("12" blocks ending in "…"), never with a countable number of blocks.

## Scenes
- intro:0 two "?" tiles, and an empty tag "least common multiple: how big?".
- question: :0 card appears, choices dimmed; :1 ? + ? = 84; :2 chip "greatest common factor 12", then highlight "largest possible least common multiple"; :3-:4 choices light up.
- asked: :0, :1 two definition rows; :2 goal chip "largest least common multiple". try1:0 pause, countdown 5.
- sol1-blocks (parent Blocks): :0 bars 12 × x and 12 × y; :1 12 × (x + y) = 84, then x + y = 84 ÷ 12 = 7; :2 tag "x and y: no shared factor bigger than 1"; :3 12 × x × y.
- sol1-list (table x, y | numbers | least common multiple): :0 rows 1 + 6, 2 + 5, 3 + 4; :1 "7 is prime", three ticks; :2 12 and 72, 12 × 1 × 6 = 72; :3 24 and 60, 12 × 2 × 5 = 120;
  :4 36 and 48, 12 × 3 × 4 = with empty slot; :5 REVEAL 144, C chip, chime; :6 the row glows as the largest.
- sol2: :0 12 × (x × y) with the bracket glowing; :1 a grid of x rows of y squares, "x + y = 7"; :2 grids 1 by 6 (6), 2 by 5 (10), 3 by 4 (12), same square size;
  :3 arrow "closer sides → bigger"; :4 3 and 4 ticked, 12 × 12 = 144; :5 pill "long list? start with the closest pair".
- traps: :0 A and B: rows 72 and 120 of the table; :1 D: 7 cut into 3\dfrac12 + 3\dfrac12; :2 12 × 3\dfrac12 × 3\dfrac12 = 147, the numbers 42 and 42; :3 greatest common factor of 42 and 42 = 42 ≠ 12;
  :4 E: 84 ÷ 2 = 42, 12 × 42 = 504; :5 x × y: 6, 10, 12, never 42.
- variant: :0 sum 60, greatest common factor 6; :1 the question. try2:0 pause, countdown 5.
- variant-answer: :0 60 ÷ 6 = 10, x + y = 10; :1 5 + 5 ✗ (share 5), 4 + 6 ✗ (share 2); :2 3 + 7 ✓, 18 and 42; :3 2 + 8 and 1 + 9 greyed, products 16 and 9 below 21; :4 6 × 3 × 7 =; :5 REVEAL 126, chime.
- recap: :0 bars 12x and 12y; :1 "close together, no shared factor bigger than 1"; :2 SignOff "See you next time!".

## Traps
- A 72 and B 120: real least common multiples of the other two pairs, not the largest.
- D 147: 7 split into equal halves, which means 42 and 42 (common factor 42).
- E 504: 12 × 42, using half the sum in place of x × y.

## Not on screen early
- 7, x, y before sol1-blocks; any pair before sol1-list; 36 and 48 before sol1-list:4; 144 (outside the choices) before sol1-list:5; 18, 42 as a pair before variant-answer:2; 126 before variant-answer:5.

## Thumb
Hook "Which Pair Wins?"; chip "AMC 8 Practice"; two "?" tiles and "? + ? = 84". No pair, no grids, no 72 or 144.
