# Build brief: 2026-12-28-fourteen-numbers-two-rows-of-seven

Question `amc_practice_amc10_mock_test_template:c2-038` (AMC 10, level 4). Answer **B = 429** (index 1). Variant (top row 6 cells, bottom row 3, numbers 1-9) answer **48**.
Parent: `2026-12-15-seven-cars-one-siding` (same path map, same 429).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "The numbers \(1,2,3,\dots,14\) are placed in a \(2\times7\) grid, one number in each cell. Every row increases from left to right and every column increases from top to bottom. In how many ways can this be done?"
Choices: A \(132\), B \(429\), C \(1430\), D \(1716\), E \(3432\).

## What differs from the parent
No cars, siding, IN / OUT or first-car table: the object is a number grid. The parent's solution 2 (path map) is solution 1 here, with top = right and bottom = up.
Solution 2 is new (the flip). Choices differ: here C is 1430 and D is 1716; there is no 572. The parent's variant (six cars, 10) is replaced.

## Shared figures
- **Number grid**: 2 rows x 7 columns, cells 120 px. Full-size position: left x = 540, top y = 250 (spans x 540-1380, y 250-490). Top-row numbers green `#0cc281`,
  bottom-row numbers purple `#7b61ff`, everywhere. Small grid: 2 x 3, same cells.
- **List chips**: T (green) and B (purple) in a line, chip 80 px wide, 14 chips = 1120 px plus gaps.
- **Path map**: 8 x 8 corners, corner (i, j) = i tops, j bottoms, at (200 + 96 i, 830 - 96 j): (0,0) bottom left at (200, 830), (7,7) top right at (872, 158).
  Diagonal dashed; the side above it greyed and empty. Numbers 48 px, up to 3 digits, set just off the corner dots or in white discs; widen the pitch sideways if they touch.
  Axis words: "top →" to the right of the lowest row (not under it: captions start at y ~ 860), "bottom ↑" on the left.
```
j=0: 1 1 1  1  1   1   1   1     (i = 0..7)
j=1:   1 2  3  4   5   6   7
j=2:     2  5  9  14  20  27
j=3:        5 14  28  48  75
j=4:          14  42  90 165
j=5:              42 132 297
j=6:                 132 429
j=7:                     429
```

## Not on screen too early
- 429 (map or badge) and any highlight on B: not before sol1-map L7; the B badge only at L8. The top two corners show nothing (or "?") until then. The choices row itself is fine.
- 132 and 297 on the map appear at sol1-map L6 ("Keep adding") or L7. No counter may run past a choice value.
- "Next to the 1 or below it" (the hook's answer): not before sol1-small L2.
- 3432: apart from the choices row, not before sol2-flip L2. 3003 not before sol2-count L3.
- Corner (6, 3) = 48 is on the map in solution 1 like any other corner: never highlight it there. Do not show the map in `variant` or `try2`. 48 as an answer not before variant-answer L1.

## Scenes
- **intro**: empty 2 x 7 grid from frame 0, tray of loose tiles 1-14 below it. L0 arrows "→ bigger" along a row and "↓ bigger" down a column. L1 tile 2 lifts out of the tray with "?"; it lands nowhere.
- **question**: L0 full question card with the grid. L1 numbers 1 to 14, "2 rows", "7 columns" marked. L2 row arrow. L3 column arrow. L4 the choices row.
- **asked**: L0 one cell with "<" to its right neighbour and "<" (turned) to the one below. L1 goal pill "count every grid that follows both rules".
- **try1**: pause card.
- **sol1-small**: 2 x 3 grid. L0 empty, tiles 1-6. L1 1 lands top left. L2 two ghost 2s: right of 1, and below 1. L3 1 on top, 2 and 3 in the bottom row; the cell above 3 glows empty.
  L4 a ghost tile "4 or more" drops into it, red ✗ "goes down". L5 the five grids, one by one, each with a tick (top / bottom): 123/456, 124/356, 125/346, 134/256, 135/246; label "5 grids".
- **sol1-rule**: 2 x 7 grid. L0 tiles line up 1, 2, 3, ... 14. L1 1, 2, 3, 4, 5 land one by one as top, top, bottom, top, bottom (top 1 2 4, bottom 3 5); a caret marks each row's next free cell.
  L2 what-if: a ghost 6 skips a top cell (lands in top column 5), then a ghost 7 lands in column 4: `7 > 6` red ✗, both fade. L3 arrow from a bottom cell to the filled cell above it.
  L4 counters "top 3 / bottom 2" and the rule `bottom ≤ top`. L5 the grid turns into 14 chips (use top 1 2 4 6 7 10 12, bottom 3 5 8 9 11 13 14: T T B T B T T B B T B T B B).
- **sol1-map**: L0-L1 the small grid 125/346 = T T B B T B walked as right, right, up, up, right, up. L1 dashed diagonal, greyed side. L2 the rule at corner (4, 2): `5 + 4 = 9` (left 5, below 4).
  L3 row j=0. L4 row j=1. L5 row j=2. L6 rows j=3 to j=5 and corner (6, 6) = 132; ring on (3, 3) = 5 with the "5 grids" label. L7 corner (7, 6): `132 + 297 = 429`.
  L8 one arrow up to (7, 7) = 429 (nothing from the left), answer badge **B 429**.
- **sol2-flip**: L0 "all lists - bad lists". L1 14 slots, seven marked "top". L2 `C(14,7) = 3432`. L3 the example T T B B B T B T T B T B T B; running counts; red line after chip 5 (2 tops, 3 bottoms).
  L4 `7 T, 7 B`; first part `2 T, 3 B`, rest `5 T, 4 B`. L5 the rest flips chip by chip to B T B B T B T B T. The first 5 chips never move.
- **sol2-count**: L0 first part `2 T, 3 B`, rest `4 T, 5 B`, total `6 T, 8 B`. L1 a 6-and-8 list with "8 > 6, so the bottom must get ahead". L2 the flip runs back to the 7-and-7 list.
  L3 two columns joined by lines, "bad lists ↔ lists with 6 on top"; `C(14,6) = 3003`. L4 `3432 - 3003 = 429`. L5 chip "big grid? flip and subtract".
- **traps**: L0 card A `132` = "2 x 6 grid" (corner (6, 6)). L1 card C `1430` = "2 x 8 grid". L2 card E `3432` = "all lists". L3 card D `1716 = 3432 ÷ 2`. L4 a bar of 3432 with 3003 red (87.5 % of its length), half mark at 1716.
- **variant**: L0 grid with a 6-cell top row and a 3-cell bottom row under its first three cells. L1 tiles 1-9, both rules, "how many ways?". **try2**: pause, no map.
- **variant-answer**: L0 the map again, 6 steps right and 3 up marked (just one legal path, e.g. all six rights first). L1 corner (6, 3): `28 + 20 = 48` (left 28, below 20), green badge 48.
  L2 `C(9,3) - C(9,2) = 84 - 36 = 48`, small note "flipped lists: 2 on top, 7 on the bottom".
- **recap**: L0 1 placed, the two 2s from sol1-small. L1 tiles in order with their T / B chips. L2 "rows + columns → bottom never ahead". L3 `<SignOff text="See you at the next one!" />`.

## Traps in one line each
A 132: the 2 x 6 grid · C 1430: the 2 x 8 grid · D 1716: half of 3432, but 3003 of the 3432 lists are bad · E 3432: ignores the column rule.

## Thumb
Chip "AMC 10 Practice", hook **"Fill This Grid"** ("Grid" red). Figure: the empty 2 x 7 grid with 1 in the top left cell, a "→" and a "↓" arrow, and loose tiles 2, 3, 4 with a "?". No path map, no T / B chips, no 14 placed, no count.

## As built (Composition.tsx)
- Choices row shows from the first frames of `question`, `asked` and `try1` (not at L4), under the question card. Variant card uses its own wording (6 + 3 cells).
- sol1-map: map pitch 105 x 96, origin (260, 805); rings (not arrows) mark the two sources of (7, 6) and of (6, 3); path map in `variant-answer` shows no numbers until 28 / 20 / 48 are spoken.
- sol2: chip rows at y 440; sol2-count L3 pairs three bad lists with their flips, `C(14,6) = 3003` left, `3432 - 3003 = 429` right.
- Answer badges: "B · 429" (sol1-map L8) and "48" (variant-answer L2), chime at the end of the line.
- After review: card + choices stand from the first frame of `question`; no totals over the chips while they flip; `variant-answer` L1 fills in the map numbers around (6, 3).
