# 2026-12-24-parallelogram-21-13-20

Question `amc_practice_amc8_geometry_template:c1-357` (AMC 8, level 4). Answer **252 = C** (index 2). Variant answer **408**.
Prompt (verbatim): In parallelogram \(ABCD\), \(AB = 21\), \(AD = 13\) and diagonal \(BD = 20\). What is the area of \(ABCD\)?
Choices: 126, 210, 252, 273, 420.
Parent: none reused (nearest `2026-12-14-trapezoid-diagonal-corner` is another shape, NEAR). App-first: no video.mp4.

## Global
Line numbers are 0-based within a scene. Stage: figure on the left (x < 1000), rows and cards on the right (x 1020–1880), captions below y ≈ 860.
Colours: green #0cc281, purple #7b61ff, red #ef4343 for traps, #333 lines. Maths ≥ 48 px. Spoken = shown: every number of a line is on screen during it.
`try1` / `try2`: pause card, `<Countdown seconds={5}>`, figure + question + choices visible. Last recap line = `<SignOff>`.
## Figure (px, y down)
- Until sol1-drop line 0 (OFF-scale): A(140,700) B(770,700) D(360,435) C(990,435). Measuring the height against 21, 13 or 20 lands nearest 210 each time, never 252.
- From sol1-drop line 0 (true, 30 px per unit): D(290,340) C(920,340), H(290,700). Cross-fade, chip "now to scale".
- Labels: 21 under AB, 13 left of AD, 20 on BD.

## Scenes
- intro: off-scale figure with the three lengths. question: line 1 "21", "13"; line 2 diagonal + "20", inside shaded "?"; line 3 choice pills.
- asked: line 0 "area = base × height", AB glows; line 1 "height = ?", "not to scale" chip. Do not draw the height yet.
- sol1-drop: line 0 dashed DH + right-angle mark, H; line 1 AHD green, BHD purple; line 2 "x" under AH, "21 − x" under HB.
- sol1-solve: rows "h² = 13² − x²" (0), "h² = 20² − (21 − x)²" (1), "169, 400" replace the squares (2), "(21 − x)² = 441 − 42x + x²" (3),
  "400 − (441 − 42x + x²) = −41 + 42x − x²" (4), "169 − x² = −41 + 42x − x²" with both −x² struck, "169 = 42x − 41" (5), "42x = 210, x = 5" (6).
- sol1-area: "h² = 169 − 25 = 144, h = 12" (0), "21 × 12 =" (1), 252 + choice C (2).
- sol2: line 0 13 and 20 flash; line 1 triangles 5-12-13 (green) and 12-16-20 (purple, "3-4-5 × 4") stand apart; line 2 the two 12s glow and the triangles slide
  together; line 3 "5 + 16 = 21"; line 4 it lands on triangle ABD, "21 × 12 = 252".
- traps: 273 (0), 420 (1), 210 (2), 126 (3: ABD shaded, its copy BCD outlined).
- variant: true scale 25 px per unit: A(60,700) B(485,700) D(235,100) C(660,100); "17", "25", "26"; no height drawn.
- variant-answer: H(235,700) and x (0); rows as spoken (1–5; line 4 shows "676 − 289 = 387"), "17 × 24 =" (6), 408 on line 7. recap: leaning side crossed out, then the height.

## Not before
Any height line or H before sol1-drop line 0; 12 as the height before sol1-area line 0; 252 before sol1-area line 2; 408 before variant-answer line 7.

## Traps
273 = 21 × 13 (bank). 420 = 21 × 20 (bank). 210 = half of 21 × 20 (bank). 126 = only triangle ABD (bank).

## Thumb
Hook "It Leans. Now What?". Off-scale parallelogram with 21, 13, 20 and "?" inside. No height line, no 12.
