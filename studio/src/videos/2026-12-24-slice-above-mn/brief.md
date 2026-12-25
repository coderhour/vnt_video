# Build brief: 2026-12-24-slice-above-mn
Question `amc_practice_amc8_geometry_template:c1-337`. Answer **42** (index 1). Variant (8 and 20, area 112, part below) **68**. New script (NEAR; format from 2026-11-29-corner-to-midpoint-cut).

Prompt (verbatim): "Trapezoid \(ABCD\) has \(AB\) parallel to \(DC\), \(AB = 26\), \(DC = 10\), and area \(108\). \(M\) and \(N\) are the midpoints of \(AD\) and \(BC\). What is the area of the shaded part above \(MN\)?"
Choices in order: 36, 42, 48, 54, 66.

## Rules for every scene
- The figure uses letters, so the choice chips show VALUES only (no A-E labels anywhere). The narration names choices by value.
- Badge "AMC 8-style · Level 4". Prompt card and choice row are on screen from question L1 ("Hi, I'm Vantee.").
- Shown == said: a new number appears on the line that says it. Numbers at least 48 px, KaTeX rows at least 56 px, fractions with \dfrac.
- Lead-in lines before a reveal show the sum WITHOUT its result; the result lands on the reveal line, chime at the line's end.
- Traps: red #ef4343 card per wrong value, voiced card bright, others dim. Correct: #21c45d. Line numbers are 1-based in each scene.

## Figures (px, y down)
OFF-SCALE figure for intro, question, asked, try1: A (170,740), B (950,740), C (780,480), D (360,480), M (265,610), N (865,610). Labels 26 under AB, 10 above DC, "Area = 108" chip, note "not to scale". Top strip DCNM pale green. Measured off this picture the strip reads about 46 (share of the whole), 74 (26 as ruler) or 38 (10 as ruler), never nearest 42 (asserted).
TRUE figure from sol1-height L1 on (short morph): 30 px per unit: A (170,700), B (950,700), C (710,520), D (410,520), M (290,610), N (830,610).
Colors: top strip green #0cc281 light, bottom strip purple #7b61ff light, MN orange #f59e0b.
Do not show before their lines: height 6 (sol1-height L3), 3 (sol1-cut L2), MN = 18 (sol1-cut L4), 14 as a width (sol1-answer L2), 42 (sol1-answer L4), 66 (traps L2), variant numbers 14, 8, 4, 17, 68 (variant-answer).

## Scenes
- intro: off-scale figure big; MN draws across, top strip pulses with "?". No numbers.
- question: figure left, card right. L2 26 and 10 glow; L3 "108", M and N pop with ticks on AD and BC; L4 strip outlined; L5 chips pulse in turn.
- asked: L1 rows "26 and 10", "whole = 108", "height = ?"; L2 strip pulses, note "not to scale" pulses.
- try1: PauseCard, 5 s, card and chips visible.
- sol1-height: L1 morph to the true shape, row "average × height". L2 (10 + 26) ÷ 2 = 18. L3 18 × height = 108, height = 6 (dashed height).
- sol1-cut: L1 M and N level at half height. L2 the 6 splits into 3 and 3. L3 a level line slides from DC down to AB, its length growing evenly (no number readout). L4 it stops at MN, "18".
- sol1-answer: L1 strip lifts out, 10 and 18 on it. L2 (10 + 18) ÷ 2 = 14, height 3. L3 "14 × 3 ="; L4 42, chip green.
- sol2: L1 both strips side by side, equal height brackets without a number. L2 14 on top strip. L3 (18 + 26) ÷ 2 = 22 on the bottom strip. L4 row 14 : 22. L5 7 : 11, bar of 18 cells, 7 green and 11 purple. L6 108 ÷ 18 = 6, 7 × 6 = 42. L7 pill "Same height? Compare widths".
- traps: L1 (54) 108 ÷ 2, both strips overlaid to show the top is narrower. L2 (66) bottom strip red. L3 (36) 10 + 26 = 36 with the word "length". L4-L5 (48) middle rectangle 10 by 6 lifted out (from x = 410 to 710), 108 − 60 = 48, the two slanted ends red.
- variant: new trapezoid, 8 on top, 20 below, "Area = 112", part below the cut shaded with "?". No height, no cut length. try2: PauseCard 5 s.
- variant-answer: L1 (8 + 20) ÷ 2 = 14 on the cut. L2 112 ÷ 14 = 8, bottom 4 tall. L3 (14 + 20) ÷ 2 = 17, "17 × 4 ="; L4 68.
- recap: L1 the cut with "average". L2 height split evenly, areas unequal. L3 SignOff "Bye for now!".

## Traps
36 adds the sides; 48 leaves only the two slanted ends; 54 halves the whole; 66 is the part below.

## Thumb
Hook "The Shaded Strip". Off-scale figure, 26 and 10 on it, strip green. No 18, no height, no 42.
