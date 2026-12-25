# Build brief: 2026-12-24-double-angle-bigger-third

AMC 8-style explainer, `amc_practice_amc8_mock_test_template:c2-256` (difficulty 4). Answer **35** (choice C, index 2). Variant answer **25**.
Nearest video: `2026-11-17-acute-triangle-6-8` (NEAR: format only; build new scenes). Line numbers are 1-based within a scene.

Prompt (verbatim): "Two angles of a triangle measure \(x^\circ\) and \(2x^\circ\), where \(x\) is a whole number. The third angle is larger than both of them. How many values of \(x\) are possible?"
Choices (in order): A 30, B 34, C 35, D 36, E 59

## Scenes
- intro / question / asked: triangle, base (560,700)-(1360,700), left angle drawn 22 degrees (label x°, violet), right angle drawn 44 degrees (label 2x°, green), top angle 114 degrees (label "?", orange), small note "not to scale". Card + 5 chips by question L2-L4. asked L1: small second triangle 10°, 20°; L2: "third = biggest" (don't show 150).
- sol1-third: L1 the three corners slide together on a straight line, 180°. L2 "x + 2x = 3x". L3 "third = 180 - 3x". L4 "180 - 3x > 2x".
- sol1-limit: two bars, green 2x and orange third. L1 60 and 90, x = 30. L2 +2 and -3 arrows. L3 bracket "gap 30", "-5 each step". L4 bars meet at 72 and 72, x = 36. L5 "x < 36". L6 triangle 1°, 2°, 177°.
- sol1-answer: L1 number line, dots from 1, open circle at 36, no count and no label on the last dot; L2 "35"; L3 tick on chip C, triangle 35-70-75.
- sol2: half-turn (180°) fan. L1 one violet wedge, two green. L2 two orange wedges make 5 equal wedges. L3 "180 / 5 = 36". L4 orange region widens, the others narrow. L5 "1 to 35".
- traps: L1 chip D (36): 36-72-72 with "=".
  - L2 chip B (34): dot at 1 left out.
  - L3-4 chip E (59): 59-118-3.
  - L5-6 chip A (30): 30-60-90, then 31-62-87.
- variant: redraw the triangle, same base, left angle 17 degrees (label x°), right angle 51 degrees (label 3x°), top 112 degrees ("?"); do not relabel the 22 / 44 triangle. variant-answer: L1-2 seven wedges, "7x < 180"; L3 "7 x 26 = 182" crossed; L4 "175"; L5 "25"; L6 triangle 25-75-80.
- try1 / try2: pause card, question (or variant) still visible, `<Countdown seconds={5}>`.
- recap: one card per line; last line = `<SignOff text="Sketch a triangle with one angle double another. See you at the next one!" />`.

## Not on screen too early
- 35 or a tick on C before sol1-answer L2. 36, 72, "five parts" or "180 - 3x" before their lines in the solutions.
- Variant: 25 not before variant-answer L5 (L4 shows only 175).
- Shown = said: a number appears on the line that speaks it. Numbers at least 48 px, KaTeX at least 56 px. Traps red `#ef4343`, answers green `#21c45d`.

## Thumb
Hook **"Who Stays on Top?"** ("Top?" in red) pointing at the top angle; the triangle with x° and 2x°. Chip "AMC 8 Practice". No answer, no choices.
