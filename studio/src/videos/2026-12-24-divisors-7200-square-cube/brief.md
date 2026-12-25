# 2026-12-24-divisors-7200-square-cube (amc_practice_amc8_mock_test_template:c2-179)
**Answer:** 13, choice C (index 2). **Variant** (1600): 9.
**Parent:** 2026-11-19-million-square-cube-factors (TWIN: same method, but three primes and an overlap of only 1)

**Prompt (verbatim):** How many positive divisors of \(7200\) are perfect squares or perfect cubes (or both)?
**Choices:** A \(11\), B \(12\), C \(13\), D \(14\), E \(15\)

7200 has three primes, so the parent's 7 × 7 dot grid does NOT fit: replace it with the prime tiles plus an "options board" (below).
Colours: twos blue, fives pink (parent), threes orange (new tile). Squares green #0cc281, cubes violet #7b61ff, "both" amber, traps red.
Off-scale rule: N/A (nothing measurable).
Options board (new): three rows, "twos", "threes", "fives", each with count chips: 0–5, 0–2, 0–2. Allowed counts light up, the rest dim.

## Scenes (scene:line, lines from 0)
- intro:0 parent Intro: big 7200, "squares?" green chip, "cubes?" violet chip. No factor list, no totals.
- question: parent Question; :0 name line; :1 prompt, mark "squares", "cubes", "or both"; :2 the five choices.
- asked: parent Asked; :0 chip "divisor = factor", "divides 7200 evenly"; :1 3 × 3 = 9; :2 2 × 2 × 2 = 8; :3 Bubbles, empty.
- try1:0 parent pause, countdown 5.
- sol1-primes (parent Sol1Grid tiles, no grid): :0 7200 = 72 × 100; :1 72 = 8 × 9 → tiles 2 2 2 3 3; :2 100 = 4 × 25 → tiles 2 2 5 5;
  :3 tiles gather into rows: five 2s, two 3s, two 5s. The rows stay, small, at the top until the end of sol1-both.
- sol1-squares: :0 parent's paired tiles; :1 board, twos 0, 2, 4 green, "3 options"; :2 threes 0, 2 and fives 0, 2, "2 options" each;
  :3 3 × 2 × 2 = 12 "square factors".
- sol1-cubes: :0 parent's three equal groups; :1 board, twos 0, 3 violet, threes and fives only 0; :2 violet cards "1" (no tiles) and "8" (2 2 2).
- sol1-both: :0 card "1" gets green + violet rims, amber "counted twice"; :1 card "8", three 2-tiles, one left without a pair, "not a square";
  :2 12 + 2 − 1; :3 REVEAL = 13, badge C, chime.
- sol2 (parent Sol2, two columns: squares, cubes): :0 square = root × root; :1 root has at most 2, 2, 3, 5 as tiles; :2 2 × 2 × 3 × 5 = 60;
  :3 the twelve roots appear as said; :4 under each root its square: 1, 4, 9, 16, 25, 36, 100, 144, 225, 400, 900, 3600;
  :5 root used 3 times, tiles: one 2 at most; :6 roots 1, 2 → cubes 1, 8; 1 links to the 1 in the squares list, 8 marked "new";
  :7 12 + 1 = 13 ✓, chip "good when the roots make a short list".
- traps (parent cards): :0 A 12 − 1 = 11; :1 B 12, card 8 outside, dimmed; :2 D 12 + 2 = 14; :3 same card, "1" in both bubbles, amber;
  :4 E 14 + 1 = 15; :5 parent's habit card.
- variant:0 1600 (free response, no choices). try2:0 pause.
- variant-answer (tiles + options board, twos 0–6, fives 0–2): :0 1600 = 16 × 100, tiles; :1 six 2s, two 5s, twos 0, 2, 4, 6 and fives 0, 2 green;
  :2 4 × 2 = 8; :3 twos 0, 3, 6 violet, cards 1, 8, 64; :4 64 = 8 × 8, cards 1 and 64 amber; :5 8 + 3 − 2; :6 REVEAL 9, chime.
- recap: :0 the tile rows of 7200; :1 parent's three chips; :2 sign-off "Peek at the primes!".

## Traps
- A 11: takes the overlap away from the 12 squares but never adds the 2 cubes.
- B 12: counts only the square divisors, misses 8.
- D 14: 12 + 2, the number 1 counted twice.
- E 15: adds the overlap instead of subtracting it (14 + 1).

## Not on screen early
- Prime tiles before sol1-primes; 12 as a count before sol1-squares:3; 13 (outside the choices) and C before sol1-both:3.
- 9 as the variant's answer before variant-answer:6 (the 3 × 3 = 9 in asked is fine).

## Thumb
Hook "Spot Them All". Chip "AMC 8 Practice"; big 7200 with a green square and a violet cube
peeking out from behind it. No prime tiles, no count.
