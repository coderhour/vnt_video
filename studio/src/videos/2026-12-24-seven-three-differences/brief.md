# 2026-12-24-seven-three-differences (amc_practice_amc8_mock_test_template:c3-158)
**Answer:** 50, choice C (index 2). **Variant** (starts 5, 2; first 40 numbers): 37.
**Parent:** none (NEAR; 2026-11-29-list-adds-its-place is only the same topic, its number tiles can be borrowed).

**Prompt (verbatim):** A list starts with \(7\) and \(3\). Each later term is the positive difference of the two terms just before it, so the list begins \(7, 3, 4, 1, 3, 2, \ldots\) What is the sum of the first \(50\) terms?
**Choices:** A \(33\), B \(42\), C \(50\), D \(58\), E \(64\)

Look: number tiles in a row, start tiles violet, loop tiles in green groups of three (0, 1, 1). Lines are 0-based.

## Scenes
- intro:0 tiles 7, 3, 4, 1, then "?" tiles.
- question:0 tiles 7, 3; :1 bracket over two tiles, "bigger − smaller" goes into the next; :2 tiles 7, 3, 4, 1, 3, 2, …; :3 "sum of the first 50", choice row; :4 name line.
- asked:0 7 − 3 = 4, 4 − 3 = 1 under the tiles. try1:0 pause card.
- sol1-list:1 new tiles 1, 1, 0 (positions 7, 8, 9); :2 1, 1, 0 (positions 10, 11, 12); :3 the two pairs "1, 1" ringed, arrow back; :4 loop card "0, 1, 1" with a cycle arrow.
- sol1-sum:0 cut after position 8, "start: 8 numbers"; :1 7 + 3 + 4 = 14, 1 + 3 + 2 + 1 + 1 = 8, 14 + 8 = 22; :2 50 − 8 = 42; :3 0 + 1 + 1 = 2;
  :4 42 ÷ 3 = 14, 14 × 2 = 28; :5 "22 + 28" with NO sum; :6 REVEAL 50, C green, chime.
- sol2:1 fifty tiles of 1 (5 rows of 10), "50"; :2 the first eight turn into the real numbers, 22 − 8 = 14, "+14"; :3 one tile per loop turns 0, 14 of them, "−14";
  :4 50 + 14 − 14 = 50; :5 when-to-use chip.
- traps: A (0–1), B (2), D (3–4), E (5–6).
- variant:0 tiles 5, 2; :1 "first 40". try2:0 pause.
- variant-answer:0 5, 2, 3, 1, 2, 1, 1 | 0, 1, 1; :1 15; :2 40 − 7 = 33, 33 ÷ 3 = 11, 11 × 2 = 22; :3 "15 + 22"; :4 REVEAL 37.
- recap:0 loop card; :1 "start + loops"; :2 sign-off.

## Traps
- A 33: the loop 0, 1, 1 used from the first number (16 × 2 + 0 + 1).
- B 42: the count of numbers after the start, not a sum.
- D 58: no natural slip; the loops would need 36 = 18 loops = 54 numbers, only 42 are left.
- E 64: 22 + 42, every loop number taken as 1 (the zeros forgotten).

## Not on screen early
No tile past position 6 and no loop before sol1-list; 22, 28 before sol1-sum:1 and :4; 50 as a SUM before :6 ("first 50" is fine). Variant tiles past 5, 2 before variant-answer:0; 37 before :4.

## Thumb
Hook "What Comes Next?"; tiles 7, 3, 4, 1, 3, 2, "?". No zero, no loop arrow. Chip "AMC 8 Practice".
