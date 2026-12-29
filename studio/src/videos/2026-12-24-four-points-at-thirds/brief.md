# Builder brief: 2026-12-24-four-points-at-thirds

Question `amc_practice_amc8_geometry_template:c1-348`. Answer **25** (index 2). Variant (fourths, area 64) answer **40**.
NEAR `2026-11-17-parallelogram-inner-quad` (there the lines run corner to point; here the four points are joined). Nothing is reused.

Prompt: Parallelogram \(ABCD\) has area \(45\). Points \(E\), \(F\), \(G\), \(H\) are on sides \(AB\), \(BC\), \(CD\), \(DA\) with \(AE = \frac{1}{3}AB\), \(BF = \frac{1}{3}BC\), \(CG = \frac{1}{3}CD\) and \(DH = \frac{1}{3}DA\). What is the area of the shaded shape \(EFGH\)?
Choices: 15, 20, 25, 30, 35.

## Rules for every scene
- Point letters collide with choice letters: the choice row shows VALUES ONLY, no A to E on the chips. The voice names a choice by its value.
- New numbers appear on the line that says them. Maths at least 48 px. Wrong choices red #ef4343, right answer #21c45d, shaded area #0cc281, helper lines #7b61ff.
- Reveal: green tick on the right chip, one strong beat, soft chime at the end of the line. Pause cards: Countdown 5, question still visible.

## Figure
Slanted parallelogram: A bottom left, B bottom right, C top right, D top left; base 780 px, height 560 px, top shifted right 250 px.
Piece coordinates (u along AB, v along AD, sides 0 to 3): A (0,0), B (3,0), C (3,3), D (0,3), E (1,0), F (3,1), G (2,3), H (0,2).
**Before the pause (intro, question, asked, try1, Thumb): OFF-scale**, points at 1/5 of each side (reads 30.6, nearest choice 30, not 25), grey "not to scale" note, no tick marks, no grid.
At sol1 L1 the points slide to the true thirds and the note goes.

## Scenes as built (lines 1-based)
- **intro**: four dots drop onto the sides, segments join them, the inside fills green with "?". Note "not to scale".
- **question**: full card, value chips and figure from frame 0. L3 dots and letters E, F, G, H in order. L4, L5 short parts amber + card row. L6 EFGH pulses. L7 chips pulse.
- **asked**: same card and chips. L1 arrows run around the outline. L2 EFGH glows, corners grey.
- **sol1**: L1 points slide to thirds, tick marks. L2 grid. L3 45 ÷ 9 = 5, a 5 in each piece. L4 AE "1 part". L5 DH "1 part", AH "2 parts".
- **sol1b**: L1 violet box, sides 1 and 2. L2 EH red, half of 2 pieces = 1 piece, 5. L3 the other three boxes with 1 and 2. L4 4 × 5 = 20. L5 45 − 20. L6 25 in the shape, tick on the chip.
- **sol2**: L2 four tinted boxes, "8 of the 9" (green off). L3 middle green. L4 outer halves grey, inner halves green. L5 counter 1 to 5. L6 5 × 5 = 25. L7 when-card.
- **traps** (one red card per value, the value struck, never the equation): 45 ÷ 3; 4 × 5; 45 − 3 × 5 with one corner left dashed; 4 halves = 2 pieces: 10, then 45 − 10 with 1-piece boxes, then the true box of 2.
- **variant**: less slanted parallelogram, points at 2/5, note. No grid.
- **variant-sol**: points slide to fourths, 4 by 4 grid. L2 box 1 by 3. L3 corners C and D slide into the boxes at A and B (two full boxes, 6 pieces), then back. L4 16 − 6 = 10, 10 × 4. L5 40.
- **recap**: thirds and fourths figures side by side, grids on "draw the grid"; L2 half a box, then SignOff.

## Traps
15 one third of the whole; 20 the four corners; 30 only three corners removed; 35 corners counted as half of one piece.

## Not on screen too early
Grid and ticks before sol1 L1; 5 before sol1 L3; 25 (except its chip) before sol1b L6; the variant's grid, 10 and 40 before their lines.

## Thumb
Chip "AMC 8 Practice". Hook "How Much Is Green?". Pre-pause off-scale figure, green EFGH, label 45. No grid, no answer.
