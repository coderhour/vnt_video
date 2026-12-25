# 2026-12-24-eighteen-divisors (amc_practice_amc8_number_theory_template:c1-181)
**Answer:** 180 = 2^2 x 3^2 x 5, choice A (index 0). **Variant** (exactly TWELVE divisors): 60 = 2^2 x 3 x 5.
**Parent:** 2026-11-19-sixteen-divisors (TWIN: sixteen becomes eighteen; the parent's variant was this question, so its `VAnswer` rows are useful here).

**Prompt (verbatim):** What is the smallest positive integer with exactly \(18\) positive divisors?
**Choices:** A 180, B 288, C 300, D 576, E 768

Colours as in the parent: prime tiles 2 blue, 3 amber, 5 pink; shape cards and plus-one numbers violet #7b61ff; winner and pairs green; traps red.
Every "16" in the parent's labels, cards and tags becomes "18". No bank figure and nothing measurable, so there is nothing to draw off-scale.

## Not on screen early
- 180 as a result, lit choice A, or "= 180" next to 4 x 9 x 5: sol1-compare:2. (180 shows unlit in the choice row.)
- 2^2 x 3^2 x 5 or its tiles: sol1-build:5. Shape cards: sol1-shapes:1. Variant 60: variant-answer:6, and 4 x 15 has "= ?" until then.
- Never show 240 (the answer to the sign-off teaser).

## Scenes (scene:line, lines from 0)
- intro:0 (new) a "1" tile with one divisor chip "1", then a box "?" with eighteen small empty chips round it. No other numbers but 18.
- question = parent Question: :0 name; :1 "AMC 8-style" pill, marks on "smallest" and "exactly 18"; :2 chips A, B, C pulse; :3 D, E.
- asked = parent Asked: :0 6 with chips 1, 2, 3, 6; goal line "exactly 18 divisors". try1:0 pause card, countdown 5.
- sol1-recipe:0-4 = parent Recipe, unchanged (24, its eight divisors, 4 x 2 = 8, rule card stays top right).
- sol1-shapes (parent Shapes with the four cards of SHAPES18): :0 boxes multiply to 18; :1 cards 18, 9 x 2, 6 x 3; :2 card 3 x 3 x 2, "4 shapes".
- sol1-build (cards on top, one value slot each):
  :0 note "shape number = power + 1", card 18, p^17; :1 2^17, "over 100,000", red tag "giant"; :2 card 9 x 2, 2^8 x 3 = 256 x 3 = 768;
  :3 side row 3^8 x 2 > 13,000 struck red, violet tag "big powers on small primes"; :4 card 6 x 3, 2^5 x 3^2 = 32 x 9 = 288;
  :5 card 3 x 3 x 2, 2^2 x 3^2 x 5 = 4 x 9 x 5, value slot stays "?".
- sol1-compare (parent Compare, four values): :0 "every 18-divisor number fits a shape", 2^17, 768, 288 and "?" in card order;
  :1 the row sorts smallest first, "?" in front; :2 REVEAL 180, green ring, badge A, chime at the end of the line.
- sol2 (parent Sol2 pair table, new numbers): :0 A 180 "smallest choice", tag "18 divisors?"; :1 1 x 180, 2 x 90;
  :2 3 x 60, 4 x 45, 5 x 36, 6 x 30; :3 7 and 8 crossed, 9 x 20, 10 x 18; :4 11 crossed, 12 x 15, 13 crossed;
  :5 14 x 14 > 180 "stop", 9 pairs, 18 divisors; :6 "smallest choice that works = the answer (multiple choice)".
- traps (parent cards): :0 B 288 = 2^5 x 3^2, tag 6 x 3, "too big"; :1 C 300 = 2^2 x 3 x 5^2; :2 "18 divisors" tick, then the square slides
  from the 5 to the 3: 300 to 180; :3 D 576 = 2^6 x 3^2, 7 x 3 = 21, not 18; :4 E 768 = 2^8 x 3, tag 9 x 2, "too big"; :5 habit card.
- variant:0 parent card with 12. No choices. try2:0 pause card.
- variant-answer (parent VAnswer rows): :0 cards 12, 6 x 2, 4 x 3, 3 x 2 x 2; :1 2^11 = 2048; :2 2^5 x 3 = 96; :3 2^3 x 3^2 = 8 x 9 = 72;
  :4 2^2 x 3 x 5 = 4 x 15 = ?; :5 the other rows dim; :6 REVEAL 60, chime.
- recap:0-1 = parent cards; :2 chip "20 divisors?", SignOff "Happy hunting!".

## Traps
- B 288: only two primes, the smallest of shape 6 x 3.
- C 300: the square is on 5 instead of 3; it has 18 divisors but is not the smallest.
- D 576: 2^6 x 3^2 has 21 divisors, not 18.
- E 768: only two primes, the smallest of shape 9 x 2.

**Thumb:** chip "AMC 8 Practice", hook "How small?" (last word red), the parent's "n = ?" box with a ring of eighteen "?" chips; no primes, no choices.
