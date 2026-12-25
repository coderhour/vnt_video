# 2026-12-24-lcm-ten-times-gcf (amc_practice_amc8_number_theory_template:c1-424)
**Answer:** 810, choice B (index 1); the numbers are 9 and 90 (greatest common factor 9).
**Variant** (sum 40, least common multiple = 6 × greatest common factor): 384 (16 and 24).
**Parent:** 2026-11-19-lcm-gcf-squared (TWIN: same setup and block bars, clue "10 times" instead of "squared")

**Prompt (verbatim):** The least common multiple of two positive integers is \(10\) times their greatest common factor, and their sum is \(99\). What is their product?
**Choices:** A \(490\), B \(810\), C \(891\), D \(900\), E \(990\)

Colours: g green #0cc281, x and y violet #7b61ff. Write "least common multiple" and "greatest common factor" in full on screen.
Off-scale rule: N/A (no measured figure). Bars before sol1-answer:1 stay generic ("?" blocks with "…"), never 1 and 10 blocks.

## Scenes (scene:line, lines from 0)
- intro:0 parent Intro: 99 splits into two "?" tiles, `? + ? = 99`; chip "product = ?". No pairs listed.
- question: parent Question; :0 name line; :1 sum 99; :2 clue "10 × greatest common factor", then "product?"; :3 the five choices.
- asked (parent layout): :0 tiles 33 and 66, 33 + 66 = 99, tag "greatest common factor 33"; :1 "least common multiple 66 = 2 × 33" ✗, "need 10 ×".
- try1:0 parent pause, countdown 5.
- sol1-blocks (parent Blocks): :0–:2 unchanged; :3 g × x × y = 10 × g, strike one g each side, boxed x × y = 10;
  :4 parent line 4 row g × x + g × y = g × (x + y), bars join; :5 boxed g × (x + y) = 99, "x + y divides 99".
- sol1-list (parent List table, two rows only): :0 rows 1 × 10 and 2 × 5; :1 chip on both "share no factor bigger than 1 ✓";
  :2 row 2, 5: 2 + 5 = 7, 7 × 14 = 98, ✗ missed; :3 row 1, 10: 1 + 10 = 11, 11 × 9 = 99 ✓.
- sol1-answer (parent Answer): :0 x = 1, y = 10, g = 9; :1 bars of 1 and 10 green blocks reading 9 (narrow blocks, 10 must fit in x ≤ 1860),
  9 × 1 = 9, 9 × 10 = 90; :2 9 + 90 = 99 ✓, least common multiple 90 = 10 × 9 ✓; :3 9 × 90 = ; :4 REVEAL 810, badge B, chime.
- sol2 (parent Sol2, five choice cards): :0 (g × x) × (g × y); :1 = 10 × g × g, "÷ 10 leaves a perfect square";
  :2 A 49 = 7 × 7, g = 7; :3 99 is not a multiple of 7 ✗; :4 B 81 = 9 × 9, g = 9, 9 × 1 + 9 × 10 = 99 ✓; :5 C 891 "not ÷ 10" ✗;
  :6 D 90 ✗, E 99 ✗ "not perfect squares"; :7 parent's closing chip.
- traps (parent TrapHead cards): :0 A, x = 2, y = 5, g = 7; :1 14 × 35 = 490, least common multiple 10 × 7 ✓, 14 + 35 = 49 ≠ 99 ✗;
  :2 C 9 × 99 = 891, 99 tagged "the sum", then "should be 90"; :3 D 90 × 10 = 900, 10 tagged "that's y"; :4 E 99 × 10 = 990;
  :5 clue card, arrow from "10 ×" to "greatest common factor", the arrow to "sum" crossed.
- variant: parent Variant card; :0 sum 40; :1 clue 6 ×, product?. try2:0 pause.
- variant-answer (parent VAnswer table): :0 x × y = 6, rows 1 × 6 and 2 × 3; :1 1 + 6 = 7, 40 not a multiple of 7 ✗; :2 2 + 3 = 5, 5 × 8 = 40 ✓, g = 8;
  :3 bars of 2 and 3 blocks reading 8: 16 and 24; :4 48 = 6 × 8 ✓; :5 16 × 24 = ; :6 REVEAL 384, chime.
- recap: parent, but line 1 row is g × x × y → "match it to the clue" (not g × g); sign-off as in the parent.

## Traps
- A 490: 14 × 35 fits the "10 times" clue, but the sum is 49.
- C 891: 9 × 99, the greatest common factor times the sum.
- D 900: 90 × 10, uses y = 10 as if it were the other number (it is 9).
- E 990: 99 × 10, puts the 10 on the sum.

## Not on screen early
- x × y = 10 before sol1-blocks:3; the pair 1, 10 marked right before sol1-list:3; 9 and 90 before sol1-answer; 810 (outside the choices) and B before sol1-answer:4.
- 8, 16, 24 before variant-answer:2; 384 before variant-answer:6.

## Thumb
Hook "The Secret Pair"; chip "AMC 8 Practice"; `? + ? = 99` tiles and "LCM = 10 × GCF". No product, no pair.
