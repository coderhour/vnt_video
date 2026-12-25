# Builder brief: 2026-12-24-tilted-triangle-in-twelve

Question `amc_practice_amc8_geometry_template:c1-535`. Answer **12√3** (index 1). Variant (side 8, short parts 2) answer **7√3**.
NEAR `2026-12-22-forty-five-in-square` (another shape and method). Nothing is reused.

Prompt: Triangle \(ABC\) is equilateral with side length \(12\). Points \(D\), \(E\) and \(F\) are on sides \(AB\), \(BC\) and \(CA\) with \(AD = BE = CF = 4\). What is the area of triangle \(DEF\)?
Choices: 4√3, 12√3, 16√3, 24√3, 36√3.

## Rules for every scene
- Point letters collide with choice letters: the choice row shows VALUES ONLY, no A to E on the chips. The voice names a choice by its value.
- New numbers appear on the line that says them. Maths at least 48 px. Wrong choices red #ef4343, right answer #21c45d, shaded area #0cc281, helper lines #7b61ff.
- Reveal: green tick on the right chip, one strong beat, soft chime at the end of the line. Pause cards: Countdown 5, question still visible.

## Figure
A top, B bottom left, C bottom right, side about 720 px. True points: D 1/3 of the way from A to B, E 1/3 from B to C, F 1/3 from C to A. DE is then vertical.
**Before the pause (intro, question, asked, try1, Thumb): OFF-scale**, points at 1/5 of each side, labels 4, 4, 4 on the short parts and 12 beside AB, grey "not to scale" note.
(By the side 12 it reads 18.7√3, nearest 16√3; by the label 4 it reads 52√3, nearest 36√3.) At sol1 L1 the points slide to the true thirds, the note goes.

## Scenes (lines 1-based)
- **intro**: big triangle; the inner one turns and grows until its corners touch the sides. No numbers.
- **question**: card and figure. L2 the three sides, 12. L3 dots D, E, F. L4 the three 4s, then DEF fills green. L5 chips.
- **asked**: L1 60° arcs at A, B, C. L2 short parts, then DEF pulse.
- **sol1**: L1 ticks every 4. L2 tile lines, rows 1, 3, 5, count 9. L3 corner ADF red, AD = 4. L4 AF = 12 − 4 = 8. L5 dot M at the middle of AF, triangle ADM lit.
- **sol1b**: L1 triangle DMF lit in a second tint, MF = 4 = AM, one dashed height from D to line AF. L2 "corner = 2 small triangles". L3 corners B and C light up, 4 and 8 on each, 60° arcs. L4 6 of 9, then 3/9 = 1/3. (DEF does not follow the tile lines: show the count, don't pretend whole tiles.)
- **sol1c**: plain ABC. L1 dashed height, halves with base 6. L2 12² − 6² = 144 − 36 = 108. L3 108 = 36 × 3, height 6√3. L4 ½ × 12 × 6√3 = 36√3, then "1/3 of 36√3 =" with an empty slot. L5 12√3, tick.
- **sol2**: L1 side-8 triangle in corner A (A, F, and the point N on AB with AN = 8), purple. L2 AD = DN ticks, right angle at D. L3 8² − 4² = 64 − 16 = 48. L4 equal ticks on DE, EF, FD. L5 DEF and ABC side by side, "areas compare like side²". L6 48/144 = 1/3, 12√3. L7 when-card.
- **traps** (one red card per value): L1 36√3 all of ABC. L2 24√3 three corners. L3 16√3 "sides of 8?". L4 triangle ADF, right angle at D, AF = 8 the longest. L5 4√3 on side FD, (4√3)² = 48, "length, not area".
- **variant**: triangle of side 8, short parts 2, points drawn at 2/5 (off-scale, note).
- **variant-sol**: true quarters. L1 ticks every 2, rows 1, 3, 5, 7 = 16. L2 corner ADF, AF cut in three equal bases, segments from D. L3 one matches a tile, "3 per corner". L4 3 × 3 = 9, 16 − 9 = 7. L5 small tile, side 2, height² = 4 − 1 = 3, area √3. L6 7√3.
- **recap**: L1 main figure, corners fade out. L2 SignOff, text "Bye for now!".

## Traps
4√3 a side length of DEF; 16√3 DEF given sides of 8; 24√3 the three corners; 36√3 the whole triangle.

## Not on screen too early
Tiles, M, right angle at D before their lines; 1/3 before sol1b L4; 12√3 (except its chip) before sol1c L5; 7 and 7√3 of the variant before their lines.

## Thumb
Chip "AMC 8 Practice". Hook "How Big Inside?". Pre-pause off-scale figure, green DEF, labels 12 and 4. No tiles, no answer.
