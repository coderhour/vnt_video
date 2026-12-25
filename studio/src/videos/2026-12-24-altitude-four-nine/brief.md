# 2026-12-24-altitude-four-nine

Question `amc_practice_amc8_mock_test_template:c2-928` (AMC 8, level 4). Answer **39 = C** (index 2). Variant answer **125**.
Prompt (verbatim): In right triangle \(ABC\), the right angle is at \(C\). The altitude from \(C\) meets \(AB\) at \(H\), with \(AH = 4\) and \(HB = 9\). What is the area of triangle \(ABC\)?
Choices: 26, 36, 39, 54, 78.
Parent: none reused (nearest `2026-12-22-outside-bisector-ae` is unrelated, NEAR). App-first: no video.mp4.

## Global
Line numbers are 0-based within a scene. Stage: figure on the left (x < 1000), rows and cards on the right (x 1020–1880), captions below y ≈ 860.
Colours: green #0cc281, purple #7b61ff, red #ef4343 for traps, #333 lines. Maths ≥ 48 px. Spoken = shown: every number of a line is on screen during it.
`try1` / `try2`: pause card, `<Countdown seconds={5}>`, figure + question + choices visible. Last recap line = `<SignOff>`.
## Figure (px, y down)
- A(160,700) B(940,700); C is always on the half circle over AB, so the right angle at C is TRUE in both versions.
- Until sol1-angles line 0 (OFF-scale): C(316,388) H(316,700). Measuring CH against 4, 9 or 13 lands nearest 54, 26 or 36.
- From sol1-angles line 0 (true, 60 px per unit): C(400,340) H(400,700). Cross-fade, chip "now to scale".
- Right-angle marks at C and H; "4" under AH, "9" under HB.

## Scenes
- intro: off-scale figure with 4 and 9. question: line 1 triangle + mark at C; line 2 altitude drops, H and its mark; line 3 "4", "9", then "area = ?"; line 4 choice pills.
- asked: line 0 bracket "4 + 9 = 13" under AB; line 1 CH turns green with "?", "not to scale" chip.
- sol1-angles: line 0 AHC and CHB slide apart a little and back; line 1 green arc at A, "two smaller angles: 90° in all"; line 2 purple arc ACH;
  line 3 purple arc at B; line 4 "same shape" badge.
- sol1-height: line 0 purple arcs → arrows to AH = 4 and CH; line 1 green arc pops on angle HCB (A already has one), then green arcs → arrows to CH and HB = 9; line 2 "4/CH = CH/9";
  line 3 "CH × CH = 4 × 9 = 36"; line 4 "6 × 6 = 36", "CH = 6".
- sol1-area: line 0 "1/2 × 13 × 6 = 3 × 13"; line 1 39 + choice C.
- sol2: rows "AC² = 16 + h²" (1), "BC² = 81 + h²" (2), "AC² + BC² = 169" (3), "16 + 81 + 2h² = 169", "97 + 2h² = 169" (4), "2h² = 72, h² = 36, h = 6" (5). Highlight the triangle in use.
- traps: 26 (0–1: 4 swings up wrongly as a height, red cross), 78 (2), 36 (3), 54 (4).
- variant: true-scale figure 30 px per unit: A(160,700) H(310,700) B(910,700) C(310,400); "5", "20", right angles at C and H.
- variant-answer: "CH × CH = 5 × 20 = 100, CH = 10", "1/2 × 25 × 10 =", 125 on line 2. recap: two triangles, then "CH × CH = AH × HB".

## Not before
CH = 6 before sol1-height line 4; 39 before sol1-area line 1; coloured arcs before sol1; 125 before variant-answer line 2.

## Traps
26 = 4 as the height (bank). 78 = no one half (bank). 36 = stopped at 4 × 9, which is CH squared. 54 = 9 × 6, one piece of the base and no one half.

## Thumb
Hook "Just Two Numbers?". Off-scale triangle with 4, 9, altitude, right-angle marks, "?" inside. No 13, no 6, no coloured angle arcs.
