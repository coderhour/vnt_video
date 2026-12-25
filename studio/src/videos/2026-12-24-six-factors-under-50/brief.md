# 2026-12-24-six-factors-under-50 (amc_practice_amc8_number_theory_template:c1-007)
**Answer:** 7, choice C (index 2): 12, 18, 20, 28, 32, 44, 45. **Variant** (less than 200, exactly 10 factors): 5 (48, 80, 112, 162, 176).
**Parent:** 2026-12-24-eight-divisors-under-100 (TWIN: the same question with 8 divisors under 100; it is newer than the listed neighbours
2026-11-29-twos-threes-fives and 2026-12-14-triple-six-to-nine, which are other problems). The word here is "factor", the limit 50, the peek number 12.

**Prompt (verbatim):** How many whole numbers less than \(50\) have exactly \(6\) positive factors?
**Choices:** A 5, B 6, C 7, D 8, E 9

Colours: works green #0cc281, cards / variant violet #7b61ff, fails / traps red #ef4343. Fractions, roots and powers as real maths; no "!" right after a number.
No bank figure. Lines are written scene:line, counted from 0. Pause scenes: PauseCard over the question card, countdown 5.

## Not on screen early
- 12 and the recipe: sol1-recipe. Any other of the seven numbers: not before its own line. No running count.
- 7 as the count or lit C: sol1-list:6 (on :5 "1 + 4 + 2 = ?"). The prime 7 on sol1-list:0 is part of "x 7", not green.
- Variant numbers on their own lines; 5 as the count only at variant-answer:6.

## Scenes
- intro:0 a club door "6 factors", sign "under 50", blank number cards queueing.
- question: :0 name; :1 chip "AMC 8-style"; :2 prompt card, "less than 50" and "exactly 6" marked; :3 choices.
- asked: :0 10 with chips 1 2 5 10, badge 4; :1 goal pill "1 to 49, exactly 6".
- sol1-recipe (parent's sol1-recipe with 12): :0 chips 1 2 3 4 6 12, badge 6; :1 12 = 2 x 2 x 3; :2 columns "no 2, one 2, two 2s": 1 2 4; :3 second row, times 3: 3 6 12, "3 x 2 = 6"; :4 recipe card with 2^2 x 3^1.
- sol1-shapes (parent's shape cards, two instead of three): :0 cards 6 and 3 x 2; :1 p^5, 2^5 = 32 green; :2 3^5 = 243 red; :3 p^2 x q.
- sol1-list: :0 2^2 = 4, then 12 20 28 44; :1 4 x 13 = 52 red; :2 3^2 = 9, then 18 45, 9 x 7 red; :3 5^2 x 2 = 50 red, "not less than 50"; :4 7^2 x 2 red; :5 1 + 4 + 2 = ?; :6 REVEAL 7 chips in a row, badge C, chime.
- sol2 (parent's table odd / 2 x odd / 4 x odd / 8 x / 16 x / 32 x): :0 row "odd": 9 x 5 = 45 green, 63 red; :1 "2 x odd": 2 x 9 = 18, 2 x 25 = 50 red; :2 "4 x odd": 12 20 28 44; :3 "8 x" and "16 x" crossed, "x 4", "x 5"; :4 32; 1 + 1 + 4 + 1 = 7; :5 "When?" card.
- traps: :0 B, 32 fades, 6 left; :1 A, 18 and 45 fade, 5 left; :2 D, 50 slips in, red; :3 E, p^2 x q with q = p; :4 8 and 27, badge 4 each, red.
- variant:0 card "less than 200, exactly 10 factors". No choices.
- variant-answer: :0 cards 10 and 5 x 2, p^9 >= 512 red; :1 p^4 x q; :2 2^4 = 16, then 48 80 112 176; :3 16 x 13 = 208 red; :4 3^4 = 81, 81 x 2 = 162, 81 x 5 red; :5 5^4 = 625 red, "4 + 1 = ?"; :6 REVEAL 5, chime.
- recap: :0 card "6 = 6, or 3 x 2" with the shapes; :1 SignOff "Happy factoring!".

## Traps
- A 5: never squares the 3, losing 18 and 45. B 6: forgets p^5, losing 32 (bank note). D 8: lets in 50. E 9: lets the two primes match, adding 8 and 27 (4 factors each).

**Thumb:** chip "AMC 8 Practice", hook "Who gets in?", figure: a "?" card with six blank factor chips at a door. None of the seven numbers, no 7.
