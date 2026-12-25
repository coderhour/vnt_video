# Build brief: 2026-12-24-corner-piece-mbng
Question `amc_practice_amc8_geometry_template:c1-312`. Answer **24** (index 2). Variant (area 84, triangle AGC) **28**. New script (NEAR; format from 2026-11-29-corner-to-midpoint-cut).

Prompt (verbatim): "Triangle \(ABC\) has area \(72\). \(M\) is the midpoint of \(AB\) and \(N\) is the midpoint of \(BC\). Segments \(AN\) and \(CM\) meet at \(G\). What is the area of the shaded region \(MBNG\)?"
Choices in order: 12, 18, 24, 30, 36.

## Rules for every scene
- The figure uses letters, so the choice chips show VALUES only (no A-E labels anywhere). The narration names choices by value.
- Badge "AMC 8-style · Level 4". Prompt card and choice row are on screen from question L1 ("Hi, I'm Vantee.").
- Shown == said: a new number appears on the line that says it. Numbers at least 48 px, KaTeX rows at least 56 px, fractions with \dfrac.
- Lead-in lines before a reveal show the sum WITHOUT its result; the result lands on the reveal line, chime at the line's end.
- Traps: red #ef4343 card per wrong value, voiced card bright, others dim. Correct: #21c45d. Line numbers are 1-based in each scene.

## Figure (px, y down)
A (500,130), B (200,800), C (1100,800), M (350,465), N (650,800), G (600,576.7). Strokes #333 4 px; MBNG pale green. One tick on AM and MB, two ticks on BN and NC. "Area = 72" beside the figure.
Off-scale is impossible: MBNG is exactly 1/3 of ANY triangle (asserted on 300 triangles). So before sol1 draw only what the bank figure has: no line BG, no 1/3 or 2/3 marks, no areas of parts.
Do not show before their lines: BG (sol1-split L1), 36 as a working number (sol1-equal L1), 12 as a piece (sol1-equal L6), 24 as the answer (sol1-answer L2), 42, 14, 56, 28 (variant-answer).
Colors: orange #f59e0b = BMG and AMG; purple #7b61ff = BNG and CNG (light fills).

## Scenes
- intro: figure big, MBNG pulsing with "?". No numbers.
- question: figure left, card right. L2 the 72 and the ticks glow; L3 AN, CM, G, then MBNG outline; L4 chips pulse in turn.
- asked: L1 "whole = 72" row, ticks; L2 the corners M, B, N, G light up in turn.
- try1: PauseCard, 5 s, card and chips visible.
- sol1-split: L1 BG draws itself. L2 BNG and CNG fill purple, BN and NC flash. L3 one shared height dropped from G to BC; row "same base, same height, same area". L4 BMG and AMG fill orange, AM and MB flash.
- sol1-equal: L1 outline ABN, row 72 ÷ 2 = 36. L2 row "purple + 2 orange = 36" with colored tiles. L3 outline CBM, 36. L4 row "2 purple + orange = 36". L5 cancel one tile of each color in both rows, leaving orange = purple. L6 row 36 ÷ 3 = 12, "12" in the pieces.
- sol1-answer: L1 "12 + 12 ="; L2 24, chip 24 green.
- sol2: L1 label AN "median". L2 thirds ticks on AN: AG two, GN one. L3 BNG inside ABN, bases on line AN, corner B glows. L4 one shared height dropped from B to line AN, 36 ÷ 3 = 12. L5 the same on CM with triangle CBM. L6 12 + 12 = 24. L7 pill "Two medians crossing".
- traps: L1 (12) one piece only. L2 (36) triangle ABN outlined, piece AMG tinted red (not shaded). L3 (18) segment MN, row 72 ÷ 4 = 18. L4 triangle MNG flashes. L5 (30) rows 30 ÷ 2 = 15, 3 × 15 = 45, not 36.
- variant: a new triangle of another shape, "Area = 84", AGC shaded with "?". No BG yet. try2: PauseCard 5 s.
- variant-answer: L1 84 ÷ 2 = 42, 42 ÷ 3 = 14. L2 BG drawn, the four pieces outside AGC (BMG, AMG, BNG, CNG) fill, 4 × 14 = 56. L3 "84 − 56 ="; L4 28 in AGC.
- recap: L1 one triangle with a median, two equal halves. L2 four small triangles colored. L3 SignOff "Keep exploring!".

## Traps
12 one piece; 18 triangle MBN (misses MNG); 30 would need pieces of 15, but 3 × 15 = 45, not 36; 36 half the triangle.

## Thumb
Hook "The Corner Piece". Figure as in the question with MBNG green and "72". No BG, no thirds, no 24. (The parent's thumb is a parallelogram: do not reuse.)
