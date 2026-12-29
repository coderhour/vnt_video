# Build brief: 2026-12-24-one-lake-two-maps
AMC 8-style (Level 4), `amc_practice_amc8_mixed_template:c1-967`. Answer **9 km²** (choice C, index 2). Variant answer **3 km²**.
Nearest by wording (`2026-12-15-tug-of-war-max`, AMC 10) is unrelated (NEAR): nothing to reuse; all scenes are new.
Prompt (verbatim): "Map A uses the scale 1 : 40,000. A road is 9 cm long on map A and 6 cm long on map B. A lake covers 25 square centimeters on map B. What is the real area of the lake, in square kilometers?"
Choices: A 4, B 6, C 9, D 10, E 15. Lines are 1-based within the scene.

## Global rules
- Two paper maps side by side, A left (violet frame `#7b61ff`), B right (green frame `#0cc281`). Same winding road on both, amber; same lake shape, light blue.
- Road lengths drawn 9 : 6. On map B the lake blob is drawn OFF-scale before sol2: its drawn area is about 14 "road centimeters" squared, not 25. Write "not to scale" under it.
- Work in meters; no decimals anywhere (not 0.4, 3.6, 0.6, 0.36).
- 600 m (map B's scale): not before sol1-road L5. 9 km² (outside the choices row) and ✓ on C: not before sol1-lake L6; never show 9,000,000 before it. The road's "9 cm" is fine.
- 3 km²: not before variant-answer L5.
- Traps `#ef4343`, correct `#21c45d`.

## Scenes
- **intro**: the two maps slide in, the roads light up together, "?" on the lake.
- **question**: maps top, prompt card below. L2 tag "1 : 40,000" on A. L3 tags "9 cm" and "6 cm" on the roads. L4 tag "25 cm²" on B's lake, "? km²". L5 chips A–E.
- **asked**: L1 `1 cm → 40,000 cm`. L2 map B's scale tag "1 cm → ?". Don't link the two roads yet (key step; dashed amber line in sol1-road L4).
- **try1**: pause card, question visible, Countdown 5.
- **sol1-road**: L1 `40,000 cm ÷ 100 = 400 m`. L2 road A cut into 9 ticks, "400 m" on one. L3 `9 × 400 = 3,600 m` on a real road strip between the maps. L4 road B cut into 6 ticks, `3,600 ÷ 6`. L5 "1 cm on B = 600 m".
- **sol1-lake**: L1 one 1 cm square of map B grows into a 600 m by 600 m square. L2 `600 × 600 = 360,000 m²`. L3 `100 × 360,000 = 36,000,000`, then "a quarter" (25 = 100 ÷ 4). L4 `1 km² = 1,000 × 1,000 = 1,000,000 m²`.
  L5 `36,000,000 m² = 36 km²`, then `36 ÷ 4 = ? km²`. L6 **9 km²**, ✓ on C, chime at line end.
- **sol2** (to scale from here): L1 the lake blob morphs into a square on map B. L2 a 5 × 5 grid of 1 cm squares. L3 road strip under it, 6 cm = 3,600 m. L4 5 of the 6 ticks glow, `5/6 × 3,600 = 3,000 m = 3 km`. L5 `3 × 3 = 9 km²`.
  L6 the 25 small squares rearrange into the lake blob, same count. L7 tip card "25 = 5 × 5".
- **traps**: L1 card A: square lake with sides 2 km, "map A's scale". L2 card B: 2 km by 3 km rectangle. L3 card D `25 × 2/5 = 10`. L4 card E `25 × 3/5 = 15`. L5 a 1 cm square stretches sideways, then up: "scale × scale".
- **variant / try2**: new pair of maps, tags "1 : 50,000", "8 cm", "20 cm", forest "75 cm²", "? km²" (forest off-scale, "not to scale"). Countdown 5.
- **variant-answer**: L1 `50,000 cm = 500 m`, `8 × 500 = 4,000 m`. L2 `4,000 ÷ 20 = 200 m`. L3 a 5 cm by 5 cm square on B = 1 km by 1 km, 25 cm². L4 `75 ÷ 25 = ?`. L5 **3 km²**, chime.
- **recap**: L1 "known length → scale". L2 "length: scale once · area: scale twice". L3 SignOff "Safe travels!".

## Traps in one line each
A 4: map A's scale for the lake (2 km × 2 km). B 6: one side from each map's scale (2 km × 3 km). D 10: 25 × 2/5, map A's scale once. E 15: 25 × 3/5, map B's scale once.

## Thumb
Chip "AMC 8 Practice", hook **"How Big for Real?"** ("Real?" in red). The two maps with roads tagged "9 cm" and "6 cm", lake on B tagged "25 cm²" and a big "?". No 600 m, no square lake, no "9 km²".
Title: "Two Maps, One Lake, One Missing Scale | AMC 8 Ratios".

## As built (after the review)
- Maps drawn at one scale for both (38 px/cm; road A : road B = 9 : 6). Tag chips sit in a row under each map; choices are a wrapped grid right of map B.
- Lake: one shape, two sizes. Before the pause 14 cm² with the note "lake not drawn to scale"; it grows to a true 25 cm² at the start of sol1-road ("now drawn to scale") and stays to scale. The thumb is to scale (it has no map scale, so nothing leaks).
- Forest: 155 cm² with the note before the pause, a true 75 cm² in variant-answer.
- sol1-road: the real road is a strip under the maps, cut in 9 then 6 equal pieces. sol1-lake: a 1 cm square leaves map B's lake and grows into the 600 m square; equations right of it.
- sol2: map B enlarged (62 px/cm), map A hidden; the road strip uses the same 62 px/cm, so 5 of its 6 pieces match the square's side; the 25 cells rearrange into a 3-5-5-5-4-3 shape.
- traps: one red card per choice with the wrong idea as a struck chip; last card (green) stretches a square by the same factor sideways, then up.
- variant: map A tiny (16 px/cm, no forest), map B 20 cm road; answer panel on the right (zoomed-in 5 x 5 cells = 1 km², then three of them, "75 ÷ 25 = 3", "3 km²").
