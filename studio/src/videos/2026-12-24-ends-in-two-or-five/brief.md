# Build brief: 2026-12-24-ends-in-two-or-five

App-only AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-627` (Level 4). NEAR: new script and new scenes; nearest video `2026-11-29-skipped-zero-counts`. Topic only (end zeros). Same scene style as `2026-12-24-nora-skips-fours` (2 and 5 chips), none of its numbers.
Answer **12 (choice C, index 2)**. Variant answer **6**. `narration.json` + `verify.py` are the contract.
Lines per scene: intro 1 / question 4 / asked 2 / try1 1 / sol1-fives 7 / sol1-twos 4 / sol2 6 / traps 6 / variant 2 / try2 1 / variant-answer 6 / recap 3. L1 = first line of a scene.

Prompt (verbatim on the question card): "Ava multiplies every whole number from \(1\) to \(100\) whose last digit is \(2\) or \(5\). How many zeros are at the end of the product?"
Choices: A 10, B 11, C 12, D 19, E 22.

## Global
- Question card and the 5 choices on screen from question L1. Shown == said. Maths at least 48 px, `\dfrac`, one equation per row, no chained false equations.
- The answer number appears only on its reveal line (chime at the line's end), except in the choice row; the line before it ends in an empty box. Same for the variant.
- No "Vantee" wordmark except `<SignOff>` on the last recap line. Traps red #ef4343, correct green #21c45d.
- try1 / try2: `<PauseCard>`, countdown 5, question (or variant card) still visible.

## Figure
Number tiles in ten rows of two: 2 5 / 12 15 / 22 25 / ... / 92 95. Factor chips: 2 = blue, 5 = amber #f5a524; a joined pair = green "10".

## Not on screen before
Any 2 or 5 chip before sol1-fives L1; double chips on 25 and 75 before sol1-fives L5 / L6; no running total of the fives: show "10 + 2", never the sum, before sol1-twos L4. Before the pause don't highlight 25 or 75. Variant 6 only on variant-answer L6 (show "5 + 1" on L5).

## Scenes
- intro: the 20 tiles slide together with x signs, result strip "...???". No zeros drawn.
- question: L2 number row 1-100, tiles ending in 2 or 5 light up; L3 "zeros at the end = ?"; L4 choices pulse.
- asked: L1 2, 5, 42, 95 tick; 7, 20, 50 cross; L2 blank result strip, end boxes marked "end zeros?" (no count).
- sol1-fives: L1 10 = 2 x 5; L2 pair slot; L3 the "ends in 2" column dims for fives; L4 column 5, 15, 25 ... 95, one 5 chip each, "10 numbers"; L5 25 = 5 x 5, second chip; L6 75 = 3 x 5 x 5, second chip; L7 "10 + 2 extra".
- sol1-twos: L1 column 2, 12 ... 92, one 2 chip each; L2 32 = 2 x 2 x 2 x 2 x 2, "at least 14"; L3 5 chips each grab a 2 chip, "zeros = [ ]"; L4 fills 12, choice C ticks.
- sol2: L1 brackets (2, 5), (12, 15) ... (92, 95); L2 ten green 10s; L3 spare 5 chip on 25 and on 75; L4 32 shows four spare 2 chips, two of them move; L5 10 + 2 = 12; L6 "When to use it" pill.
- traps: L1 A: second chips of 25 and 75 struck; L2 B: only 75's struck; L3 D: 2 column, 10 + 9 (12 has one extra, 32 four, 52 one, 72 two, 92 one); L4 lonely 2 chips; L5 E: 20 + 2; L6 2 column with "no 5".
- variant: tiles 4 5 / 14 15 / ... / 44 45, name Ben. variant-answer: L1 5 column; L2 25 gets a second chip; L3 4 column; L4 chips 2, 1, 3, 1, 2, "nine 2s"; L5 5 + 1, "[ ]"; L6 6.
- recap: L1 pair slot; L2 25 = 5 x 5; L3 SignOff "See you soon!".

## Traps (one line each)
A 10: no extra fives (bank note). B 11: 25's extra only (bank note). D 19: counts the twos (bank note). E 22: all 20 numbers + 2 extras (ours).

## Thumb
Hook "Ava's Giant Product". Figure: tiles 2, 5, 12, 15, 22 with x signs and "...???". No chips, no zeros, no pair brackets.
