# Build brief: 2026-12-24-rectangle-grows-by-96

Question `amc_practice_amc8_geometry_template:c1-671` (Level 4). Answer **15** (choice C, index 2). Variant (42 → 56, +70) **20**.
No parent video: new scenes. `narration.json` + `verify.py` are the contract. Line numbers are 1-based in each scene.
Prompt (verbatim): "A rectangle is enlarged, keeping its shape. Its perimeter increases from \(30\) to \(50\), and its area increases by \(96\).
What is the length of the longer side of the enlarged rectangle?"
Choices: A 9, B 12, C 15, D 18, E 19. No bank figure.

## Figure
- Two similar rectangles, old (green `#0cc281`) and new (violet `#7b61ff`). Tags "perimeter 30", "perimeter 50", "+96" on the added area.
- **Before the pause OFF-scale**: both 2.6 : 1 (true shape 3 : 2), enlarged by 5/3. The new longer side then reads about 18 against either
  perimeter, nearest choice D. Tag "not to scale".
- From sol1 L2 morph both to 3 : 2 and keep them so. True tile 3 wide, 2 tall.

## Not on screen before
Grid lines before sol1 L2; 5/3 before sol1 L1; tile sides 2 and 3 before sol1b L3; 15 as the longer side, or a check on C, before sol1b L5 (the
choice row is fine). Variant: tile sides 2 and 5 before variant-sol L3, 20 before L5. L2's `16 − 9` counts tiles: label it "tiles".

## Scenes
- **intro**: old rectangle from frame 0 grows from its lower left corner, both outlines stay. **question**: prompt card + chips; L3 the three tags;
  L4 the new longer side pulses "?". **asked**: L1 "× same" on both sides. L2 only the added L-shaped region is shaded, "+96".
- **try1**: PauseCard 5 s, figure, chips.
- **sol1**: L1 `50/30 = 5/3`. L2 3 × 3 grid. L3 grid extends to 5 × 5, same tile size. L4 25, 9, 16 new (L-shape lit). L5 `96 ÷ 16 = 6`, one tile "area 6".
- **sol1b**: L1 tile edges counted around the old rectangle: 12 tile edges = 3 tile perimeters. L2 `30 ÷ 3 = 10`, `side + side = 5`. L3 `2 + 3 = 5`,
  `2 × 3 = 6`; tile labelled 3 wide, 2 tall. L4 five 3s along the top. L5 reveal **15**, chip C green, strongest beat.
- **sol2**: L1 `5/3 × 5/3 = 25/9`. L2 `25/9 − 9/9 = 16/9`. L3 `16/9 → 96`, `1/9 → 6`, `9 × 6 = 54`. L4 `6 + 9 = 15`, `6 × 9 = 54` (the 15 here is a SUM: label
  "old sides add to 15"). L5 `9 × 5/3 = 15`. L6 `10 × 15 = 150`, `150 − 54 = 96`. L7 takeaway card.
- **traps** (red cards): L1 old side 9 lit. L2 bar 25 with its half marked, 12 falls short. L3 `9 × 2`, perimeter 60. L4 `9 + 10`. L5 `6 → 10`, `9 → 15`: +4, +6.
- **variant** / **try2**: tags 42, 56, +70; off-scale 1.4 : 1 rectangles, tag "not to scale", no grid, no choices.
- **variant-sol**: true shape 5 : 2 (tile 5 wide, 2 tall); 3 × 3 → 4 × 4; `70 ÷ 7 = 10`; `2 + 5 = 7`, `2 × 5 = 10`; four 5s; L5 reveal **20**.
- **recap**: L1 "lengths × f, areas × f × f". L2 the two grids. L3 `<SignOff start={at(scene, 2, 0.1)} text="See you next time!" />`.

## Traps
A 9 = old longer side. B 12: less than half of 25. D 18 = 9 doubled. E 19 = 9 + 10, the whole gain on one side.

## Thumb
Chip "AMC 8 Practice". Hook: **"Same Shape, Bigger!"** The two off-scale rectangles, tags 30, 50, +96, red "?" on the new longer side. No grid.
