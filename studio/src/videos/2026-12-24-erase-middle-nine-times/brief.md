# Build brief: 2026-12-24-erase-middle-nine-times
Question `amc_practice_amc8_number_theory_template:c1-741` (AMC 8, Level 4). Answer **4 (choice C, index 2)**. Variant answer **45**.
Nearest video: `2026-12-14-nineteen-times-digit-sum` (place-value equation, same look for sol2). Also near: `2026-12-24-erase-hundreds-one-fifth` (erases the FIRST digit).

Contract: `narration.json` + `verify.py`. Line numbers are 1-based per scene. Shown = said: each new number appears with its line and stays on screen >= 2 s.
try1 / try2: standard pause card, `<Countdown seconds={5}>`, question (try1: with choices) still visible. Never write "mod" on screen.
Colours: primary #0cc281, secondary #7b61ff, traps #ef4343, correct #21c45d. KaTeX rows >= 56 px, one idea per row, never `\tfrac`.
No labelled lengths or areas in this video (digit tiles and rows only), so nothing needs off-scale drawing.

Prompt (verbatim): "Erasing the middle digit of \(135\) leaves \(15\), and \(135 = 9 \times 15\). How many three-digit numbers, including \(135\), are \(9\) times the number left after erasing the middle digit?"
Choices A–E: 1, 3, 4, 5, 9

## Figure
None in the bank. Running visual: three digit tiles; the middle one is rubbed out by an eraser and the outer two slide together.

## Scenes
- intro: tiles 1 3 5, eraser over the 3 → 1 5. question: prompt card with choices on L1; L2 `135 = 9 \times 15`; L4 pulses 135, then each choice.
- asked: L1 tiles 2 3 4 → 2 4. L2 `9 \times 24 = 216`, 234 ✗.
- sol1-last: L1 label "short number" under the two tiles. L2 end tiles of long and short joined by lines. L3–L5 digit table d → 9 × d: 1→9, 2→18, 3→27, 4→36, 6→54, 7→63, 8→72, 9→81 (red); 5→45 and 0→0 (green).
- sol1-first: L1 `9k = 10k - k` with "k = short number" (or in words). L2 `200 - 20 = 180`, tag "below 200" (180 may show unspoken). L3 ending 0 ✗. L4 `150 - 15 = 135` ✓. L5 `250 - 25 = 225` ✓. L6 35 → 315 ✓, 45 → 405 ✓. L7 `550 - 55 = 495`, tag "below 500" ✗. L8 65, 75, 85, 95 greyed. L9 "4 numbers", choice C ✓.
- sol2: L1 tiles a b c. L2 `100a + 10b + c` and `10a + c`. L3 `90a + 9c`, then the two set equal. L4 `10a + 10b = 8c`, new row `5a + 5b = 4c`. L5 c = 0 ✗, c = 5. L6 `a + b = 4`, a = 1, 2, 3, 4 with 135, 225, 315, 405.
- traps: L1 B card, 405 dimmed, then ✓. L2 A card, 135 alone. L3 D card `9 \times 55 = 495`. L4 eraser: 4 9 5 → 4 5 ≠ 55. L5 E card: 15, 25, … 95.
- variant card: `132 = 11 \times 12` as the example. variant-answer: L1 `110a + 11c`. L2 `10b = 10a + 10c`. L3 `b = a + c`, "≤ 9". L4 a = 1: c = 0–8 (9); a = 2: 8. L5 staircase 9, 8, … 1. L6 "45 numbers".
- recap: two place-value rows; eraser. SignOff text "Happy hunting!".

## Not before
225, 315, 405 before sol1-first L5–L6; "last digit 5" before sol1-last L6; 4 as the COUNT before sol1-first L9 (choice row excepted); `b = a + c` before variant-answer L3; 45 as a count before variant-answer L6 (45 as the short number is fine).

## Traps
A 1: stopped at 135. B 3: no zero allowed in the middle, drops 405 (bank note). D 5: let in 495. E 9: counted every two-digit number ending in 5 (15 to 95).

## Thumb
Hook "Rub Out The 3". Tiles 1 3 5 with an eraser over the 3 and "15" below. None of the other solutions, no count.
