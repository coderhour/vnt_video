# 2026-12-24-doubled-twelve-to-fifteen (amc_practice_amc8_mock_test_template:c2-170)
**Answer:** 72 = 2^3 x 3^2, choice B (index 1). **Variant** (n has 10 divisors, 3n has 12): 162 = 2 x 3^4.
**Nearest:** 2026-12-14-triple-six-to-nine (NEAR: the divisor rule scene and its lines are borrowed; the grid is new).

**Prompt (verbatim):** The number \(n\) has only \(2\) and \(3\) as prime factors. The number \(n\) has \(12\) positive divisors and \(2n\) has \(15\) positive divisors. What is \(n\)?
**Choices:** A 48, B 72, C 96, D 108, E 144

Colours: prime 2 blue, prime 3 amber, 5 pink; new row / column violet #7b61ff; right green; traps red. Stage above y = 860. Line numbers count from 0.
No bank figure. The grid is the key visual. Before sol1-grid:3 its size must not be readable: draw it as a plain panel with a wavy edge
(no cells), labelled "rows = choices of twos", "columns = choices of threes". It is not to scale.

## Not on screen early
- 3 columns: sol1-grid:3. 4 rows and any cell value: sol1-find:1 or later. 72 as a result or lit choice B, and "8 x 9 = 72": sol1-find:3.
- "Three new divisors" (15 - 12) may show from the intro as "+3"; the values 16, 48, 144 only at sol1-find:4.
- Variant: 5 columns at variant-answer:2, 162 only at variant-answer:4 (2 x 81 = ? before).

## Scenes (scene:line)
- intro:0 a "?" tile, a x2 arrow, a second "?" tile; three violet divisor chips (empty) pop up. "+3".
- question: :0 name; :1 "AMC 8-style" pill, prompt card, tiles 2 and 3 marked; :2 marks "n: 12 divisors", "2n: 15 divisors", "n = ?"; :3 the five choice chips pulse in turn.
- asked:0 n = a row of blue 2 tiles "how many?" and amber 3 tiles "how many?". try1:0 pause card, countdown 5.
- sol1-rule = 2026-12-14-triple-six-to-nine sol1-recipe with 20: :0 20 = 2^2 x 5; :1 "0, 1 or 2 twos = 3 choices", "5 in / out = 2 choices"; :2 3 x 2 = 6, rule card stays top right.
- sol1-grid: :0 the panel, blue row label; :1 amber column label, "rows x columns = 12"; :2 "x2", a violet row slides in under the panel, "+1 row";
  :3 12 to 15, "+3"; the violet row splits into exactly 3 cells and the cuts run up through the panel: 3 columns.
- sol1-find: :0 column heads 3^0, 3^1, 3^2, "two 3s"; :1 the panel splits into 4 rows (12 cells), row heads 2^0 to 2^3, "three 2s";
  :2 2^3 x 3^2 = 8 x 9 = ?; :3 REVEAL 72, badge B, chime at the end of the line;
  :4 cells fill 1 3 9 / 2 6 18 / 4 12 36 / 8 24 72, violet row 16 48 144; 144 = 2^4 x 3^2, 5 x 3 = 15, tick.
- sol2: :0 "threes part = power of 3, plus 1"; :1 two rows: 12 = [twos part] x [threes part], 15 = [twos part + 1] x [threes part], the threes parts in one amber frame;
  :2 "goes into 12 and 15: 1 or 3", 1 struck ("no threes"); :3 threes part 3, "two 3s"; :4 12 / 3 = 4, "three 2s", 72; :5 tip card.
- traps (red cards; columns n | 2n): :0 A 48 = 2^4 x 3, 5 x 2 = 10, not 12; :1 C 96 = 2^5 x 3, 6 x 2 = 12 tick; :2 192 = 2^6 x 3, 7 x 2 = 14, not 15;
  :3 D 108 = 2^2 x 3^3, 3 x 4 = 12 tick; :4 216 = 2^3 x 3^3, 4 x 4 = 16, not 15; :5 E 144 under the 2n column, "this is 2n"; :6 habit card.
- variant: :0 card "only 2 and 3"; :1 "n: 10 divisors", "3n: 12 divisors", "n = ?". No choices. try2:0 pause card.
- variant-answer: :0 same panel, a violet COLUMN slides in on the right; :1 10 to 12, "+2", the column splits in 2 cells: 2 rows, "one 2";
  :2 5 columns, "four 3s"; :3 2 x 3^4 = 2 x 81 = ?; :4 REVEAL 162, chime.
- recap: :0 "x2: only the twos part changes"; :1 "+3 = the threes part"; :2 SignOff "See you next time!".

## Traps
- A 48: 10 divisors. C 96: 12 divisors, but its double has 14, not 15.
- D 108: the powers of 2 and 3 swapped; its double has 16. E 144: that is 2n, not n.

**Thumb:** chip "AMC 8 Practice", hook "What appeared?" (last word red), "?" tile, x2 arrow, "?" tile with three violet "?" chips; no grid, no choices.
