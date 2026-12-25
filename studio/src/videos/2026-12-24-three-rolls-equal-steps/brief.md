# 2026-12-24-three-rolls-equal-steps (amc_practice_amc8_mock_test_template:c2-750)
**Answer:** 1/12, choice C (index 2): 18 of 216. **Variant** (spinner 1 to 5, three spins): 13/125.
**Parent:** none (NEAR). 2026-10-30-middle-die and 2026-11-18-dice-equal-steps use sorted / reordered dice; here the ORDER ROLLED is fixed. All scenes new.

**Prompt (verbatim):** A fair six-sided die is rolled three times. What is the probability that the three numbers, in the order rolled, form an arithmetic sequence? (A sequence like \(4, 4, 4\) counts.)
**Choices:** A \(\frac{1}{36}\), B \(\frac{1}{18}\), C \(\frac{1}{12}\), D \(\frac{1}{9}\), E \(\frac{1}{6}\)

Colours: works green #0cc281, cards / variant violet #7b61ff, fails / traps red #ef4343. Fractions, roots and powers as real maths; no "!" right after an answer number.
No bank figure and nothing drawn to scale. Lines are written scene:line, counted from 0. Pause scenes: PauseCard over the question card, countdown 5.
Three dice always sit in slots "1st, 2nd, 3rd" and never swap slots. Step arrows arc between them.

## Not on screen early
- Before the pause: no falling sequence, no count, no 216, no "halfway".
- 18 as a count: sol1-answer:0. 1/12 and lit C: sol1-answer:2. (B's 1/18 is only a choice chip until traps:1.)
- Variant: 9 at variant-answer:1, 4 at :2, "9 + 4 over 125" at :3, 13/125 at :4.

## Scenes
- intro:0 one die rolls into three slots, faces blurred, two "?" step arrows.
- question: :0 name; :1 to :3 prompt card, "in the order rolled" marked on :2, dice 4 4 4 on :3; :4 choices.
- asked: :0 dice 1 3 5, arrows +2 +2, green; :1 dice 3 1 5, arrows -2 +4, red.
- sol1-total: :0 6 x 6 x 6 = 216; :1 empty table with a "step" column.
- sol1-list: :0 row step 0, 111 to 666, "6"; :1 row +1: 123, 234, 345, 456, "4"; :2 row +2: 135, 246, "2"; :3 1 4 7 with 7 crossed; :4 dice 6 4 2, arrows -2 -2; :5 up rows mirror into rows -1 (321, 432, 543, 654) and -2 (531, 642), "4 + 2 = 6 up, 6 down".
- sol1-answer: :0 6 + 6 + 6 = 18; :1 18/216, both divided by 18, "= ?"; :2 REVEAL 1/12, badge C, chime.
- sol2: :0 ends lit, middle empty on a number line; :1 2 and 6 give 4 (green), 2 and 5 give 3 1/2 (red); :2 "both odd or both even"; :3 6 x 6 grid of (first, last), 3 cells lit in each row (checkerboard); :4 6 x 3 = 18 lit cells, each with its middle number; :5 "When?" card.
- traps: :0 A, step 0 row, 6/216; :1 B, falling rows missing, 12/216; :2 D, 24/216 against 18; :3 E, all 36 cells lit, 36/216; :4 the 18 mixed cells turn red; :5 card "up, down, the same".
- variant: :0 spinner with 5 equal parts, 1 to 5; :1 question card. No choices.
- variant-answer: :0 5 x 5 x 5 = 125; :1 ends 1, 3, 5: 3 x 3 = 9; :2 ends 2, 4: 2 x 2 = 4; :3 (9 + 4)/125 = ?; :4 REVEAL 13/125, chime; :5 5 + 4 + 4 = 13 (up: 123, 234, 345, 135).
- recap: :0 ends -> middle; :1 odd-odd, even-even; :2 SignOff "See you next time!".

## Traps
- A 1/36: only 4 4 4 type (bank note). B 1/18: no falling lists. D 1/9: no natural slip, needs 24 outcomes. E 1/6: every pair of ends, 36 (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Do they match?", figure: three dice 2, 4, ? with two arc arrows. No 18, no 1/12.
