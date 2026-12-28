# Build brief: 2026-12-24-twelve-tiles-area-300
Question `amc_practice_amc8_number_theory_template:c1-322`. Answer **130** (choice E, index 4). Variant (area 162, 18 largest tiles, SMALLEST perimeter): **66**.
Parent: `2026-12-01-sixty-wide-tiles` (its scenes are named below). Contract: `narration.json` (50 lines) + `verify.py`.

Prompt (verbatim): "A rectangle with whole-number sides has area \(300\) square cm. It is covered exactly by \(12\) identical square tiles, and these are the largest square tiles with whole-number sides that can cover it exactly. What is the greatest possible perimeter, in cm?"
Choices: A 35, B 65, C 70, D 80, E 130. The letters x, y (tile counts) are purple italic `#7b61ff`.

## Rules for every scene
- 1920×1080, stage above y ≈ 860; numbers ≥ 48 px, rows ≥ 56 px, `\dfrac`, one equation per row. Shown == said, line by line.
- Prompt card AND the choice row are on screen from question L1. Reveals: chime at the END of the line.
- `caption_digits` is on with a `captions` map. Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before the pause: no tile grid in the rectangle, no 25, no tile side 5, no side lengths.
- 130, a ✓ on E: not before sol1-cases L7. L6 shows `65 × 2 = ☐`.
- 66: not before variant-answer L6. L5 shows `33 × 2 = ☐`.

## Figure
Before the pause: rectangle outline 700 × 400 px, label "area = 300 cm²" inside, one tile icon beside it with "× 12". Sides unlabelled; read as a
true-scale drawing its perimeter would be 72, not near 130 (asserted). After the pause: grids in tile units, same tile size for every case,
small grey note "every small tile: 5 by 5" (they are to scale); cell 54 px in sol1-cases (the 12 × 1 strip is 648 × 54), 40 px in variant-answer.
The loose tile icon must not work as a ruler either: 110 px beside the 620 px outline (question, variant), asserted in `verify.py`.

## Scenes
- **intro**: the figure (area label waits for question L2); a dot walks around the outline on "how far around".
- **question** (parent `question`): L2 area; L3 "× 12"; L4 "largest"; L5 "greatest possible perimeter"; L6 chips pulse.
- **asked** (parent `asked`): L1–L2 rows "tile side = biggest number dividing both sides" and "= GCF". L3 the outline glows, "longest trip around?".
- **sol1-setup** (parent `sol1-setup`): L1 `300 ÷ 12 = 25` beside the tile. L2 tile labelled 5 × 5. L3 `x × y = 12`. L4 rule row.
  L5 parent's merge demo: 4 × 2 small grid, both 2 × 2 blocks become one tile each.
- **sol1-cases** (parent `sol1-cases` table, columns grid | sides | sum | perimeter): L1 rows 1 × 12, 2 × 6, 3 × 4. L2 the 2 × 6 grid merges into 3 big
  tiles, row struck red. L3 4 × 3 grid, sides 15 and 20. L4 `15 + 20 = 35`, `35 × 2 = 70`. L5 strip, sides 5 and 60. L6 `5 + 60 = 65`,
  `65 × 2 = ☐`. L7 **130**, E gets ✓ (chime).
- **sol2** (new; table on the right, on the left one outline that gets thicker row by row, "not to scale"): columns rectangle | tile side | 300 ÷ tile area.
  L1 row "area stays 300: thinner = longer perimeter". L2 two outlines, 1 × 300 "around 602" and 15 × 20 "around 70" (not to scale).
  L4 1 × 300 | 1 | 300. L5 2 × 150 | 2 | 75. L6 3 × 100 | 1 | 300 and 4 × 75 | 1 | 300.
  L7 5 × 60 | 5 | 12, green, "stop". L8 down-arrow "thicker: shorter perimeter". L9 `(5 + 60) × 2 = 130`. L10 "Pick this when" card.
- **traps** (red cards): below. The choice row stays on top (E green ✓); each wrong chip is struck there.
- **variant / try2**: outline "area = 162 cm²", tile "× 18", the full question card; "smallest" underlined. No choices.
- **variant-answer**: L1 `162 ÷ 18 = 9`, tile 3 × 3. L2 rows 1 × 18, 2 × 9, 3 × 6. L3 strike 3 × 6. L4 3 by 54: `57 × 2 = 114`.
  L5 6 by 27: `33 × 2 = ☐`. L6 **66** (green).
- **recap**: L1, L2 cards. L3 `<SignOff text="Enjoy the snack!" />`.

## Traps (one line each)
- D 80: the 2 × 6 grid, a 10 by 30 rectangle; its largest tile has side 10, and 3 of them cover it. (L1–L2)
- C 70: the 15 by 20 rectangle, allowed but not the greatest. (L3)
- B 65: 5 + 60, one pair of sides. (L4)
- A 35: 15 + 20, not doubled. (L5)

## Thumb
Chip "AMC 8 Practice", hook **"How Far Around?"** (last word red). Figure: the pre-pause outline with "area 300" and the tile icon "× 12".
No grid (the parent-style strip would draw the answer), no side lengths, no choices.
Title: "Area 300, 12 Big Tiles: Max Perimeter | AMC 8 Number Theory".
