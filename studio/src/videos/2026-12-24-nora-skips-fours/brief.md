# Build brief: 2026-12-24-nora-skips-fours

App-only AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-618` (Level 4). NEAR: new script and new scenes; nearest video by topic `2026-12-24-factorial-zero-counts-100` (style only, none of its numbers).
Answer **6** (choice C, index 2). Variant answer **8**. `narration.json` + `verify.py` are the contract.
Lines per scene: intro 1 / question 4 / asked 2 / try1 1 / sol1-twos 5 / sol1-fives 6 / sol2 7 / traps 5 / variant 2 / try2 1 / variant-answer 4 / recap 3. L1 = first line of a scene.

Prompt (verbatim on the question card): "Nora multiplies all the whole numbers from \(1\) to \(30\) except the multiples of \(4\). How many zeros are at the end of her product?"
Choices: A 4, B 5, C 6, D 7, E 8.

## Global
- Question card and the 5 choices on screen from question L1. Shown == said. Numbers at least 48 px, one equation per row, no chained false equations.
- The answer number appears only on its reveal line (with the chime), except in the choice row; the line before it ends in an empty box. Same for the variant.
- No "Vantee" wordmark except `<SignOff>` on the last recap line. Traps red #ef4343, correct green #21c45d.
- try1 / try2: `<PauseCard>`, countdown 5, question (or variant card) still visible.

## Figure
Number tiles 1-30, 10 per row; multiples of 4 greyed with a slash. Factor chips: 2 = blue, 5 = amber #f5a524; a joined pair = green "10".

## Not on screen before
Any 2 or 5 chip, or highlighted multiple of 5, before sol1-twos L2; the five-count as a number before sol1-fives L6 (chips may stack, no counter); sol2's 7 before sol2 L2; variant 8 before variant-answer L4 (the main question's 8 twos are fine earlier).

## Scenes
- intro: 1 x 2 x 3 x 5 x 6 x 7 x ... with the 4 bouncing out, result strip "...???". No zeros drawn.
- question: L2 tiles 1-30, multiples of 4 fade; L3 "zeros at the end = ?"; L4 choices pulse.
- asked: L1 4, 8, 12, 16, 20, 24, 28 pulse as said, then stay grey; L2 example strip of blank boxes with the end boxes marked "end zeros?" (no count).
- sol1-twos: L2 10 = 2 x 5; L3 pair slot "2 + 5 -> one zero"; L4 tiles 2, 6, 10, ... 30 light blue, "8 numbers"; L5 each drops one 2 chip: eight 2 chips.
- sol1-fives: L1 tiles 5, 10, 15, 25, 30 light amber; L2 the grey 20 shakes; L3 25 = 5 x 5, two chips; L4 five tiles, 25 with "x2"; L5 5 chips pair with 2 chips, "zeros = [ ]"; L6 fills 6, choice C ticks, two 2 chips are left over.
- sol2: L1 all 30 tiles back; L2 six multiples of 5 + one extra from 25: 6 + 1 = 7; L3 grey out multiples of 4, 20 = 4 x 5 loses one chip; L4 7 - 1 = 6; L5 eight 2 chips; L6 six pairs, 6; L7 "When to use it" pill.
- traps: L1 A: the five tiles 5, 10, 15, 25, 30 > 4; L2 B: 25 with one chip struck; L3 D: 20 put back, 6 + 1 = 7; L4 E: eight 2 chips; L5 six pairs, two lonely 2 chips.
- variant: tiles 1-45, multiples of 4 grey, name Omar. variant-answer: L1 2, 6, 10, ... 42, "11 twos"; L2 5, 10, 15, 25, 30, 35, 45 light, 20 and 40 grey; L3 7 numbers + 1 extra, "zeros = [ ]"; L4 8.
- recap: L1 pair slot; L2 25 with two chips, 20 with a slash; L3 SignOff "Hunt for tens!".

## Traps (one line each)
A 4: fewer than the five numbers that bring a five. B 5: one five from 25 (bank note). D 7: 20 not skipped. E 8: counts the twos.

## Thumb
Hook "Nora Skips Fours". Figure: tiles 1-12 with 4, 8, 12 slashed and "...???" after the product; no 2 x 5 pair, no zeros counted.

## As built
- Tiles 1-30 (10 per row; variant 1-45, 15 per row), multiples of 4 slashed grey; chip rows (8 blue 2s above, 6 amber 5s below, green bars = pairs) in sol1-fives, sol2 and traps.
- sol1-fives: the "x2" pill sits under tile 25; "zeros = [ ]" box on the right fills with 6 on L6, then a "Choice C ✓" pill (no choice row there).
- traps: each card has its own header chips (letter + struck value); D shows 7 amber chips + tile 20 put back; E shows 8 twos and a lone 2 with a ghost 5.
- variant-answer: blue (twos) tiles end when the fives start; "zeros = [ ]" fills with 8 on the last line.
- After review: try2 uses try1's 10-per-row tiles (five rows), question card at the top, "Your turn!" pill above the countdown. Trap headers are a red letter + white chip with a red strike; B strikes the second of two 5 chips, the equation stays whole. Each trap card stays until the next choice's letter is said.
