# Build brief: 2026-12-24-two-triangle-star

Question `amc_practice_amc8_geometry_template:c1-528` (Level 4). Answer **27√3** (choice A, index 0). Variant (side 12) **48√3**.
No parent video: new scenes. `narration.json` + `verify.py` are the contract. Line numbers are 1-based in each scene.
Prompt (verbatim): "Two equilateral triangles, each with side length \(9\), overlap to make the six-pointed star shown. One triangle is the
other turned halfway around its center. What is the area of the star?"
Choices: A 27√3, B 81√3/2, C 54√3, D 81√3, E 108√3.

## Figure
- The bank figure: up triangle (0, 0), (9, 0), (4.5, 7.79) and the same turned 180° about its centroid (4.5, 2.6). Star shaded light,
  both triangles outlined; one bar labelled 9 along a full side. The star's shape is fixed, so it is drawn true. The only label is
  a length and the choices are areas, so no length read off the picture equals a choice.
- Up triangle green `#0cc281`, down triangle violet `#7b61ff`, overlap both tints.

## Not on screen before
Marks at the thirds, any "3", the hexagon's spokes, the small-triangle grid, piece counts: before the sol1 / sol1b line that says them.
27√3 as a result or a check on A before sol1b L7 (the choice row is fine). 48√3 before variant-sol L4.

## Scenes
- **intro**: green triangle from frame 0, a violet copy makes a half turn about the center (rotate, never flip or slide), star outline glows.
- **question**: prompt card + chips; L2 bar 9; L3 half turn again, slow; L4 star shaded. **asked**: L1 tips, then middle. L2 middle pulses once.
- **try1**: PauseCard 5 s with figure and chips.
- **sol1**: L2 three pairs of parallel sides flash, pair by pair. L3 one tip, 60° marks. L4 star turns 60°, lands on itself. L5 one side
  split tip / middle / tip, the middle also outlined as the side of a violet tip. L6 `9 = 3 + 3 + 3`.
- **sol1b**: L1 hexagon, 3 lines through the center. L2 counter 6 + 6 = 12, pieces light up in turn. L3 one piece enlarged, 3 and 3/2.
  L4 `9 − 9/4 = 27/4`, height `3√3/2`. L5 `9√3/4`. L6 `12 × 9√3/4 = 3 × 9√3`. L7 reveal **27√3**, chip A green, strongest beat.
- **sol2**: L1 green triangle alone. L2 rows 1, 3, 5 light up. L3 three violet tips drop in; `9 + 3 = 12`, `12/9 = 4/3`. L4 `81√3/4`.
  L5 `4 × 27√3/4 = 27√3`. L6 takeaway card.
- **traps** (red cards): L1 middle filled twice, "×2". L2 number line: star < 81√3/2, chips C, D, E past the mark. L3 "½ missing".
  L4 `9² × √3`. L5 `side² × √3/4`. L6 `12 × 9√3`, "÷ 4 missing".
- **variant** / **try2**: same star, bar 12, no pieces, no choices. **variant-sol**: thirds of 4; `4² − 2² = 12 = (2√3)²`; `4√3`, ×12; L4 reveal **48√3**.
- **recap**: L1 small piece pulses, fills the star. L2 "count × one piece". L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps
B 81√3/2 = both triangles, overlap counted twice. C 54√3 = ½ forgotten in the small area. D 81√3 = 9²√3, no ÷ 4. E 108√3 = 12 × 3²√3, no ÷ 4.

## Thumb
Chip "AMC 8 Practice". Hook: **"How Big Is It?"** Shaded star, both outlines, bar 9. No grid, no thirds, no hexagon spokes.
