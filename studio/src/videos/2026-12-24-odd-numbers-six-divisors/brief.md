# 2026-12-24-odd-numbers-six-divisors (amc_practice_amc8_mock_test_template:c2-184)
**Answer:** 9, choice D (index 3): 45, 63, 99, 117, 153, 171, then 75, 175, then 147. **Variant** (odd, less than 1000, exactly 10 divisors): 3 (405, 567, 891).
**Parent:** 2026-11-18-divisors-720-six (TWIN: six-divisor shapes, but there among the divisors of 720). No 720, no "divisors of 720", no slot table here.

**Prompt (verbatim):** How many odd positive integers less than \(200\) have exactly \(6\) positive divisors?
**Choices:** A 6, B 7, C 8, D 9, E 10

Colours: prime tiles as in the parent (2 blue, 3 amber, 5 pink), 7 teal, larger primes grey; shape cards violet #7b61ff; numbers that work green #0cc281;
too big / traps red #ef4343. No bank figure and nothing measurable on screen, so there is nothing to draw off-scale. No "!" after a number.

## Not on screen early
- 12, the recipe, the shapes: sol1-recipe / sol1-shapes. "Every prime is 3 or more": sol1-list:0. Any of the nine numbers: only on its own line.
- Row badges 6, 2, 1 first at sol1-list:9 (no "6 + 2 + 1 = 9" there, end it with "?"). 9 as the count, or lit choice D: sol1-list:10.
- Variant: 405, 567, 891 at variant-answer:2, the count 3 only at :4.

## Scenes (scene:line, lines from 0)
- intro:0 (new) a strip of odd number tiles 1, 3, 5, 7, ... fading out toward a wall marked 200; above it a "?" tile with six blank divisor chips. None is lit.
- question: :0 name; :1 chip "AMC 8-style"; :2 (prompt card and choices are up from the scene start) marks on "odd", "less than 200", "exactly 6"; :3 choice row chips pulse A to E.
- asked: :0 15 with chips 1 3 5 15, badge 4; :1 goal pill "odd, 1 to 199, exactly 6 divisors", 15 greyed. try1:0 PauseCard, countdown 5.
- sol1-recipe: parent scene as is ("?" until "twelve", then 12 with its divisors, tiles 2 2 3, options 3 x 2, recipe card).
- sol1-shapes: parent scene as is (cards "6" with 2^5 = 32, and "3 x 2" with 12).
- sol1-list (new, replaces the parent's sol1-check): four rows headed 9, 25, 49, 121, with "x prime" above each product; lines 0-1 show the prime strip and the two shape cards instead.
  :0 tile 2 struck, tiles 3 5 7 11 ... stay; :1 card "6": 3^5 = 243 red, card greys out; :2 card "3 x 2" = "odd prime squared x another odd prime", row head 9;
  :3 9 x 5 = 45, 9 x 7 = 63, 9 x 11 = 99; :4 9 x 13 = 117, 9 x 17 = 153, 9 x 19 = 171; :5 9 x 23 = 207 red;
  :6 row head 25: x 3 = 75, x 7 = 175, x 11 red; :7 row head 49: x 3 = 147, x 5 red; :8 121 x 3 red, "stop";
  :9 badges 6, 2, 1 and "?"; :10 REVEAL 9, badge D, chime at the end of the line.
- sol2 (new) table, rows = single prime, columns = squares 9, 25, 49, 121: :0 headers; :1 row 3: cell 9 grey "same prime", 25 and 49 tick, 121 red;
  :2 row 5: 9 tick, 25 grey, 49 red; :3 row 7: 9 and 25 tick, 49 grey; :4 rows 11, 13, 17, 19: only 9 ticks, every too-big cell gets a red cross; :5 row 23 red;
  :6 2 + 1 + 2 + 4 = 9, small tick; :7 pill "pick this: as a double check". Cells hold ticks only, no unspoken products.
- traps (red cards, the three rows of sol1-list small under the choice chip): :0 A, "only 9 x another prime", only the 9 row lit, 6; :1 rows 25 and 49 blink, "3 more";
  :2 B, the 25 row fades, 75 and 175 struck, 7 left; :3 C, 147 fades, 49 x 3, 8 left; :4 E, 9 x 3 = 27 slides into the 9 row;
  :5 27 = 3 x 3 x 3, "3 + 1 = 4 divisors", pushed out red.
- variant:0 full question card with marks, a "?" tile and ten blank divisor chips. No choices. try2:0 PauseCard, countdown 5.
- variant-answer: :0 cards "10" with 3^9 red, and "5 x 2"; :1 p^4 x q; :2 3^4 = 81, then 405, 567, 891; :3 81 x 13 red, 5^4 = 625, 625 x 3 red, "how many?";
  :4 REVEAL 3, chime.
- recap: :0 the two shape cards, "p and q: different primes"; :1 the three rows in miniature, SignOff "Happy counting!".

## Traps
- A 6: only nine times a prime (bank note).
- B 7: never squares the 5, losing 75 and 175.
- C 8: leaves out 147 = 49 x 3 (bank note).
- E 10: also counts 9 x 3 = 27, which has 4 divisors.

**Thumb:** chip "AMC 8 Practice", hook "Below 200: who fits?" (last word red), figure: a "?" tile with six blank divisor chips on the strip of odd tiles 1, 3, 5, 7.
None of the nine numbers, no 27, no 9 on the strip, no shapes.
