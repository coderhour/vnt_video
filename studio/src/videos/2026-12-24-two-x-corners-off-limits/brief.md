# Build brief: 2026-12-24-two-x-corners-off-limits
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-263` (level 4). Answer **14** (choice B, index 1). Variant: 4 by 3 grid, X one step in from each end: **7**.
Nearest: `2026-10-30-grid-routes` (NEAR: one X, no overlap to add back). Its street grid, X mark and route drawing help.
Prompt (verbatim): "The figure shows a 4 by 4 grid of streets. Moving only right or up along the streets, how many shortest routes go from \(A\) to \(B\) without passing through either corner marked X?"
Choices A-E: 12, 14, 24, 30, 46.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920x1080, y down.

## Figure
- Grid corner (x, y), x right 0-4, y up 0-4. Unit 140 px: px = 680 + 140x, py = 800 - 140y. A = (680, 800), B = (1240, 240). Shift left by 280 when a side panel is open.
- X marks (white disc, red X) on lower X = (1, 1) and upper X = (3, 3). Streets run through them as usual. Letters A and B beside the grid; choice letters in round chips.
- No labelled length, nothing to measure: true scale is fine before the pause.

## Not on screen before
- 70: `sol1` L3. 2: L5. 20: L6. 40: L7, L8. 6: L11. 24 as a count of routes: L13. **14 and the tick on B: `sol1` L15.**
- Before the pause show at most sample routes that hit an X, never a list of good ones.
- Variant 35: `variant-answer` L1, 20 and 20: L2, 12: L3, **7: L5** (the factor 7 in L1 is fine). Hide the choice row from `variant` on.

## Scenes
- **intro**: frame 0 the grid with both X marks, walker at A, "?" at B.
- **question**: L2 right and up arrows at A. L3 both X marks pulse, B glows. L4 chips pulse one by one.
- **asked**: L1 small arrows A to lower X, then B back to upper X. L2 a sample route through the lower X turns red.  **try1**: PauseCard, countdown 5.
- **sol1**: running sum bar at the right. L2 eight step boxes, 4 "up". L3 `(8 × 7 × 6 × 5) / (4 × 3 × 2 × 1) = 70`. L4 the 24 below glows, "24 orders". L5 two short ways to (1, 1), `2`. L6 3 by 3 part to B, `(6 × 5 × 4) / 6 = 20`. L7 `2 × 20 = 40`.
  L8 the grid turns half a turn onto itself, second `40`. L9 `70 - 40 - 40 = -10`, shake. L10 a route through both X marks, crossed off twice. L11 the 2 by 2 part between the X marks, `4 × 3 / 2 = 6`. L12 parts labelled 2, 6, 2. L13 `2 × 6 × 2 = 24`.
  L14 `70 - 40 - 40 + 24 = ?`. L15 **14**, strong beat, chip B green.
- **sol2**: clean grid. L2 RU and UR land on X (red), RR and UU stay (green). L3 start fixed to (2, 0); ends (2, 4) then RR, or (4, 2) then UU. L4 the straight street (2, 0) to (2, 4), `1`.
  L5 the 2 by 2 part from (2, 0) to (4, 2), `6`. L6 `6 + 1 = 7`, mirror gives `7`. L7 `7 + 7 = 14`, pill "X beside A and B".
- **traps** (red cards): L1 C a route through both. L2 D `70 - 40 = 30`. L3 E `70 - 24 = 46`. L4 A the two edge routes RRRRUUUU and UUUURRRR, `14 - 2 = 12`.
- **variant** / **try2**: grid 4 by 3, unit 150: px = 660 + 150x, py = 780 - 150y; X at (1, 1) and (3, 2); L2 small arrows A to the lower X, B back to the upper X. Countdown 5.
- **variant-answer**: L1 `(7 × 6 × 5) / 6 = 35`. L2 `2 × 10 = 20`, second `20`. L3 `2 × 3 × 2 = 12`. L4 `35 - 20 - 20 + 12 = ?`. L5 **7**; then draw the seven routes faintly.
- **recap**: L1 two overlapping circles, `40`, `40`, middle `24` added back. L2 SignOff "See you next time!".

## Traps, one line each
A 12 = 14 without the two edge routes. C 24 = through both. D 30 = 70 - 40, one X only. E 46 = 70 - 24, only the overlap removed.

## Thumb
Chip "AMC 8 Practice", hook **"Dodge Both!"** (last word red). The grid with both X marks, walker at A, flag at B. No route, no numbers, no choice row.
