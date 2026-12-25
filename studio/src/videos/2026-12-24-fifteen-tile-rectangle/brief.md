# 2026-12-24-fifteen-tile-rectangle (amc_practice_amc8_number_theory_template:c1-307)
Answer **64** cm, choice C (index 2). Variant (12 tiles of side 5) answer **70** cm.
Parent: none reused (2026-12-01-tile-and-square-sides and 2026-12-01-sixty-wide-tiles are the same topic, NEAR). All scenes new. No bank figure.
Prompt: "A rectangle is covered exactly by \(15\) identical square tiles with side \(4\) cm. These are the largest square tiles with whole-number sides that can cover it exactly. The rectangle is more than one tile wide. What is its perimeter, in cm?"
Choices: (A) 16 (B) 32 (C) 64 (D) 128 (E) 240

## Global
- Line numbers are 0-based inside each scene. Colours: main shape #0cc281, second colour #7b61ff, traps #ef4343, correct #21c45d. Numbers ≥ 48 px.
- Prompt card and all five choices up by about 8 s. Shown == said. One equation per row. "Not to scale" tag on every pre-pause figure.
- Label every spoken result and keep it up ≥ 2 s. try1 / try2: `<Countdown seconds={5}>` with the question card (try2: variant card, no choices).

## Figure
- Pre-pause (intro to try1, Thumb): a loose, tilted PILE of 15 tiles (rows of 4, 4, 4, 3, overlapping), one tile labelled 4 cm, and a blurry cloud-shaped "?" for the rectangle.
  Never a rectangle with a grid, and no drawn rectangle at all, so nothing can be measured.
- From sol1-grid:4: grid 3 rows by 5 columns, 90 px per tile = 450 × 270 px. Real sizes 12 by 20 cm.
## Scenes
- intro:0 tiles tumble into the pile. question:1 count badge 15; :2 one tile, 4 cm; :3 tag "largest tiles that fit"; :4 tag "more than 1 tile wide", "perimeter = ?"; :5 chips pulse.
- asked:0 pile and cloud; :1 a dotted path runs round the cloud.
- sol1-grid:0 rows × columns = 15; :1 1, 3, 5, 15 as chips; :2 the grids 1 by 15 and 3 by 5 drawn; :3 1 by 15 crossed out; :4 3 by 5 grows.
- sol1-sides:0 3 × 4 = 12; :1 5 × 4 = 20; :2 ghost bigger tile fails to fit; :3 "biggest number dividing 12 and 20: 4" ✓.
- sol1-add:0 12 + 20 = 32, halfway path lit; :1 32 × 2 = ?; :2 reveal 64 cm, chip C green.
- sol2:0 walker at a corner; :1 edges tick 3, 5, 3, 5 up to 16; :2 16 × 4 = ?; :3 64; :4 text card.
- traps:0 A 16 edges, "× 4 missing"; :1 B half path 32; :2 D row of 15; :3 4 by 60, 128, "1 tile wide" ✗; :4 E 12 × 20 = 240, inside filled.
- variant:0 pile of 12 tiles, 5 cm; :1 tag "largest"; :2 tag "more than 1 tile wide". No grid.
- variant-answer:0 three grids, 1 by 12 crossed out; :1 2 by 6 = 10 by 30, three tiles of side 10 cover it, crossed out; :2 3 by 4 = 15 by 20 ✓; :3 35 × 2 = ?; :4 reveal 70 cm.
- recap:0 3 by 5 grid, "tile count × tile side"; :1 `<SignOff text="Happy tiling!" />`.
## Not on screen before
3 by 5 grid: sol1-grid:2. 12 and 20: sol1-sides. 32: sol1-add:0. 64: sol1-add:2 (the choices row excepted). 3 by 4 grid: variant-answer:0. 70: variant-answer:4.
## Traps
A 16 tile edges without the 4 cm. B 32 halfway around. D 128 one row, 4 by 60. E 240 area.
## Thumb
Chip "AMC 8 Practice", hook **"How Far Around?"**, the tile pile with "4 cm" on one tile and a "?". No grid, no 64.
