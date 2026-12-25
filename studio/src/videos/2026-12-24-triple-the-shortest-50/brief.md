# Build brief: 2026-12-24-triple-the-shortest-50

AMC 8-style explainer, `amc_practice_amc8_geometry_template:c1-570` (difficulty 4). Answer **8** (choice D, index 3). Variant answer **9**.
Nearest video: `2026-11-18-isosceles-perimeter-20` (NEAR: format only; build new scenes). Line numbers are 1-based within a scene.

Prompt (verbatim): "A triangle has whole-number side lengths and a perimeter of \(50\). Its longest side is exactly \(3\) times its shortest side. What is its shortest side?"
Choices (in order): A 5, B 6, C 7, D 8, E 10

## Scenes
- intro / question / asked: triangle, longest side = base 690 px, shortest 300 px (violet), middle 510 px (green): base (610,700)-(1300,700), apex above. Off-scale (1 : 1.7 : 2.3). Labels: shortest "?", longest "3 x shortest", pill "perimeter 50"; no lengths. Card + 5 chips by question L2-L4. asked: rows "shortest", "longest = 3 x shortest", "middle = the rest of 50".
- sol1-rules: two check chips, "middle is not longer than longest", "shorter two > longest".
- sol1-test: table shortest / longest / middle / checks. L1 5, 15, 30 red. L2 6, 18, 26. L3 row 6 gets its cross, then 7, 21, 22 red. L4 9, 27, 14. L5 two sticks 9 and 14 fall short over base 27, "23 < 27". L6 arrow down, red. Leave an EMPTY row between 7 and 9 (header blank).
- sol1-answer: L2 the empty row fills with 8; L3 24, 18, "26 > 24", tick on chip D.
- sol2: bars of equal parts. L1 one part, three parts. L2 middle bar stretched to 3 parts, "at most 7 parts". L3 "7 x 7 = 49". L4 middle bar shrunk to 2 parts lies flat, "more than 6 parts". L5 "6 x 9 = 54". L6 number line, 7 and 9 open circles, 8 filled.
- traps: L1-2 chip E (10): bars 1, 1, 3; sticks 10, 10 over base 30.
  - L3-4 chip C (7): triangle 7-21-22, 22 circled "longest".
  - L5-6 chips A and B: 5-15-30 and 6-18-26 with gaps.
- variant: same triangle, pill "perimeter 60". variant-answer: L1 "7 x 8 = 56"; L2 "6 x 10 = 60"; L3 number line 8 to 10 open; L4 "9"; L5 triangle 9-24-27.
- try1 / try2: pause card, question (or variant) still visible, `<Countdown seconds={5}>`.
- recap: one card per line; last line = `<SignOff text="Now make up a perimeter of your own and test it. Happy building!" />`.

## Not on screen too early
- 8 as the shortest side, 18-24 as its sides, or a tick on D before sol1-answer L2. The blank row must not show its number.
- Variant: 9 as the answer not before variant-answer L4.
- Shown = said: a number appears on the line that speaks it. Numbers at least 48 px, KaTeX at least 56 px. Traps red `#ef4343`, answers green `#21c45d`.

## Thumb
Hook **"Will It Close?"** ("Close?" in red); a long base "3 x" with a short stick and a "?" stick not quite meeting. Chip "AMC 8 Practice". No answer, no choices.
