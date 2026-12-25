# Review: 2026-12-24-cubes-sum-by-seven
Blind answer 2 (C), variant 4: both agree; verify.py recomputes them. No parent leftovers.
1. MUST sol1-cycle 6-7: tile 8 reads "8³ = 7 + 1", which is false (8³ = 512). Take the row off the tile; show "8 = 7 + 1" as its own equation beside it.
2. MUST sol1-cycle 2-7: the remainder circles cover the bottom of the "7 + 1" rows. Taller tiles.
3. MUST sol2 5: "5050 = 5047" stands alone for 10 frames before "+ 3" (false equation). Show 5050 when said, then "= 5047 + 3" together.
4. NICE sol2 6: the greying hits "5050 =" too; only the 5047 should grey out.
5. NICE sol1-cycle: second rows mix "= 63 + 1" and "119 + 6". Same form for all, no "=".
6. NICE question: "remainder" / "divided by 7" are lighter than the text around them, and the card reflows when they get marked. Constant weight.
7. NICE asked 1: the "6 left over" chip nearly touches the last 7. Lower it.

## Fixed
1. Tile 8 shows only 8³ and its remainder; "8 = 7 + 1" stands beside it, above "8 × 8 × 8 acts like 1 × 1 × 1".
2. Tiles are 320 high; the circles clear the working rows.
3. 5050 appears when said, then "= 5047 + 3" in one step.
4. Only the 5047 greys out.
5. All second rows are written without "=".
6. Constant weight in the question card, no reflow.
7. Chip lowered.
