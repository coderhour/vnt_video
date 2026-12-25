# 2026-12-24-thirty-divisors (amc_practice_amc8_number_theory_template:c1-194)
**Answer:** 720 = 2^4 x 3^2 x 5, choice B (index 1). **Variant** (exactly EIGHTEEN divisors): 180 = 2^2 x 3^2 x 5.
**Parent:** 2026-11-19-sixteen-divisors (TWIN: sixteen becomes thirty; same variant as the parent). Solution 2 is different: here the smallest
choice (480) does NOT work, so the choices are tested in order instead of listing pairs.

**Prompt (verbatim):** What is the smallest positive integer with exactly \(30\) positive divisors?
**Choices:** A 480, B 720, C 1200, D 2592, E 5760

Colours as in the parent: prime tiles 2 blue, 3 amber, 5 pink; shape cards and plus-one numbers violet #7b61ff; winner green; traps red.
Every "16" in the parent's labels, cards and tags becomes "30". No bank figure and nothing measurable, so there is nothing to draw off-scale.

## Not on screen early
- 720 as a result, lit choice B, or "= 720" next to 16 x 9 x 5: sol1-compare:2. (720 shows unlit in the choice row.)
- 2^4 x 3^2 x 5 or its tiles: sol1-build:6. Shape cards: sol1-shapes:1. Variant 180: variant-answer:6, 4 x 9 x 5 has "= ?" until then.
- Never show 60 (the answer to the sign-off teaser).

## Scenes (scene:line, lines from 0)
- intro:0 (new) a "6" tile with its four divisor chips, then a box "?" with thirty small empty chips round it.
- question = parent Question: :0 name; :1 "AMC 8-style" pill, marks on "smallest" and "exactly 30"; :2 chips A, B, C pulse; :3 D, E.
- asked = parent Asked: :0 6 with chips 1, 2, 3, 6; goal line "exactly 30 divisors". try1:0 pause card, countdown 5.
- sol1-recipe:0-4 = parent Recipe, unchanged (24, its eight divisors, 4 x 2 = 8, rule card stays top right).
- sol1-shapes (parent Shapes, five new cards): :0 boxes multiply to 30; :1 cards 30, 15 x 2, 10 x 3; :2 cards 6 x 5, 5 x 3 x 2, "5 shapes".
- sol1-build (cards on top, one value slot each):
  :0 note "shape number = power + 1", card 30, p^29; :1 2^29, "over 500 million", red tag "giant";
  :2 card 15 x 2, 2^14 x 3, "over 49,000"; :3 side row 3^14 x 2 "over 9 million" struck red, violet tag "big powers on small primes";
  :4 card 10 x 3, 2^9 x 3^2 = 4608; :5 card 6 x 5, 2^5 x 3^4 = 2592;
  :6 card 5 x 3 x 2, 2^4 x 3^2 x 5 = 16 x 9 x 5, value slot stays "?".
- sol1-compare (parent Compare, five values): :0 "every 30-divisor number fits a shape", 2^29, 2^14 x 3, 4608, 2592 and "?" in card order;
  :1 the row sorts smallest first, "?" in front; :2 REVEAL 720, green ring, badge B, chime at the end of the line.
- sol2 (new; choice row on top, prime tiles below): :0 A pulses, 480 = 48 x 10; :1 48 = four 2 tiles and a 3, 10 = a 2 and a 5, tiles slide
  together: 2^5 x 3 x 5; :2 (5+1)(1+1)(1+1) = 6 x 2 x 2 = 24, A crossed red; :3 B pulses, 720 = 72 x 10, 72 = three 2 tiles and two 3s;
  :4 tiles join: 2^4 x 3^2 x 5, 5 x 3 x 2 = 30, green tick; :5 arrow over the row, "first choice that works = the answer (multiple choice)".
- traps (parent cards): :0 A 480, 6 x 2 x 2 = 24, not 30; :1 C 1200 = 2^4 x 3 x 5^2, "30 divisors" tick, then the square
  slides from the 5 to the 3: 1200 to 720; :2 D 2592 = 2^5 x 3^4, tag 6 x 5, "too big"; :3 E 5760 = 2^7 x 3^2 x 5, 8 x 3 x 2 = 48, not 30;
  :4 habit card.
- variant:0 = parent card with 18, unchanged. No choices. try2:0 pause card.
- variant-answer = parent VAnswer rows: :0 cards 18, 9 x 2, 6 x 3, 3 x 3 x 2; :1 (new line) 2^17 "over 100,000"; :2 2^8 x 3 = 256 x 3 = 768;
  :3 2^5 x 3^2 = 32 x 9 = 288; :4 2^2 x 3^2 x 5 = 4 x 9 x 5 = ?; :5 the other rows dim; :6 REVEAL 180, chime.
- recap:0-2 = parent, unchanged: chip "12 divisors?", SignOff "Happy hunting!".

## Traps
- A 480: the smallest choice, but 2^5 x 3 x 5 has 24 divisors.
- C 1200: the square is on 5 instead of 3; it has 30 divisors but is not the smallest.
- D 2592: only two primes, the smallest of shape 6 x 5.
- E 5760: 2^7 x 3^2 x 5 has 48 divisors.

**Thumb:** chip "AMC 8 Practice", hook "The smallest one?" (last word red), the parent's "n = ?" box with a ring of thirty "?" chips; no primes, no choices.
