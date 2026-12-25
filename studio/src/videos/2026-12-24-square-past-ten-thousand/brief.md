# 2026-12-24-square-past-ten-thousand (amc_practice_amc8_number_theory_template:c1-274)
**Answer:** 18, choice C (index 2): 648 x 18 = 11664 = 108^2. **Variant** (75n a perfect square over 1000): 27 (75 x 27 = 2025 = 45^2).
**Parent:** none (NEAR; 2026-10-30-square-and-cube needs a square AND a cube, this one a square over a limit). One line is word for word the same.

**Prompt (verbatim):** What is the smallest positive integer \(n\) such that \(648n\) is a perfect square greater than 10000?
**Choices:** A 2, B 8, C 18, D 32, E 50

Colours: works green #0cc281, cards / variant violet #7b61ff, fails / traps red #ef4343. Fractions, roots and powers as real maths; no "!" right after an answer number.
No bank figure and nothing drawn to scale. Lines are written scene:line, counted from 0. Pause scenes: PauseCard over the question card, countdown 5.
Prime coins: 2 green, 3 violet; partners sit side by side. The size rule is a gate marked "over 10000". Squares are drawn as plain squares, all the same size (not to scale).

## Not on screen early
- Before the pause: no factorization of 648, no hint that every choice makes a square, no products.
- 2 x 9 stays "2 x 9" at sol1-size:3 and :4 (no 18). 18 as the answer and lit C: sol1-size:5.
- Variant: "3 x 9" at variant-answer:3 (no 27), 27 at :4.

## Scenes
- intro:0 "648 x ?" sliding toward an empty square frame.
- question: :0 name; :1, :2 prompt card, "smallest", "perfect square" and "greater than 10000" marked; :3 choices.
- asked: :0 9 = 3 x 3, 400 = 20 x 20; :1 two rule cards: "perfect square", "over 10000"; :2 pill "smallest n".
- sol1-primes: :0 648; :1 648 = 8 x 81, then 2 x 2 x 2 and 3 x 3 x 3 x 3; :2 "every count even"; :3 threes pair up, one 2 is alone, n brings a 2; :4 n = 2 x (a square).
- sol1-size (table n / 648n / square of): :0 2 x 1 = 2, 1296; :1 36^2, gate shut; :2 2 x 4 = 8, 5184, 72^2, gate shut; :3 2 x 9, 11664, 108^2; :4 11664 > 10000, gate opens, n = ?; :5 REVEAL 18, badge C, chime.
- sol2: :0 n = 2k^2; :1 648 x 2 = 1296 = 36^2, so 648n = 36^2 x k^2 = (36k)^2; :2 10000 = 100^2, 36k > 100; :3 k = 2: 72 (red), k = 3: 108 (green); :4 n = 2 x 3^2 = 2 x 9 = 18; :5 "When?" card.
- traps: :0 A, square rule ticked; :1 1296 < 10000, size rule crossed; :2 B, 5184 < 10000; :3 D, 2 x 16, 144^2, both ticked; :4 E, 2 x 25, 180^2, both ticked; :5 18 < 32 < 50; :6 card "square? then size".
- variant: :0, :1 question card with 75n and 1000. No choices.
- variant-answer: :0 75 = 3 x 5 x 5, n = 3 x (a square); :1 3 x 1 = 3, 225 = 15^2; :2 3 x 4 = 12, 900 = 30^2; :3 3 x 9, 2025 = 45^2, n = ?; :4 REVEAL 27, chime.
- recap: :0 "smallest number that makes a square"; :1 x 1, x 4, x 9, ... until it passes the gate; :2 SignOff "Bye for now!".

## Traps
- A 2: a square, forgets the size rule (bank note). B 8: 5184, still too small (bank note). D 32 and E 50: pass both rules, not the smallest (no slip claimed).

**Thumb:** chip "AMC 8 Practice", hook "Fill the gap", figure: "648 x ?" inside a square frame. No 18, no 36, no 108, no primes.
