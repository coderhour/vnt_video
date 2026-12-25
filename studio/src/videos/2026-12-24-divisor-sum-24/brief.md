# 2026-12-24-divisor-sum-24 (amc_practice_amc8_number_theory_template:c1-229)
**Answer:** 3, choice C (index 2): n = 14, 15, 23. **Variant** (divisor sum 32): 2, from n = 21 and 31.
**Parent:** 2026-11-19-sum-of-divisors (NEAR: an AMC 10 formula video whose example 3 does the same for 72). Every label, badge and chip here says
AMC 8. Take its bracket look and divisor grid, but no "p^a q^b" formula card and no sigma sign. Question, pause and trap cards:
the ones in 2026-11-19-sixteen-divisors.

**Prompt (verbatim):** For how many positive whole numbers \(n\) is the sum of all the positive divisors of \(n\) equal to \(24\)?
**Choices:** A 1, B 2, C 3, D 4, E 5

Colours: brackets violet #7b61ff, the divisor sum (target 24) green #0cc281, primes blue, too big / failed red, too small grey.
No bank figure and nothing measurable on screen, so there is nothing to draw off-scale.

## Not on screen early
- 23 / 14 / 15 as solutions: sol1-primes:1, sol1-rest:2, sol1-rest:3. No tally of finds ("1 found, 2 found") at any point.
- The count 3, or lit choice C: sol1-answer:1. Brackets: sol2:0.
- Variant: 31 as a solution variant-answer:1, 21 at :2, the count 2 only at :5.

## Scenes (scene:line, lines from 0)
- intro:0 a machine: box "n = ?" with three blank divisor chips and a "…" chip, "+" signs between them, "= 24" in green.
- question: full prompt card and choice row; :0 name; :1 marks on "how many", "sum of all the positive divisors", "24"; :2 chips pulse.
- asked: question card and choice row on top; :0 6 with chips 1, 2, 3, 6; :1 1 + 2 + 3 + 6 = 12 (grey), then goal chip "sum = 24", chip "count the numbers". try1:0 pause card, countdown 5.
- sol1-bound (new): number strip 1 to 26, tiles about 60 px; :0 one tile n shows its own chip n among its divisors;
  :1 25 and up struck red, then 24 with 24 + 1 + 2 + ... > 24 struck; :2 1 greyed "sum 1", bracket over 2 to 23.
- sol1-primes: :0 prime tiles 2, 3, 5, 7, 11, 13, 17, 19, 23 turn blue, row "1 + prime"; :1 23 + 1 = 24, tile 23 rings green, the other
  primes go grey.
- sol1-rest: :0 4, 6, 8, 9, 10 with sums 7, 12, 15, 13, 18 below, grey "too small"; :1 1 + 2 + 3 + 4 + 6 + 12 = 28 red;
  :2 1 + 2 + 7 + 14 = 24, tile 14 green; :3 1 + 3 + 5 + 15 = 24, tile 15 green; :4 16, 18, 20, 21, 22 with sums 31, 39, 42, 32, 36 red.
- sol1-answer: :0 the three green tiles slide out of the strip, "how many?"; :1 REVEAL 3, badge C, chime at the end of the line.
- sol2 (parent grid, 2 by 2): :0 14 = 2 x 7, brackets (1 + 2)(1 + 7); :1 grid cells 1, 7 / 2, 14 fill, 3 x 8 = 24;
  :2 row "bracket x bracket = divisor sum", tag "one bracket per prime"; :3 card "used once: 1 + prime", card "used more: add its powers";
  :4 2 x 2: 1 + 2 + 4 = 7, 3 x 3: 1 + 3 + 9 = 13; :5 2 x 2 x 2: 1 + 2 + 4 + 8 = 15, then 7, 13, 15 each struck "doesn't divide 24";
  :6 left: "prime + 1", 24 = ? x ?; :7 24 gives 23 tick, 3 x 8, "- 1" under each bracket, gives 2 x 7 = 14 tick; :8 4 x 6 gives 3 x 5 = 15 tick,
  2 x 12 red with "1 isn't prime"; :9 3 x 4 x 6 = 72 red; :10 "3 numbers" tick under the n column,
  then "best when the target is too big to check".
- traps (red letter chips; D shows the pair list 1 x 24, 2 x 12, 3 x 8, 4 x 6): :0 A, only 23 lit; :1 B, 14 and 15 lit, 23 blinks
  "missing"; :2 D, all four pairs ticked; :3 2 x 12 struck; :4 E, 8 x 3 and 6 x 4 added under the three good ones; :5 3 x 8 and 8 x 3 both
  point to 14.
- variant:0 card "How many n have divisors that add up to 32?" No choices. try2:0 pause card.
- variant-answer: :0 7, 13, 15, 31 struck "don't divide 32"; :1 32 = 31 + 1, 31 tick; :2 4 x 8 gives 3 x 7 = 21, 1 + 3 + 7 + 21 = 32 tick;
  :3 2 x 16 red, 1 and 15 marked "not prime"; :4 3 x 4 x 6 = 72 red, "how many?"; :5 REVEAL 2, chime.
- recap: :0 card "one bracket per prime, multiply"; :1 card "backwards: split the target, check bracket - 1 is prime";
  :2 "the lone prime: 23", SignOff "See you next time!".

## Traps
- A 1: stops at 23, the prime.
- B 2: finds 14 and 15 but misses the prime 23 (bank note).
- D 4: counts every factor pair of 24; 2 x 12 fails because 1 is not a prime.
- E 5: also counts the flipped pairs 8 x 3 and 6 x 4, which give 14 and 15 again.

**Thumb:** chip "AMC 8 Practice", hook "Which ones fit?" (last word red), figure: box "n = ?" with blank divisor chips adding to a green 24; no 14, 15 or 23.
