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

## Scenes (lines 1-based)
- **intro**: parallelogram, four dots drop onto the sides one by one, segments join them, the inside fills green. No numbers.
- **question**: card and figure. L2 "area 45". L3 dots E, F, G, H pulse in order. L4 and L5 highlight each short part as it is said. L6 EFGH pulses. L7 chips.
- **asked**: L1 arrows run around the outline, one short part per side. L2 EFGH glows, the four corners dim.
- **sol1**: L1 tick marks at thirds. L2 grid lines, 9 pieces. L3 45 ÷ 9 = 5, a 5 in each piece. L4 AE "1 part". L5 DH "1 part", AH "2 parts".
- **sol1b**: L1 purple box u 0 to 1, v 0 to 2. L2 EH splits it, corner AEH red, "half of 2 pieces = 1 piece = 5". L3 the other three boxes flash: B u 1 to 3, v 0 to 1; C u 2 to 3, v 1 to 3; D u 0 to 2, v 2 to 3. L4 5 in each corner, 4 × 5 = 20. L5 45 − 20 = (empty slot). L6 25, tick.
- **sol2**: L1 fresh grid. L2 four boxes in four tints, "8 of 9". L3 middle piece (u 1 to 2, v 1 to 2) green. L4 each box: outer half grey, inner half green. L5 counter 1, 2, 3, 4, then 5. L6 5 × 5 = 25. L7 when-card.
- **traps** (one red card per value): L1 15 = 45 ÷ 3. L2 20, corners lit. L3 30 = 45 − 15, one corner left unlit. L4 35, one corner marked "half of 1 piece?". L5 45 − 10, then the true box of 2 pieces.
- **variant**: new parallelogram, area 64, points drawn at 2/5 (off-scale, note), label "each 1/4 of its side". No grid.
- **variant-sol**: true 4 by 4 grid. L1 64 ÷ 16 = 4. L2 corner box 1 by 3, half red. L3 two halves join into a box, twice: 6 pieces. L4 16 − 6 = 10, 10 × 4. L5 40.
- **recap**: L1 grid over the main figure. L2 SignOff, text "See you on the next grid!".

## Traps
15 one third of the whole; 20 the four corners; 30 only three corners removed; 35 corners counted as half of one piece.

## Not on screen too early
Grid and ticks before sol1 L1; 5 before sol1 L3; 25 (except its chip) before sol1b L6; the variant's grid, 10 and 40 before their lines.

## Thumb
Chip "AMC 8 Practice". Hook "How Much Is Green?". Pre-pause off-scale figure, green EFGH, label 45. No grid, no answer.
