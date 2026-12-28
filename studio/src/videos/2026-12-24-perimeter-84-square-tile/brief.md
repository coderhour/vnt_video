# Build brief: 2026-12-24-perimeter-84-square-tile
Question `amc_practice_amc8_number_theory_template:c1-321`. Answer **6** (choice D, index 3). Variant (perimeter 210, largest tile 3): **12**.
Parent: `2026-12-14-perimeter-100-no-factor` (its scenes are named below). Contract: `narration.json` (50 lines) + `verify.py`.

Prompt (verbatim): "A rectangle with whole-number sides has perimeter \(84\) cm. The largest square tile with a whole-number side that covers it exactly has side \(2\) cm. How many such rectangles are there, if an \(a\) by \(b\) rectangle and a \(b\) by \(a\) rectangle count as the same?"
Choices: A 3, B 4, C 5, D 6, E 10. The letters x, y (tile counts) are purple italic `#7b61ff`.

## Rules for every scene
- 1920×1080, stage above y ≈ 860; numbers ≥ 48 px, rows ≥ 56 px, `\dfrac`, one equation per row. Shown == said, line by line.
- Prompt card AND the choice row are on screen from question L1. Reveals: chime at the END of the line.
- `caption_digits` is on with a `captions` map. Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before the pause: no 21, no 3 × 7, no split list, no side lengths, no tile grid inside the rectangle.
- 6 as the count, green survivor rows or a ✓ on D: not before sol1-list L8. L7 shows `10 − 4 =` with an empty box.
- 12 as the variant's count: not before variant-answer L5. (12 in sol2 as "good numbers" is fine.)

## Figure
Plain rectangle 700 × 400 px, parent style, pill "perimeter = 84 cm", and a separate tile icon labelled "2 cm". Sides carry no numbers
or letters, so nothing works as a ruler (the answer is a count anyway).

## Scenes
- **intro**: three rectangles side by side, all with the same drawn perimeter, a "?" in each; pill and "2 cm" tile below.
- **question** (parent `question`): L2 highlight whole-number sides and perimeter; L3 largest tile, side 2; L5 the 90° turn with "= same"; L6 chips pulse.
- **asked**: L1 a red dot walks around the rectangle and lights each side, row `length + width = 42`. L2 one tile sweeps along both sides. L3 row `GCF(length, width) = 2`. Choice row bottom-left.
- **sol1-tiles** (new): L1 labels "x tiles", "y tiles" (a few tiles, then dots: not a countable grid). L2 rows `2x`, `2y`. L3 `2x + 2y = 42`, then `x + y = 21`.
- **sol1-catch** (new; idea from `2026-12-01-biggest-tile-four` sol1-catch): L2 a 3 × 18 grid of small tiles (cell 80 px); the 3 × 3 blocks
  merge into 6 big tiles, one labelled "side 6". L3 row "x and y share no factor except 1".
- **sol1-list** (parent `sol1-list` + `sol1-two` table): 10 chips `1 × 20` … `10 × 11` in 2 rows of 5, headed "in tiles". L1–L2 chips fill, counter 10.
  L3 rule card "a shared factor also divides x + y = 21". L4 `21 = 3 × 7`, suspect cards 3 and 7. L5 strike 3, 6, 9. L6 strike 7.
  L7 `10 − 4 = ☐`. L8 **6**, chips 1, 2, 4, 5, 8, 10 go green, D gets ✓. L9 those short sides light up; tag "real sides = 2 × tiles".
- **sol2** (parent `sol2`, grid 1–20 in 2 rows of 10): L2 strike 3, 6, 9, 12, 15, 18 (−6). L3 strike 7, 14 (−2). L4 `20 − 8 = 12`.
  L5 arc 5 ↔ 16, two mini rectangles, `12 ÷ 2 = ☐`. L6 box fills 6. L7 "Pick this when" card.
- **traps** (parent 2 × 2 red cards): below.
- **variant / try2** (parent): pill "perimeter = 210", tile icon "3". No choices.
- **variant-answer** (parent layout): L1 `210 ÷ 2 = 105`, `105 ÷ 3 = 35`. L2 `35 = 5 × 7`. L3 17 chips with short side 1–17; strike 5, 10, 15, then 7, 14.
  L4 `17 − 5 = ☐` (short sides shown as 17 `x × y` chips, 5 per row). L5 **12** (green).
- **recap**: L1, L2 rule cards. L3 `<SignOff text="Bye for now!" />`.

## Traps (one line each)
- E 10: every split of 21, no factor check. (L1)
- B 4: counted the crossed-out rows 3, 6, 7, 9. (L2)
- C 5: also crossed out 1 × 20 because 1 divides both; a shared 1 is always fine. (L3–L4)
- A 3: halved the list of 6, which has no repeats. (L5–L6)

## Thumb
Chip "AMC 8 Practice", hook **"How Many Fit?"** (last word red). Figure: three outline rectangles of different shapes with "?" sides and the
small green tile "2 cm". Drop the parent's "Indra" slip. No 6, no 10, no split list, no choices.
Title: "Perimeter 84, Biggest Tile 2 cm | AMC 8 Number Theory".
