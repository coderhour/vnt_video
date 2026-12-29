# 2026-12-24-four-zero-factorials-sum (amc_practice_amc8_number_theory_template:c1-631)
**Answer:** 110, choice C (index 2): n = 20, 21, 22, 23, 24. **Variant** (exactly 8 zeros): 185 (n = 35 to 39).
**Parent:** none (NEAR). Sibling 2026-12-24-factorial-five-zeros counts the n for 5 zeros; its sol1-fives and sol1-grow visuals fit here (five lines are word for word the same).

**Prompt (verbatim):** Here \(n!\) means \(1 \cdot 2 \cdot 3 \cdots n\). What is the sum of all positive integers \(n\) such that \(n!\) ends in exactly \(4\) zeros?
**Choices:** A 90, B 100, C 110, D 114, E 120

Colours: works green #0cc281, cards / variant violet #7b61ff, fails / traps red #ef4343. Fractions, roots and powers as real maths; no "!" right after an answer number.
No bank figure and nothing drawn to scale. Lines are written scene:line, counted from 0. Pause scenes: PauseCard over the question card, countdown 5.
"fives" = violet coins marked 5; a counter "zeros at the end". Number tiles 1 to 25 in rows of five, so each row ends in a multiple of 5 with its coin(s).
Figure on the question card: n! = ???0000 (8 zeros in the variant); on asked and the pause: 6! = 720 and "add the n, not the n!".

## Not on screen early
- Before the pause: only 6! = 720; no 20 to 24, no 25, no list length.
- 20 -> 4 zeros: sol1-grow:2. 25 = 5 x 5: sol1-grow:4. "88 + 22 = ?": sol1-sum:2. 110 as the answer and lit C: sol1-sum:3.
- 5! = 120 is never shown: it would look like choice E.
- Variant: 35 at variant-answer:0, "5 x 37 = ?" at :3, 185 at :4.

## Scenes
- intro:0 a sum strip "? + ? + ..." with one tile falling out; no number of tiles readable.
- question: :0 name; :1 n! = 1 x 2 x 3 x ... x n; :2, :3 prompt card, "sum" then "exactly 4 zeros" marked; :4 choices.
- asked: :0 6! = 720, the end 0 marked; :1 "add the n, not the n!".
- sol1-fives: :0 0 <- 10 = 2 x 5; :1 1 to 10 twice, evens lit, then multiples of 5; :2 one 5 coin -> one zero.
- sol1-grow: :0 tiles 1 to 4, counter 0; :1 5, 10, 15, 20 each drop a coin, counter 1, 2, 3, 4; :2 tile 20 lit "first"; :3 21 to 24 lit, counter stays 4; :4 25 drops TWO coins; :5 counter 4 -> 6, "it never goes back down".
- sol1-sum: :0 five lit tiles 20 to 24; :1 arcs 20 + 24 = 44 and 21 + 23 = 44; :2 44 + 44 = 88, 88 + 22 = ?; :3 REVEAL 110, badge C, chime.
- sol2: :0 n / 5 rounded down; :1 band 20 to 24; :2 25 and on, "at least 6"; :3 five stacks (20 plus +1 blocks) levelled to 22, each block moving up, across, then down; :4 5 x 22 = 110; :5 "When?" card, "past 24: count the extra fives, too", 25 = 5 x 5 with two coins.
- traps: :0 A, tile 20 missing, 21 + 22 + 23 + 24 = 90; :1 tile 20 with its coin; :2 B, 5 x 20 = 100; :3 E, 5 x 24 = 120; :4 the middle tile 22 lit; :5 D, number line 110 to 115, 114 between 5 x 22 and 5 x 23; :6 first and last tile lit, card "include them both".
- variant:0, :1 question card. No choices.
- variant-answer: :0 25 -> 6, 30 -> 7, 35 -> 8; :1 36 to 39 grey, 40 -> 9; :2 band 35 to 39, 37 lit; :3 5 x 37 = ?; :4 REVEAL 185, chime.
- recap: :0 staircase of dots, one per n; :1 one flat step, both ends marked; :2 SignOff "See you next time!".

## Traps (no bank notes)
- A 90: leaves out 20. B 100: 5 x 20. D 114: no natural slip; not a multiple of 5. E 120: 5 x 24.

**Thumb:** chip "AMC 8 Practice", hook "Catch them all", figure: "n! = ...0000" with a sum strip "? + ? + ...". No 20 to 24, no 110.
