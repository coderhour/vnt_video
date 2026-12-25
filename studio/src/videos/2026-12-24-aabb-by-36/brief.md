# 2026-12-24-aabb-by-36 (amc_practice_amc8_number_theory_template:c1-049)
**Answer:** 3, choice C (1188, 5544, 9900) (index 2). **Variant answer:** 9 (same form, divisible by 12: 3300, 6600, 9900, 2244, 5544, 8844, 1188, 4488, 7788)

**Prompt (verbatim):** How many four-digit numbers of the form \(AABB\) are divisible by \(36\)? For example, \(3355\) has this form, and \(A\) may equal \(B\).
**Choices:** A \(1\), B \(2\), C \(3\), D \(4\), E \(5\)

**Parent:** none (NEAR; wording neighbour 2026-11-15-abcabc-div-88 is a different problem). All scenes are new.
Lines are scene:line, counted from 0.

## Figure
Four digit tiles: front pair A A violet #7b61ff, back pair B B green #0cc281. The two tiles of a pair always change together.

## Not on screen before
- 4 x 9: sol1-four:0. The rows B = 0, 4, 8: sol1-four:5. 1188, 5544, 9900: sol1-nine:4. The count 3: sol1-nine:6.
- In intro and question the tiles may show only 3355 or letters, never a number divisible by 36. Variant numbers: variant-answer:2 and 3. 9 as the count: variant-answer:5.

## Scenes
- intro:0 tiles flip in, front pair then back pair, "/ 36 ?".
- question:1 tiles A A B B; :2 tiles 3 3 5 5, small "A = B is allowed"; :3 "divisible by 36: how many?"; :4 choices.
- asked:0 one dial drives both A tiles, one drives both B tiles; :1 A's dial, 0 crossed out. try1 pause card.
- sol1-four:0 36 splits into 4 x 9; :1 "no shared factor bigger than 1"; :2 two gates, "4" and "9", then "36"; :3 the B B tiles glow; :4 BB = 11 x B, B a multiple of 4;
  :5 rows B = 0, 4, 8.
- sol1-nine:0 A + A + B + B = 2 x (A + B); :1 A + B a multiple of 9; :2 9 + 9 = 18 crossed out (B = 9 is not in the rows); :3 sum 0 crossed out (A is not 0), A + B = 9;
  :4 fill the rows: 9900, 5544, 1188, one per phrase; :5 "how many?"; :6 reveal 3 numbers, badge C.
- sol2:0 3355 = 11 x 305; :1 AABB = 11 x A0B (1100A + 11B under it); :2 36 must divide A0B;
  :3 grid of the 25 three-digit multiples of 36 (5 rows of 5, 108 to 972), middle digits tinted; :4 108, 504, 900 light up; :5 x 11 gives 1188, 5544, 9900, tick; :6 tip card.
- traps, one red card per line (A, B, D, E): :0 one number found, the other rows blank; :1 the row B = 0 missing, 9900 pops back; :2 tiles 0 0 0 0 crossed out;
  :3 2 x 9 = 18, not 36.
- variant:0 letter tiles; :1 "divisible by 12: how many?". No choices. try2 pause.
- variant-answer:0 12 = 4 x 3, rows B = 0, 4, 8; :1 A + B a multiple of 3; :2 rows 3 6 9 and 2 5 8; :3 row 1 4 7; :4 3 x 3 grid; :5 reveal 9 numbers.
- recap:0 36 = 4 x 9, "pass every test"; :1 SignOff "Keep counting!".

## Traps (the bank has no notes; all worded "what you'd get if")
- A 1: stopped at the first number found.
- B 2: forgot B = 0, so 9900 is missing.
- D 4: let A = 0 in, so 0000 is counted.
- E 5: tested for 2 and 9, which is 18 (1188, 3366, 5544, 7722, 9900).

**Thumb:** chip "AMC 8 Practice", hook "Spot them all" (last word red); tiles A A B B with "/ 36". No 4 x 9, none of the three numbers.
