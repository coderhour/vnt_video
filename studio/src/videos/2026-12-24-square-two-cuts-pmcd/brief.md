# 2026-12-24-square-two-cuts-pmcd (scene brief)

Question `amc_practice_amc8_geometry_template:c1-007` (AMC 8-style, level 4). Relation to parent: TWIN, `2026-11-29-corner-to-midpoint-cut`.
Answer: **60** (index 2, choice C). Variant answer: **190**.
Prompt (verbatim): Square \(ABCD\) has side length \(12\). Point \(M\) is the midpoint of side \(BC\). Segments \(AM\) and \(BD\) cross at \(P\). What is the area of the shaded quadrilateral \(PMCD\)?
Choices, in order: 48, 54, 60, 66, 72. Show them as chips WITHOUT letters A-E: those letters name points here.

## Figure
Points in units, y up: A(0,0), B(12,0), C(12,12), D(0,12), M(12,6), P(8,4).
Until the pause ends (intro, question, asked, try1) draw it OFF scale, heights x 0.88; px, y down:
A (260, 780), B (788, 780), C (788, 315), D (260, 315), M (788, 548), P (612, 625).
Only one length label before the pause: 12 on side AB. Used as a ruler it gives 52.8, nearest 54. (Asserted in verify.py.) Tag the prompt card "not drawn to scale".
From sol1 on, draw it to scale; px: A (260, 780), B (788, 780), C (788, 252), D (260, 252), M (788, 516), P (612, 604).
Resize freely, keep the proportions; captions own the bottom of the frame. Variant figure (to scale), units: A(0,0) B(20,0) C(20,20) D(0,20) M(20,5) P(16,4).

## Scenes (L = line number in the scene, from 1)
- intro: figure centre stage, PMCD shaded, "?" badge in it.
- question: figure left, prompt card right, choice chips below from L1. L2: 12 on AB, midpoint ticks on BM and MC. L3: AM, BD, P, PMCD flash. L4: chips pulse in order.
- asked: L1 rows "side = 12", "BM = MC". L2: P, M, C, D light up around the piece.
- sol1-half: parent scene with new numbers. L1 `12 x 12 = 144`. L2 BCD fills, `144 / 2 = 72`. L3 PBM pulses amber, "PMCD = BCD - PBM".
- sol1-cross: parent scene unchanged (all 5 lines identical): X at P, PBM amber, PDA purple; L5 three equal ticks on BD, BP = 1/3, PD = 2/3.
- sol1-corner: parent scene, new numbers. L2 `1/2 x 72 = 36` in DBM. L4 `1/3 x 36 = 12` in PBM. L5 `72 - 12 =` with no result. L6 60 in the row and in PMCD; chip 60 turns green.
- sol2: parent scene. L1 the whole square glows, 144. L2 ABM (bottom) and APD (left) grey. L3 `12 x 6 = 72`, `72 / 2 = 36`. L4 `2/3 x 72 = 48` in APD. L5 `144 - 36 - 48 = 60`, the two pieces slide off. L6 "when to use it" pill.
- traps: one card per value. L1-2 72. L3-4 54: false P at the centre, `72 - 18`. L5-6 48: labels on BD swapped, `72 - 24`. L7 66: `12 / 2 = 6`, `72 - 6`.
- variant: new square, side 20, M drawn 5 up from B (label 5 on BM), PMCD shaded, "?".
- variant-answer: L1 `20 x 20 = 400`, `400 / 2 = 200`. L2 five equal ticks on BD, BP spans one. L3 `1/2 x 5 x 20 = 50`, `1/5 x 50 = 10`. L4 `200 - 10 =`. L5 190.
- recap: L1 the X at P. L2 bases on the diagonal. L3 SignOff text "Keep exploring!".
- try1, try2: PauseCard with Countdown 5; try1 keeps the prompt and chips, try2 the variant question (no choices).

## Traps
- 72: all of triangle BCD, the corner PBM (12) never cut off (bank note).
- 54: P at the middle of BD, so the corner is 18.
- 48: the split flipped (BP = 2/3 of BD), so the corner is 24.
- 66: the corner halved twice, 6 instead of 12.

## Not on screen too early
144, 72 as an area, 36, 12 as an area and thirds on BD: nothing of these before sol1 (72 only as a chip). 60 only as a chip before sol1-corner L6. 190, 200, 10, fifths: not before variant-answer.
Numbers appear with the line that says them. The answer appears only on its own reveal line, chime at the line's end.

## Thumb
Hook "Guess This Piece", chip "AMC 8 Practice". The off-scale question figure, big, with the shading and the given lengths. No parts on any
line, no helper line, no extra number, no answer, no choices. Title: "One Square, Two Cuts: How Big Is PMCD? | AMC 8 Geometry".
