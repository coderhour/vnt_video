# 2026-12-24-firewood-four-logs (amc_practice_amc8_geometry_template:c1-695)
**Answer:** 40 + 10π cm (choice C, index 2). **Variant:** nine logs (3 by 3), radius 4 cm: 64 + 8π cm.

**Prompt (verbatim):** Four round logs, each with a radius of 5 cm, are held together by a tight band, as shown. Each log touches two others, and their centers form a square. How long is the band?
**Choices:** A \(20 + 10\pi\)  B \(40 + 5\pi\)  C \(40 + 10\pi\)  D \(40 + 20\pi\)  E \(80 + 10\pi\)

**Relation:** NEAR, no parent. Same idea as 2026-12-24-band-round-six-coins, 2026-12-24-six-cans-one-band, 2026-12-24-strap-three-pipes (all length) and 2026-12-24-shaded-inside-band (area):
share a `Band` helper, but draw logs here (wood ends with light rings, bark edge) and no ant or lap story.

## Figure (px, y down, 34 px = 1 cm)
- Centers (330,280), (670,280), (330,620), (670,620), radius 170. Band #0cc281 thick: straight at y 110, y 790, x 160, x 840, quarter arcs of radius 170 at the corners.
- Touching equal logs in a square fit only this shape, so an off-scale drawing isn't possible. Before the pause the only label is the given radius 5 cm (top left log, up and left). No rectangles, no box; the center square (given in the prompt) only flashes at question:2, without a length.
- Variant: centers x 270, 490, 710 and y 220, 440, 660, radius 110, band x 160 to 820, y 110 to 770; label 4 cm. The band touches the eight outer logs, not the middle one.

## Style
Badge "AMC 8-style · Level 4". Shading #0cc281 at 35%, outlines #333333, second colour #7b61ff, traps #ef4343, success #21c45d. Numbers at least 48 px.
Lines count from 0. Question card with the verbatim prompt and the A to E chips is up from question:0. No chip is ticked or crossed before the reveal.

## Not on screen before
- Centers and radii: sol1-straight:1. 10: :3. 40: :4. 90 for the bend: sol1-bends:2. 10π as a result: :3. 40 + 10π outside the chips, tick on C: :5 (box empty in :4). The box: sol2:0.
- Variant 8, 16, 64: variant-answer:1; 8π: :2; 64 + 8π: :3.

## Scenes
- intro:0 four logs roll together, a band snaps tight, "?". question:1 radius 5 cm pulses; :2 the band, the touching points, a faint square through the centers flashes and fades (given in the prompt); :3 chips A, B, C; :4 chips D, E.
- asked:0 zoom from the woodpile to the round ends; :1 straight parts green, bends #7b61ff.
- sol1-straight:0 top straight part glows; :1 two radii up, right-angle marks; :2 radii labelled 5, rectangle fills; :3 `5 + 5 = 10`; :4 all four sides, `4 x 10 = 40`.
- sol1-bends:0 ring round the top left center, 360; :1 sectors 90, 90, 90; :2 `3 x 90 = 270`, `360 - 270 = 90`, "quarter"; :3 four arcs slide into one circle, `2 x \pi x 5 = 10\pi`; :4 40 and 10π move to an empty box; :5 `40 + 10\pi`, tick C, chime at line end.
- sol2:0 dashed box (160,110)-(840,790); :1 `10 + 10 = 20`, `4 x 20 = 80`; :2 zoom on the top right corner, 5 and 5 against the arc; :3 `4 x 10 = 40`, `80 - 40 = 40`; :4 four arcs, `10\pi`; :5 `40 + 10\pi`.
- traps:0 card A, two sides fade; :1 card B, half circle against a whole one; :2 card D, two circles, one crossed out; :3 card E, two whole logs across, `4 x 20 = 80`; :4 20 against the true piece, 10.
- variant:0 nine logs; :1 radius 4 cm, band glows, "?". variant-answer:0 two hops along the top; :1 `4 + 4 = 8`, `2 x 8 = 16`, `4 x 16 = 64`; :2 `2 x \pi x 4 = 8\pi`, empty box; :3 `64 + 8\pi`, chime.
- recap:0 straight parts with the center lines beside them; :1 bends make a circle; :2 SignOff "Stay warm!".

## Traps
- A 20 + 10π: two of the four straight parts. B 40 + 5π: bends as half a circle. D 40 + 20π: bends as two circles. E 80 + 10π (no bank note): each straight part two whole logs, 20.

**Thumb:** chip "AMC 8 Practice", hook "Wrap the Firewood" (last word red), four wood ends and the green band, label 5 cm. No centers, no box. No answer.
