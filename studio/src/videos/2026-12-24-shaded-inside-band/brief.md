# 2026-12-24-shaded-inside-band (amc_practice_amc8_mixed_template:c1-815)
**Answer:** 48 + 4π (choice B, index 1). **Variant:** three circles of radius 3 in a row: 72 + 9π.

**Prompt (verbatim):** Four circles of radius \(2\) are placed in a square arrangement, each touching two others. A tight band goes around all four, as shown. What is the area of the shaded region inside the band?
**Choices:** A \(32 + 4\pi\)  B \(48 + 4\pi\)  C \(16 + 16\pi\)  D \(64 + 4\pi\)  E \(48 + 16\pi\)

**Relation:** NEAR, no parent. Same drawing idea as 2026-12-24-firewood-four-logs (that one asks the band's LENGTH; share a `Band` helper), 2026-12-24-band-round-six-coins, 2026-12-24-six-cans-one-band.
Keep this one flat, shaded shapes (no logs, coins or cans).

## Figure (px, y down, 90 px = 1)
- Centers (340,290), (700,290), (340,650), (700,650), radius 180. Band: straight at y 110, y 830, x 160, x 880, quarter arcs of radius 180 at the corners. Region inside the band shaded.
- Touching equal circles in a square fit only this shape, so an off-scale drawing isn't possible. Before the pause the only label is the given radius 2 (lower left circle, center to the left); no center square, no cuts, no box.
- Variant: centers (290,470), (550,470), (810,470), radius 130, band y 340 and 600; label 3.

## Style
Badge "AMC 8-style · Level 4". Shading #0cc281 at 35%, outlines #333333, second colour #7b61ff, traps #ef4343, success #21c45d. Numbers at least 48 px.
Lines count from 0. Question card with the verbatim prompt and the A to E chips is up from question:0. No chip is ticked or crossed before the reveal.

## Not on screen before
- Center square: sol1-straight:0. 4: :1. 16: :2. 8 and 32: :5. 4π as a result: sol1-corners:3. 48 + 4π outside the chips, tick on B: sol1-corners:5 (box empty in :4). The 8 by 8 box: sol2:0.
- Variant 6 and 12: variant-answer:0; 72: :1; 9π: :2; 72 + 9π: :4.

## Scenes
- intro:0 band snaps round the circles, the inside fills with green, "?". question:1 radius 2 pulses; :2 the touching points flash, band glows; :3 shading pulses; :4 chips A, B, C; :5 chips D, E.
- asked:0 circles, then the gaps, light up; :1 straight pieces green, curved pieces #7b61ff.
- sol1-straight:0 centers pop and join; :1 zoom on two touching circles, `2 + 2 = 4`; :2 `4 x 4 = 16`; :3 two radii from each center, right-angle marks; :4 four rectangles fill, 4 long, one radius wide; :5 `4 x 2 = 8`, `4 x 8 = 32`.
- sol1-corners:0 four corner slices glow; :1 ring round the lower left center, 360, sectors 90, 90, 90; :2 the last 90, "quarter"; :3 the slices slide into one circle, `\pi x 2^2 = 4\pi`; :4 16, 32, 4π move to an empty box; :5 `48 + 4\pi`, tick B, chime at line end.
- sol2:0 box (160,110)-(880,830) dashed; :1 `4 + 4 = 8`, `8 x 8 = 64`; :2 2 by 2 squares cut off at the four corners; :3 `4 x 4 = 16`, `64 - 16 = 48`; :4 four quarter circles go back, `4\pi`; :5 `48 + 4\pi`.
- traps:0 card A, a hole where the middle square is; :1 card E, full circle over one corner, then its quarter; :2 card D, box + circle; :3 "less than 64"; :4 card C, middle square + four circles; :5 the quarters inside the square turn red (counted twice), the gaps along the band blink.
- variant:0 three circles, radius 3; :1 band, shading, "?". variant-answer:0 two hops, `3 + 3 = 6`, `2 x 6 = 12`; :1 rectangle 12 by 6, `12 x 6 = 72`; :2 two half circles join, `\pi x 3^2 = 9\pi`; :3 empty box; :4 `72 + 9\pi`, chime.
- recap:0 cuts along the centers; :1 corner pieces make a circle; :2 SignOff "See you soon!".

## Traps
- A 32 + 4π: no middle square. C 16 + 16π (no bank note): four full circles + the middle square. D 64 + 4π (no bank note): whole box + a circle. E 48 + 16π: full circles at the corners.

**Thumb:** chip "AMC 8 Practice", hook "How Much Space?" (last word red), the four circles, band and shading, label 2. No center square, no box. No answer.
