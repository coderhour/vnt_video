# 2026-12-24-crossing-lines-abf (scene brief)

Question `amc_practice_amc8_mock_test_template:c2-439` (AMC 8-style, level 4). Relation to parent: NEAR, `2026-12-22-trapezoid-midpoint-bowtie (topic only; no scene reused)`.
Answer: **32** (index 2, choice C). Variant answer: **27**.
Prompt (verbatim): Rectangle \(ABCD\) has \(AB = 12\) and \(AD = 8\). Point \(E\) is the midpoint of \(CD\). Segments \(AE\) and \(BD\) meet at \(F\). What is the area of triangle \(ABF\)?
Choices, in order: 24, 30, 32, 36, 48. Show them as chips WITHOUT letters A-E: those letters name points here.

## Figure
Points in units, y up: A(0,0), B(12,0), C(12,8), D(0,8), E(6,8), F(4,16/3).
Until the pause ends (intro, question, asked, try1) draw it OFF scale, heights x 0.88; px, y down:
A (260, 780), B (788, 780), C (788, 470), D (260, 470), E (524, 470), F (436, 573).
Labels before the pause: 12 on AB, 8 on AD. Used as a ruler, 12 gives 28.2 (nearest 30) and 8 gives 36.4 (nearest 36). (Asserted in verify.py.) Tag the prompt card "not drawn to scale".
From sol1 on, draw it to scale; px: A (260, 780), B (788, 780), C (788, 428), D (260, 428), E (524, 428), F (436, 545).
Resize freely, keep the proportions; captions own the bottom of the frame. Variant figure (to scale), units: A(0,0) B(9,0) C(9,8) D(0,8) E(3,8) F(2.25,6).

## Scenes (L = line number in the scene, from 1)
- intro: rectangle; AE and BD draw on, then ABF fills, "?" badge.
- question: figure left, prompt card right, choice chips from L1. L2: 12 on AB, 8 on AD. L3: ticks on DE and EC, AE, BD, F. L4: ABF flashes. L5: chips pulse in order.
- asked: L1 AB glows, 12. L2 dashed height from F down to AB with "?".
- sol1-match: L1 DEF amber. L2 6 on DE, parallel arrows on DE and AB. L3 BAF purple, matching angle arcs. L4 `6 : 12`; "half as wide, half as tall".
- sol1-height: L1 one vertical through F, 8 long: 1 part above, 2 parts below. L2 `8/3` above, `16/3` below. L3 `16/3 = 5 1/3`.
- sol1-area: L1 `1/2 x 12 x 16/3`. L2 `6 x 16/3 = 96/3 =` with no result. L3 32 in the row and in ABF; chip 32 turns green.
- sol2: L1 fresh figure, ABD outlined. L2 `12 x 8 = 96`, `96 / 2 = 48`. L3 F pulses on BD, the two matching triangles flash. L4 BD in three equal parts, DF = 1, FB = 2, `2/3`. L5 perpendicular from A to BD, dashed, shared by ABF and ABD. L6 `2/3 x 48 = 32`. L7 "when to use it" pill.
- traps: one card per value. L1 48: ABD. L2-3 24: false F at the centre, height 4; then the real F higher. L4-5 36: false F at height 6; then the split in three parts. L6 30: `16/3` rounded to 5, `6 x 5`.
- variant: rectangle 9 by 8, 3 on DE, ABF shaded, "?".
- variant-answer: L1 `3 : 9`, "1/3". L2 8 split into 1 + 3 parts, each 2. L3 height 6, `1/2 x 9 x 6 =`. L4 27.
- recap: L1 the two triangles at F. L2 widths, then heights. L3 SignOff text "Nice work today!".
- try1, try2: PauseCard with Countdown 5; try1 keeps the prompt and chips, try2 the variant question (no choices).

## Traps
- 48: all of triangle ABD (bank note).
- 24: F at the centre, height 4.
- 36: F three quarters of the way up, height 6.
- 30: height 16/3 rounded down to 5.

## Not on screen too early
F's height, the parts on the vertical or on BD, 96: not before sol1 / sol2. 48 and 32 only as chips before sol2 L2 and sol1-area L3. 27, height 6, each part 2: not before variant-answer.
Numbers appear with the line that says them. The answer appears only on its own reveal line, chime at the line's end.

## Thumb
Hook "Two Lines, One Triangle", chip "AMC 8 Practice". The off-scale question figure, big, with the shading and the given lengths. No parts on any
line, no helper line, no extra number, no answer, no choices. Title: "Can You Size Up Triangle ABF? | AMC 8 Geometry".
