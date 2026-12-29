# Build brief: 2026-12-24-one-shortcut-mid-grid
AMC 8-style, `amc_practice_amc8_counting_template:c1-470` (level 4). Answer **24** (choice C, index 2). Variant: 4 by 3 grid, diagonal from (2, 1) to (3, 2): **41**.
Nearest: `2026-10-30-grid-routes` (NEAR: a street is added here, not a corner blocked). Its street grid and corner table help. Sibling: `2026-12-24-slanted-street-every-block`.
Prompt (verbatim): "A diagonal street crosses one block, as shown. Moving only right, up, or along the diagonal street toward \(B\), how many different routes go from \(A\) to \(B\)?"
Choices A-E: 20, 21, 24, 26, 28.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920x1080, y down.

## Figure
- Grid corner (x, y), x right 0-3, y up 0-3. Unit 180 px: px = 690 + 180x, py = 800 - 180y. A = (690, 800), B = (1230, 260). Shift left by 280 when a side panel is open.
- One diagonal street from (1, 1) to (2, 2), across the middle block, same dark stroke. Letters A and B beside the grid; choice letters in round chips.
- No labelled length, nothing to measure: true scale is fine before the pause.

## Not on screen before
- 20 as a count: `sol1` L4. The 2s: L6, L8. 4: L9. **24 and the tick on C: `sol1` L11.** Corner numbers: `sol2` L2.
- Variant 35: `variant-answer` L1, 6: L4, **41: L5.** Hide the choice row from `variant` on.

## Scenes
- **intro**: frame 0 the grid with its diagonal, walker at A, "?" at B.
- **question**: L2 count 3 along the bottom, 3 up the left. L3 diagonal pulses purple. L4 the arrows right, up, diagonal, then B glows. L5 chips pulse one by one.
- **asked**: L1 two tags "skip it" / "take it". L2 a blue route RRRUUU, then a purple route R U diagonal R U.  **try1**: PauseCard, countdown 5.
- **sol1**: two columns, "skip the diagonal" and "take the diagonal". L2 step tiles R R R U U U. L3 `6 × 5 × 4 = 120`. L4 `120 ÷ 6 = 20`. L5 ring on (1, 1). L6 its two ways in, `2`.
  L7 walker slides along the diagonal to (2, 2). L8 two ways out, `2`. L9 `2 × 2 = 4`, the four routes drawn small. L10 `20 + 4 = ?`. L11 **24**, strong beat, chip C green.
- **sol2**: clean grid. L2 ones, left + below arrows. L3 1 2 3 4. L4 1, 3, then ring on (2, 2). L5 three arrows in, `3 + 3 + 2 = 8`. L6 `8 + 4 = 12`. L7 1 4 12, `12 + 12 = 24`. L8 two pills.
- **traps** (red cards): L1 A "diagonal forgotten". L2 B `20 + 1`. L3 E `20 + 4 + 4`. L4 D `20 + 6`, beside the four diagonal routes.
- **variant** / **try2**: grid 4 by 3, px = 600 + 180x, py = 800 - 180y; diagonal from (2, 1) to (3, 2). Countdown 5.
- **variant-answer**: L1 `(7 × 6 × 5) / 6 = 35`. L2 URR RUR RRU into (2, 1), `3`. L3 two ways from (3, 2) to B, `2`. L4 `3 × 2 = 6`, `35 + 6 = ?`. L5 **41**.
- **recap**: L1 `skip + take`. L2 `ways in × ways out`, then SignOff "See you soon!".

## Traps, one line each
A 20 = no diagonal. B 21 = one extra route only. D 26: no slip behind it, it would need six diagonal routes. E 28 = 20 + 4 + 4, the four counted twice.

## Thumb
Chip "AMC 8 Practice", hook **"Cut the Corner?"** (last word red). The 3 by 3 grid with the one diagonal, walker at A, flag at B. No numbers, no choice row.

## As built (Composition.tsx)
- Grid px = 380 + 180x, py = 800 - 180y when the side panel (x 1040+) is open; centred (690) only in intro. A and B sit beside the grid at 1.55 x label size; top and left braces carry the 3s.
- sol1: two columns (skip it x 1040, take it x 1520), four small routes in a 2 by 2 block, `20 + 4 = ?` under the skip column, choice row at y 748 turns C green on "Choice C".
- sol2: left + below card, the three sums stack and stay (3+3+2=8, 8+4=12, 12+12=24); corner numbers stay on the grid.
- traps: four red cards A, B, E, D (spoken order) with struck chips; the four diagonal routes sit under D.
- variant and recap: one card per spoken line, so no card waits half empty.
- variant grids: px = 300 + 180x (variant), 150 + 150x (answer); pauses are small grids on the left, countdown on the right.
- Thumb: "Cut the / Corner?", the grid with its diagonal in violet, walker at A, no numbers.
