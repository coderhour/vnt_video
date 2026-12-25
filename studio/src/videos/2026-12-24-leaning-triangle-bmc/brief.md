# Build brief: 2026-12-24-leaning-triangle-bmc
Question `amc_practice_amc8_geometry_template:c1-339`. Answer **80** (index 2). Variant (AB = 7, DC = 11, BMC = 63, find the height) **14**. New script (NEAR; format from 2026-11-29-corner-to-midpoint-cut).

Prompt (verbatim): "In trapezoid \(ABCD\), \(AB = 12\) is parallel to \(DC = 20\), and the height is \(10\). Point \(M\) is the midpoint of \(AD\). What is the area of the shaded triangle \(BMC\)?"
Choices in order: 40, 60, 80, 100, 160.

## Rules for every scene
- The figure uses letters, so the choice chips show VALUES only (no A-E labels anywhere). The narration names choices by value.
- Badge "AMC 8-style · Level 4". Prompt card and choice row are on screen from question L1 ("Hi, I'm Vantee.").
- Shown == said: a new number appears on the line that says it. Numbers at least 48 px, KaTeX rows at least 56 px, fractions with \dfrac.
- Lead-in lines before a reveal show the sum WITHOUT its result; the result lands on the reveal line, chime at the line's end.
- Traps: red #ef4343 card per wrong value, voiced card bright, others dim. Correct: #21c45d. Line numbers are 1-based in each scene.

## Figure (px, y down)
39 px per unit: A (320,260), B (788,260), C (980,650), D (200,650), M (260,455). 12 above AB, 20 under DC, dashed height from A down to DC with "10" and a right-angle square. One tick on AM and MD. Triangle BMC pale green.
Off-scale is impossible: BMC is exactly half of ANY such trapezoid (asserted on 300). So before sol1 draw only the bank figure: no 5s, no part areas, no spun copy, no "half".
Do not show before their lines: 160 as the whole (sol1-whole L3), 5 (sol1-corners L2), 30 and 50 (L3, L4), 130 (sol1-corners L5), 80 anywhere, also not as a white total (sol1-answer L2), answer chip 80 (sol1-answer L2), 126, 9, 14 (variant-answer).
Colors: BMC green #0cc281, ABM orange #f59e0b, DCM purple #7b61ff (light fills).

## Scenes
- intro: figure big, BMC pulsing with "?". No numbers.
- question: figure left, card right. L2 12 and 20 glow; L3 the height 10, M pops with ticks; L4 BMC outlined; L5 chips pulse in turn.
- asked: L1 rows 12, 20, height 10. L2 the tilted sides BM and MC flash.
- try1: PauseCard, 5 s, card and chips visible.
- sol1-whole: L1 pill "whole − white". L2 (12 + 20) ÷ 2 = 16. L3 16 × 10 = 160.
- sol1-corners: L1 ABM and DCM fill. L2 level dashed line through M, 5 above and 5 below. L3 ½ × 12 × 5 = 30 (12 × 5 = 60 first). L4 ½ × 20 × 5 = 50 (20 × 5 = 100 first). L5 ABM slides away, 160 − 30 = 130.
- sol1-answer: L1 DCM slides away, "130 − 50 ="; L2 80, chip green.
- sol2: shift the figure right by 400 px (or scale to 0.7) to make room on the left. L1 row 80 = half of 160. L2 ABM turns 180° about M, A lands on D, B lands on E, 468 px left of D (in the unshifted figure E is at (-268,650)). L3 line E-D-C straight, 12 + 20 along it. L4 E-M-B straight, equal ticks on EM and MB. L5 outline triangle E-B-C, "160". L6 CM drawn, both halves, one shared height from C. L7 160 ÷ 2 = 80. L8 pill "Midpoint on a slanted side". (E is never said, no letter needed.)
- traps: L1 (160) whole outlined. L2 (100) triangle BDC, ½ × 20 × 10. L3 (60) triangle ABC, ½ × 12 × 10. L4 M's two heights, 5 and 5. L5 (40) 160 → 80 → 40, second step crossed out.
- variant: new trapezoid, 7 on top, 11 below, height "?", BMC shaded with 63. No "half". try2: PauseCard 5 s.
- variant-answer: L1 2 × 63 = 126. L2 (7 + 11) ÷ 2 = 9, 9 × height = 126. L3 "126 ÷ 9 ="; L4 14 on the height.
- recap: L1 whole minus corners. L2 the leaning triangle and "half". L3 SignOff "Until next time!".

## Traps
40 halves twice; 60 is triangle ABC (full height); 100 is triangle BDC (full height); 160 is the whole trapezoid.

## Thumb
Hook "The Leaning Triangle". The figure with 12, 20, 10. No 5s, no 80, no "half".
