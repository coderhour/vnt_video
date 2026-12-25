# Build brief: 2026-12-24-slanted-street-every-block
AMC 8-style, `amc_practice_amc8_counting_template:c1-473` (level 4). Answer **25** (choice D, index 3). Variant: 3 by 3 grid, all diagonals: **63**.
Nearest: `2026-10-30-grid-routes` (NEAR). Its street grid and corner table help; the diagonals and the three-way sums are new.
Prompt (verbatim): "Every block in the grid has a diagonal street. Moving only right, up, or diagonally up and to the right along the streets, how many different routes go from \(A\) to \(B\)?"
Choices A-E: 10, 16, 22, 25, 26.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920x1080, y down.

## Figure
- Grid corner (x, y), x right 0-3, y up 0-2. Unit 230 px: px = 615 + 230x, py = 730 - 230y. A = (615, 730), B = (1305, 270). Shift left by 260 when a side panel is open.
- Every block has a diagonal from its lower left to its upper right corner, same dark stroke as the streets. Letters A and B beside the grid; choice letters in round chips.
- No labelled length, nothing to measure: true scale is fine before the pause.

## Not on screen before
- Any corner number: `sol1` L1. "13 + 7 + 5 = ?" at B: L10. **25 and the tick on D: `sol1` L11.** Totals 10, 12, 3: `sol2` L3, L5, L6.
- Variant's top row: `variant-answer` L2, 25: L3, **63: L5.** Hide the choice row from `variant` on.

## Scenes
- **intro**: frame 0 the grid, walker at A, "?" at B; the three arrows right, up, diagonal pulse at A.
- **question**: L2 count 3 along the bottom, 2 up the left, then the six diagonals flash. L3 the three arrows at A. L4 B glows. L5 chips pulse one by one.
- **asked**: L1 walker at (1, 0) with its three arrows. L2 one diagonal beside "right then up", same end corner. Sample route with step count.  **try1**: PauseCard, countdown 5.
- **sol1**: L2 ones along the bottom and left. L3 ring on (1, 1). L4 three coloured arrows into it: left blue, below green, diagonal purple (keep these colours).
  L5 `1 + 1 + 1 = 3`. L6 (2, 1): `3 + 1 + 1 = 5`. L7 (3, 1): `5 + 1 + 1 = 7`. L8 (1, 2): `1 + 3 + 1 = 5`. L9 (2, 2): `5 + 5 + 3 = 13`.
  L10 B: `13 + 7 + 5 = ?`. L11 **25**, strong beat, chip D green.
- **sol2**: three columns "0 diagonals", "1 diagonal", "2 diagonals". L2 step tiles R R R U U. L3 `5 × 4 / 2 = 10`. L4 tiles R R U D. L5 `4 × 3 = 12`. L6 tiles R D D in its three orders, `3`.
  L7 a third diagonal pokes out above the grid, crossed out. L8 `10 + 12 + 3 = 25`. L9 pill "Add the neighbors".
- **traps** (red cards): L1 A, a route with no diagonal. L2 C `10 + 12`, "two diagonals missing". L3 B `10 + 6`. L4 the diagonal from A, then its five ways on from (1, 1) to B. L5 E `10 + 12 + 3`, "26 is one more".
- **variant** / **try2**: 3 by 3 with nine diagonals, unit 185: px = 680 + 185x, py = 800 - 185y. Countdown 5.
- **variant-answer**: L1 rows 1 1 1 1, 1 3 5 7, 1 5 13 25 drop in. L2 `1 + 5 + 1 = 7`. L3 `7 + 13 + 5 = 25`. L4 `25 + 25 + 13 = ?`. L5 **63**.
- **recap**: L1 three arrows into one corner. L2 a 2-arrow and a 3-arrow corner, then SignOff "See you soon!".

## Traps, one line each
A 10 = no diagonals. B 16 = 10 + 6, one route per diagonal. C 22 = 10 + 12, two-diagonal routes missed. E 26: no slip behind it, one more than 10 + 12 + 3.

## Thumb
Chip "AMC 8 Practice", hook **"Take the Slant?"** (last word red). The 3 by 2 grid with all six diagonals, walker at A, flag at B. No numbers, no choice row.
