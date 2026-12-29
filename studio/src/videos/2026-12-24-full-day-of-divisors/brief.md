# 2026-12-24-full-day-of-divisors (amc_practice_amc8_number_theory_template:c1-192)
**Answer:** 360 = 2^3 x 3^2 x 5, choice A (index 0). **Variant** (exactly TWENTY-EIGHT divisors): 960 = 2^6 x 3 x 5.
**Parent:** 2026-11-19-sixteen-divisors (TWIN: sixteen becomes twenty-four; the recipe example is 12, not 24, because 24 is the target count here).

**Prompt (verbatim):** What is the smallest positive integer with exactly \(24\) positive divisors?
**Choices:** A 360, B 420, C 480, D 504, E 720

Colours as in the parent: prime tiles 2 blue, 3 amber, 5 pink, 7 teal; shape cards and plus-one numbers violet #7b61ff; winner and pairs green; traps red.
No bank figure and nothing measurable, so there is nothing to draw off-scale. Stage above y = 860. Show numbers only when they are said.
Line numbers count from 0 within each scene.
Every "16" in the parent's labels, cards and tags becomes "24".

## Not on screen early
- 360 as a result, lit choice A, or "= 360" next to 8 x 9 x 5: sol1-compare:2 (360 shows unlit in the choice row).
- 2^3 x 3^2 x 5 or its tiles: sol1-build:5. Shape cards: sol1-shapes:1. Variant 960: variant-answer:5; 64 x 15 has "= ?" until then.
- Never show 60 as the teaser's answer in recap.

## Scenes (scene:line)
- intro:0 (new) a ring of 24 hour ticks (no clock hands, no numbers but "24 hours"); the ticks turn into 24 empty divisor chips round a "?" box; tags "24 hours" left, "24 divisors" right.
- question = parent Question: :0 name; :1 "AMC 8-style" pill, marks on "smallest" and "exactly 24"; :2 chips A, B, C pulse; :3 D, E.
- asked = parent Asked: :0 6 with chips 1, 2, 3, 6; goal line "exactly 24 divisors". try1:0 pause card, countdown 5.
- sol1-recipe (parent Recipe with 12): :0 12; :1 tiles 2 2 3, under the twos "0, 1 or 2 = 3 options"; :2 under the three "in / out = 2 options",
  3 x 2 = 6, chips 1, 2, 3, 4, 6, 12; :3 rule card, stays top right.
- sol1-shapes (parent Shapes, SEVEN narrower cards in two rows, 4 + 3): :0 boxes multiply to 24; :1 24 = 2 x 2 x 2 x 3, the four tiles 2 2 2 3 slide apart into boxes (product under each box) and make cards 24, 12 x 2, 8 x 3, 6 x 4;
  :2 cards 6 x 2 x 2, 4 x 3 x 2, 3 x 2 x 2 x 2, "7 shapes".
- sol1-build (a table: one row per shape; shape | powers | value): :0 note "shape number = power + 1", 2^23, "over 8 million", red "giant";
  :1 violet tag "big powers on small primes", 2^11 x 3, "over 6,000"; :2 2^7 x 3^2 = 1,152; :3 2^5 x 3^3 = 32 x 27 = 864;
  :4 2^5 x 3 x 5 = 32 x 15 = 480; :5 2^3 x 3^2 x 5 = 8 x 9 x 5, value "?"; :6 2^2 x 3 x 5 x 7 = 420.
- sol1-compare (parent Compare): :0 "every 24-divisor number fits a shape", the seven values, one is "?"; :1 sort smallest first, "?" in front;
  :2 REVEAL 360, green ring, badge A, chime at the end of the line.
- sol2 (parent Sol2 pair table, two columns of six): :0 A 360 "smallest choice", tag "24 divisors?"; :1 1 x 360, 2 x 180, 3 x 120, 4 x 90;
  :2 5 x 72, 6 x 60, 8 x 45, 9 x 40, 10 x 36, 12 x 30, 15 x 24, 18 x 20;
  :3 grey crossed 7, 11, 13, 14, 16, 17, then 19 x 19 > 360 "stop", 12 pairs, 24 divisors; :4 "smallest choice that works = the answer (multiple choice)".
- traps (parent cards): :0 B 420 = 2^2 x 3 x 5 x 7, "24 divisors" tick; :1 the teal 7 tile morphs into a blue 2 and an amber 3, x7 to x6, 420 to 360;
  :2 C 480, "too big" on the words, then tag 6 x 2 x 2; :3 D 504 = 2^3 x 3^2 x 7, the 7 tile next to a 5 tile, "too big" with the 5; :4 E 720 = 2^4 x 3^2 x 5, 5 x 3 x 2 = 30, not 24; :5 habit card.
- variant:0 parent card with 28. No choices. try2:0 pause card.
- variant-answer (parent VAnswer rows): :0 cards 28, 14 x 2, 7 x 4, 7 x 2 x 2; :1 first two "giant", 2^13 x 3 > 24,000; :2 2^6 x 3^3 = 64 x 27 = 1,728;
  :3 2^6 x 3 x 5 = 64 x 15 = ?; :4 other rows dim; :5 REVEAL 960, chime.
- recap:0-1 = parent cards; :2 chip "12 divisors?", at "Happy hunting" the SignOff "Happy hunting!".

## Traps
- B 420: four different primes; 24 divisors but not the smallest. C 480: shape 6 x 2 x 2, also not the smallest.
- D 504: 7 as the third prime instead of 5. E 720: 30 divisors.

**Thumb:** chip "AMC 8 Practice", hook "A day's worth?" (last word red), an "n = ?" box with a ring of twenty-four "?" chips; no primes, no choices.
