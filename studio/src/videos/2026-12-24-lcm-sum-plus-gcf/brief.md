# 2026-12-24-lcm-sum-plus-gcf (amc_practice_amc8_number_theory_template:c1-426)
**Answer:** 486, choice C (index 2); the numbers are 18 and 27 (greatest common factor 9).
**Variant** (sum 56, least common multiple = sum + 3 × greatest common factor): 640 (16 and 40).
**Parent:** 2026-11-19-lcm-gcf-squared (NEAR: same block bars, another clue; the dot grid is new)

**Prompt (verbatim):** Two positive integers have least common multiple equal to their sum plus their greatest common factor. Their sum is \(45\). What is their product?
**Choices:** A \(360\), B \(450\), C \(486\), D \(500\), E \(506\)

Colours: g green #0cc281, x and y violet #7b61ff. Write "least common multiple" and "greatest common factor" in full on screen.
Off-scale rule: N/A (no measured figure), but the grid before sol1-grid:4 must be generic: faded edges with "…", never a countable 2 by 3.

## Scenes (scene:line, lines from 0)
- intro:0 parent Intro: `? + ? = 45`, clue card "least common multiple = sum + greatest common factor". No list of pairs.
- question: parent Question; :0 name line; :1 sum 45; :2 clue, then "product?"; :3 the five choices.
- asked (parent layout): :0 tiles 10 and 35, tags "greatest common factor 5", "least common multiple 70"; :1 45 + 5 = 50, 70 ≠ 50, ✗.
- try1:0 parent pause, countdown 5.
- sol1-blocks (parent Blocks, generic bars): :0–:2 unchanged; :3 g×x×y = g×x + g×y + g; :4 strike one g in each of the four pieces,
  boxed: x × y = x + y + 1.
- sol1-grid (NEW, dots r ≈ 24 on the left, rows of text on the right):
  :0 generic grid, side labels "x rows" and "y in each row", row "x × y = x + y + 1 dots".
  :1 top row and left column turn red and lift away, corner dot ringed; "x + y − 1 dots".
  :2 (x + y + 1) − (x + y − 1) = 2, "2 dots left". :3 the two green dots in one row, "1 by 2".
  :4 row and column come back: the real 2 by 3 grid; "x and y: 2 and 3", chip "share no factor bigger than 1 ✓".
- sol1-answer (parent Answer): :0 bars of 2 and 3 green blocks, 5 × g = 45, g = 9; :1 blocks read 9; 18 and 27;
  :2 least common multiple 54, 45 + 9 = 54 ✓; :3 18 × 27 = ; :4 REVEAL 486, badge C, chime.
- sol2 (NEW table): :0 (g × x) × (g × y); :1 regrouped as g × (g × x × y), second bracket tagged "least common multiple";
  :2 product = g × (45 + g); :3 g divides 45; :4 chips 1, 3, 5, 9, 15, and 45 crossed (45 + 45 = 90);
  :5 1 × 46 = 46 ✗, 3 × 48 = 144 ✗; :6 5 × 50 = 250 ✗, 15 × 60 = 900 ✗; :7 9 × 54 = 486 ✓ with the C chip; :8 "good with choices and few values to try".
- traps (parent TrapHead cards): :0 chips B, D, E; :1 row "clue: 45 + greatest common factor"; :2 B; :3 D; :4 E (22 × 23 = 506 = least common multiple; 45 + 1 = 46);
  :5 A, arrow "sum 45: closer numbers → bigger product"; :6 number line 350 (10 × 35), 360 marked empty, 374 (11 × 34).
- variant: parent Variant card; :0 sum 56; :1 clue "sum + (3 × greatest common factor)", product?. try2:0 pause.
- variant-answer: :0 x × y = x + y + 3, generic grid minus a row and a column (x + y − 1 dots), "4 dots left"; :1 2 by 2 → full grid 3 by 3, "share a factor of 3" ✗;
  :2 1 by 4 → full grid 2 by 5 ✓; :3 7 × 8 = 56, g = 8; :4 bars of 2 and 5 blocks reading 8: 16 and 40, then 16 × 40 = ; :5 REVEAL 640, chime.
- recap: :0 bars, then the 2 by 3 grid; :1 sign-off "Keep exploring!".

## Traps
- A 360: no whole-number pair with sum 45 has this product (350, then 374).
- B 450: 15 × 30; least common multiple 30, the clue wants 45 + 15 = 60.
- D 500: 20 × 25; least common multiple 100, the clue wants 45 + 5 = 50.
- E 506: 22 × 23; greatest common factor 1, least common multiple 506, the clue wants 46.

## Not on screen early
- The dot grid before sol1-grid:0; 2 and 3 as x and y before sol1-grid:4; 9, 18, 27 before sol1-answer; 486 (outside the choices) and C before sol1-answer:4.
- 8, 16, 40 before variant-answer:3; 640 before variant-answer:5.

## Thumb
Hook "Crack the Pair"; chip "AMC 8 Practice"; two "?" tiles, `? + ? = 45`, and "LCM = sum + GCF". No dots, no product.
