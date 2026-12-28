# 2026-12-24-eight-divisors-under-100 (amc_practice_amc8_number_theory_template:c1-183)
**Answer:** 10, choice D (index 3): 24, 40, 54, 56, 88 and 30, 42, 66, 70, 78. **Variant** (exactly 12 divisors, less than 100): 5 (60, 72, 84, 90, 96).
**Parent:** 2026-12-01-divisor-product-fourth (TWIN: "the divisors multiply to n to the fourth" is the same ten numbers). This question asks about
the divisor count directly: no Kiran, no products of all divisors, no n to the fourth, no pairing arcs. 10 is choice **D** here (C in the parent).

**Prompt (verbatim):** How many positive integers less than \(100\) have exactly \(8\) positive divisors?
**Choices:** A 6, B 7, C 8, D 10, E 12

Colours as in the parent: numbers that work green #0cc281, shape cards violet #7b61ff, too big / traps red #ef4343, odd parts blue.
No bank figure and nothing measurable on screen, so there is nothing to draw off-scale. Powers as exponents. No "!" after a number.

## Not on screen early
- 40, the recipe: sol1-recipe. Shape cards: sol1-shapes:0. Any of the ten numbers: not before its own line; no running count.
- 10 or lit choice D: sol1-shapes:10 (on :9 only a badge 5 on each list, no "5 + 5 = 10").
- Variant numbers 96, 72, 60, 84, 90 on their lines; the count 5 only at variant-answer:6.

## Scenes (scene:line, lines from 0)
- intro:0 (new) three number cards: 7 with chips 1 7 (badge 2), 12 with chips 1 2 3 4 6 12 (badge 6), "?" with eight empty chips (badge 8).
- question: the full prompt card, choices A to E and a "?" card with eight blank circles from :0 (visible by frame 240); :2 marks on "less than 100" and "exactly 8"; :3 the choices pulse.
- asked: :0 6 with chips 1 2 3 6, badge 4; :1 the 6 row stays (no cross: 6 is also choice A), an "n" row with eight blank circles under it, n = 1, 2, ..., 99. try1:0 PauseCard, countdown 5.
- sol1-recipe (parent's divisor row of 40, no arcs): :0 chips 1 2 4 5 8 10 20 40, badge 8; :1 40 = 2 x 2 x 2 x 5; :2 (new) 4 columns "no 2, one 2, two 2s,
  three 2s": 1 2 4 8; :3 second row, times 5: 5 10 20 40, "4 x 2 = 8"; :4 recipe card "split, add 1 to each power, multiply", with 2^3 x 5^1.
- sol1-shapes: parent scene with its first two lines dropped. :0 cards 8, 4 x 2, 2 x 2 x 2; :1 p^7, 2^7 = 128 red; :2 p^3 x q, 2^3 = 8;
  :3 24 40 56 88, 8 x 13 red; :4 27 x 2 = 54, then 27 x 5 and 5^3 red; :5 p x q x r, 2 x 3 = 6; :6 30 42 66 78, 6 x 17 red; :7 70;
  :8 (new) 2 x 5 x 11 = 110 and 3 x 5 x 7 = 105, red; :9 badge 5 on each list; :10 REVEAL, ten chips in one row, "10 numbers", badge D, chime.
- sol2: parent scene as is (8 lines, table odd / 2 x odd / 4 x odd / 8 x odd / 16 and up). :3 odd parts 15 21 27 33 35 39; :4 doubles, badge 6;
  :5 "d, 2d, 4d: count x 3, never 8", "d, 2d, 4d, 8d: count x 4, odd part: 2 divisors -> prime"; :6 8 x 3, 5, 7, 11, badge 4, "16 and up: x 5, x 6, x 7"; :7 6 + 4 = 10.
- traps (one red card at a time on the left, the two lists on the right): :0 A, sol2 table with only the "2 x odd" row lit, badge 6; :1 B, 30 40 70 fade, 7 left;
  :2 C, 24 40 56 88 and 30 42 66 78 lit, 4 + 4 = 8; :3 54 = 27 x 2 and 70 = 2 x 5 x 7 blink "missing";
  :4 E, both lists grow one empty red box; :5 104 and 102 fill them, red "over 99".
- variant:0 card "less than 100, exactly 12 divisors: how many?" No choices. try2:0 PauseCard, countdown 5.
- variant-answer: :0 four shape cards 12, 6 x 2, 4 x 3, 3 x 2 x 2; :1 p^11 red; :2 2^5 x 3 = 96, then 2^5 x 5 and 3^5 red;
  :3 2^3 x 3^2 = 72, 27 x 4 = 108 red; :4 4 x 3 x 5 = 60, 4 x 3 x 7 = 84; :5 9 x 2 x 5 = 90, "how many?"; :6 REVEAL 5, chime.
- recap: :0 card "8 = 8, 4 x 2, 2 x 2 x 2" with the shapes; :1 a house with a "?" number, SignOff "Happy hunting!".

## Traps
- A 6: stops Solution 2 after 2 x odd (30, 42, 54, 66, 70, 78).
- B 7: forgets the prime 5, losing 30, 40, 70.
- C 8: only 8 x prime (4) and 6 x prime (4), missing 54 and 70.
- E 12: has the right ten, but also runs both of those lists one step too far, to 104 and 102. (The bank gives no choice notes; all four are "what you'd get if".)

**Thumb:** chip "AMC 8 Practice", hook "Who has eight?" (last word red), figure: a "?" card with eight blank divisor chips.
None of the ten numbers, no shapes, no 10.
