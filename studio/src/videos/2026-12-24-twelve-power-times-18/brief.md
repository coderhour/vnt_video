# 2026-12-24-twelve-power-times-18 (amc_practice_amc8_number_theory_template:c1-276)
**Answer:** 7, choice C (n = 1, 4, 7, 10, 13, 16, 19) (index 2). **Variant answer:** 8 (6 to the n, times 48, n from 1 to 25: n = 2, 5, 8, 11, 14, 17, 20, 23)

**Prompt (verbatim):** For how many integers \(n\) from 1 to 20 is \(12^n \cdot 18\) a perfect cube?
**Choices:** A \(5\), B \(6\), C \(7\), D \(10\), E \(20\)

**Parent:** none (NEAR; wording neighbour 2026-12-14-ten-n-square-or-cube is a different problem). All scenes are new.
Lines are scene:line, counted from 0.

## Figure
Prime tiles: 2 violet #7b61ff, 3 green #0cc281. From sol1-which on, a strip of n = 1 to 20 (two rows of 10). Write powers with real exponents.

## Not on screen before
- Prime tiles of 12 and 18: sol1-count:3. Exponents 2n + 1 and n + 2: sol1-count:6. Any lit cell of the strip: sol1-which:1 (only 1, 4, 7); 10 to 19 light at sol1-which:4.
- The count 7: sol1-which:6. 216 = 6 cubed: sol2:0. Variant list: variant-answer:3. The count 8: variant-answer:5.

## Scenes
- intro:0 a chain of 12s grows, an 18 joins, an outlined cube with "?".
- question:1 12^n x 18; :2 "n = 1 to 20, perfect cube?"; :3 choices.
- asked:0 12^n = 12 x 12 x ... x 12 (n twelves); :1 8 = 2 x 2 x 2 as a small cube. try1 pause card.
- sol1-count:0 card "break it into primes"; :1 three equal boxes, blank tiles in groups of three; :2 the tiles deal out evenly, one cube; :3 12 = 2 x 2 x 3;
  :4 n copies: 2n twos, n threes; :5 18 = 2 x 3 x 3; :6 totals 2^(2n+1) and 3^(n+2).
- sol1-which:0 both exponents tagged "multiple of 3", n + 2 glows; :1 cells 1, 4, 7 light, +3 arcs; :2 n = 1: 2n + 1 = 3, tick; :3 n + 3 gives 2n + 1 + 6;
  :4 all seven cells in order, 22 outside the strip crossed out; :5 "how many?"; :6 reveal 7 values, badge C.
- sol2:0 n = 1: 12 x 18 = 216 = 6^3, tick; :1 n = 2: five 2s, cross; :2 n = 3: seven 2s, cross; :3 jump arrow x 12^3; :4 yes to yes, no to no;
  :5 strip in groups of three, yes no no, six groups; :6 19 yes, 20 no, 6 + 1 = 7; :7 tip card.
- traps, strip left, one red card per line (A, B, D, E): :0 1, 4, 7, 10, 13 lit, then 16 and 19 pop in; :1 3, 6, ..., 18; :2 every second cell (10 cells);
  :3 all 20 cells.
- variant:0 6^n x 48; :1 "n = 1 to 25, perfect cube?". No choices. try2 pause.
- variant-answer:0 48 = 2^4 x 3; :1 2^(n+4), 3^(n+1); :2 n = 2, 5, 8 with n + 4 = 6, 9, 12; :3 strip 1 to 25, eight cells light in order; :5 reveal 8 values.
- recap:0 three equal boxes of primes; :1 SignOff "Happy puzzling!".

## Traps
- A 5: stopped at 13, 16 and 19 left out.
- B 6: n = multiples of 3 (bank note); the yeses are 1, 4, 7, ... instead.
- D 10: every second n, a rhythm for squares.
- E 20: every n counted (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Is it cubed?" (last word red); big 12^n x 18 beside an outlined cube with "?". No primes, no lit strip.
