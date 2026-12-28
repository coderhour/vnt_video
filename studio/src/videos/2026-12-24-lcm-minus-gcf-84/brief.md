# 2026-12-24-lcm-minus-gcf-84 (amc_practice_amc8_number_theory_template:c1-431)
**Answer:** 540, choice B (index 1); the numbers are 18 and 30 (greatest common factor 6).
**Variant** (sum 35, least common multiple − greatest common factor = 45): 250 (10 and 25).
**Parent:** 2026-11-19-lcm-gcf-squared (TWIN: same setup and block bars, clue "minus" instead of "squared"). Solution 2 as in 2026-12-24-lcm-sum-plus-gcf.

**Prompt (verbatim):** Two positive integers have sum \(48\), and their least common multiple minus their greatest common factor is \(84\). What is their product?
**Choices:** A \(420\), B \(540\), C \(560\), D \(576\), E \(588\)

Colours: g green #0cc281, x and y violet #7b61ff. Write "least common multiple" and "greatest common factor" in full on screen.
Off-scale rule: N/A (no measured figure). Bars before sol1-answer:0 stay generic ("?" blocks with "…"), never 3 and 5 blocks.

## Scenes (scene:line, lines from 0)
- intro:0 parent Intro without the pair strip: two "?" tiles, clue chips `? + ? = 48` and "least common multiple − greatest common factor = 84".
- question (parent Question): :0 name line, card appears; :1 sum 48; :2 second clue, then "product?"; :3 the five choices.
- asked (parent layout): :0 tiles 16 and 32, 16 + 32 = 48; :1 tags "greatest common factor 16", "least common multiple 32", 32 − 16 = 16, ✗ "not 84".
- try1:0 parent pause, countdown 5.
- sol1-blocks (parent Blocks): :0–:3 unchanged; :4 row g × (x + y) = 48, chip "g divides 48"; then row g × x × y − g = g × (x × y − 1) = 84, chip "g divides 84".
- sol1-list (table g | x + y | x × y | ✓/✗ on the left; a panel on the right lists the pairs with that sum, with "want N" where the needed product belongs): :0 chips 1, 2, 3, 4, 6, 12; :1 headers x + y = 48 ÷ g and x × y − 1 = 84 ÷ g;
  :2 row 12: 4, 7 + 1 = 8, "most: 2 × 2 = 4" ✗; :3 row 6: 8, 14 + 1 = 15, 3 + 5 = 8 and 3 × 5 = 15 ✓.
- sol1-others (same table and panel go on): :0 the 3 × 5 panel stays until "fixed", then panel 1 × 7, 2 × 6, 3 × 5, 4 × 4, text "same sum: closer numbers → bigger product"; :1 row 4: 12, 22, 2 × 10 = 20, 3 × 9 = 27 ✗;
  :2 row 3: 16, 29, 1 × 15 = 15, 2 × 14 = 28, 3 × 13 = 39 ✗; :3 row 2: 24, 43, 1 × 23 = 23, 2 × 22 = 44 ✗; :4 row 1: 48, 85, 1 × 47 = 47, 2 × 46 = 92 ✗.
- sol1-answer (parent Answer): :0 row g = 6 glows, bars of 3 and 5 green blocks reading 6: 6 × 3 = 18, 6 × 5 = 30; :1 18 + 30 = 48 ✓, least common multiple 90, 90 − 6 = 84 ✓;
  :2 18 × 30 = ; :3 REVEAL 540, badge B, chime.
- sol2 (table of six rows): :0 (g × x) × (g × y); :1 regrouped g × (g × x × y), second bracket tagged "least common multiple"; :2 least common multiple = 84 + g, product = g × (84 + g);
  :3 row 4: 4 × 88 = 352 ✗ "below every choice", then rows 1 to 3 (1 × 85 = 85, 2 × 86 = 172, 3 × 87 = 261) fade in ✗; :4 row 12: 12 × 96 = 1152 ✗ "above every choice"; :5 row 6: 6 × 90 = 540 ✓ with the B chip; no closing pill.
- traps (parent TrapHead cards): :0 A, number line 407 (11 × 37), 420 marked empty, 432 (12 × 36); :1 C 20 × 28 = 560, 20 + 28 = 48 ✓, chip "second clue: skipped";
  :2 140 − 4 = 136 ≠ 84 ✗; :3 D 24 × 24 = 576, both 24, then 24 − 24 = 0, chip "not 84" (the voice says "zero, not eighty-four"); :4 E 588 beyond the end of the number line, end marked 24 × 24 = 576 "the most".
- variant (parent card): :0 sum 35; :1 difference 45, product?. try2:0 pause.
- variant-answer (sol1 table): :0 chips 1, 5; :1 row 5: 7, 9 + 1 = 10, 2 and 5 ✓; :2 row 1: 35, 46, 1 × 34 = 34, 2 × 33 = 66 ✗;
  :3 bars of 2 and 5 blocks reading 5: 10 and 25, then 10 × 25 = ; :4 REVEAL 250, chime.
- recap: :0 parent; :1 chip g with arrows into both clue chips; :2 parent sign-off.

## Traps
- A 420: no pair with sum 48 has this product (407, then 432).
- C 560: 20 × 28, fits the sum only; the second clue gives 140 − 4 = 136.
- D 576: 24 × 24, the second clue gives 0.
- E 588: more than 576, the most a sum of 48 allows.

## Not on screen early
- The list 1, 2, 3, 4, 6, 12 before sol1-list:0; 3 and 5 as x and y before sol1-list:3; 18 and 30 before sol1-answer:0; 540 (outside the choices) and B before sol1-answer:3.
- 2 and 5 as x and y before variant-answer:1; 10 and 25 before variant-answer:3; 250 before variant-answer:4.

## Thumb
Hook "Find the Secret Pair"; chip "AMC 8 Practice"; two "?" tiles, `? + ? = 48` and "LCM − GCF = 84". No product, no pair, none of the traps' pairs.
