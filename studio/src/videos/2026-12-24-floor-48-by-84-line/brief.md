# Build brief: 2026-12-24-floor-48-by-84-line

Answer **10** (index 1, second choice). Variant (40 × 72) answer **13**.
NEAR, but the closest video is `2026-11-19-diagonal-30-by-18` (diagonal over unit squares): its ride-along-the-diagonal scene (sol1-walk) can be adapted.
Here the tile size must be found first, and the line meets no grid point on the way, so its "double crossing" fix is not needed.

Question `amc_practice_amc8_number_theory_template:c1-319` (level 4). `narration.json` and `verify.py` are the contract.

Bank prompt (verbatim): "A \(48\) ft by \(84\) ft floor is covered exactly by the largest possible identical square tiles with whole-number sides. A straight line is drawn from one corner of the floor to the opposite corner. Through the inside of how many tiles does it pass?"
Choices in order: \(7\), \(10\), \(11\), \(12\), \(28\)

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines below are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat. Last recap line: `<SignOff start={at(scene, 2, 0.1)} …>`.

## Not on screen before
- Any tile grid, the tile side 12, or 4 × 7: sol1-tile (12 at L4, grid at L5). A running tile count: sol1-walk L1 onward. 10 as a result: sol1-answer L3.
- 8 ft, 5 × 9: variant-answer L1–L2; 13: variant-answer L5.

## Shared figure
Before the pause: floor 900 × 600 px (NOT the real 84 : 48; asserted), labels 84 ft (bottom) and 48 ft (left), plain texture, one loose square tile with "?" beside it.
After the pause: floor to scale, 7 columns × 4 rows, tile 130 px, bottom left at (180, 780). Line from bottom left to top right.

## Scenes
- intro: plain floor, the line slices it corner to corner. No numbers.
- question: L2 labels 48 ft, 84 ft; L3 the "?" tile; L4 the line draws; L5 chips.
- asked: L1 two job cards "1 tile" "2 line"; L2 a small inset: a line through one square ✓, touching a corner ✗ (generic, no count).
- sol1-tile: L1 tile slides along both sides. L3 ladder: 48, 84 → 24, 42 → 12, 21 → 4, 7 with 2, 2, 3 at the side. L4 2 × 2 × 3 = 12. L5 the grid drops in, "12 ft", 4 rows, 7 columns.
- sol1-walk: L1 a dot starts, first tile lights, "1". L2 the dot crosses one edge, the next tile lights (then stop: no total yet). L3 6 vertical lines, then 3 horizontal lines light, labels 6 and 3. L4 inset of four tiles meeting, the line through the point. L5 row 4/7 "lowest terms", inset fades.
- sol1-answer: L1 1 + 6 + 3; L2 the dot rides the whole line, tiles light without a counter; L3 **10**, chip ✓.
- sol2: L2 one column with one tile, one with two. L3 7/4 = 1¾. L4 mark at 1¾ in column 2. L5 marks at 3½ (column 4), 5¼ (column 6). L6 numbers 1 2 1 2 1 2 1 under the columns, sum 10. L7 "when to pick" card.
- traps: L1 **11** row tags 4 and column tags 7, the starting tile carries both. L2 **7** one dot per column, columns 2, 4, 6 get a second dot. L3 **12** a single tile with "12 ft". L4 **28** whole grid lit, then 18 tiles go grey (don't show 18).
- variant: plain floor 900 × 600, labels 40 ft, 72 ft, "largest whole-number square tiles".
- variant-answer: L1 GCF 8; L2 grid 5 rows × 9 columns (to scale, tile 100 px); L3 1, 8 lines, 4 lines; L4 1 + 8 + 4; L5 **13**.
- recap: L1 dot crossing lines, +1 each; L2 a meeting point the line passes beside; L3 sign-off "See you at the next one!".

## Traps in one line
7 = one tile per column; 11 = 4 + 7, starting tile twice; 12 = the tile's side; 28 = all the tiles.

## Thumb
Hook "Which Tiles Break?" (red "Break?"). Figure: plain floor labelled 48 and 84 with a red line and a cracked "?" tile. No grid (it would give 4 × 7), no tile size.
