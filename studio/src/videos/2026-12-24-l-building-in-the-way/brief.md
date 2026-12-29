# Build brief: 2026-12-24-l-building-in-the-way
AMC 8-style, `amc_practice_amc8_counting_template:c1-476` (level 4). Answer **66** (choice C, index 2). Variant: 4 by 4 grid, L turned around: **40**.
Parent: `2026-10-30-grid-routes` (TWIN: one blocked corner). Reuse its street grid, route drawing and corner table; the building is new. Sibling: `2026-12-24-around-the-square-park`.
Prompt (verbatim): "An L-shaped building covers three blocks, and there are no streets inside it. Moving only right or up along the streets, how many different routes go from \(A\) to \(B\)?"
Choices A-E: 36, 60, 66, 96, 126.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920x1080, y down.

## Figure
- Grid corner (x, y), x right 0-5, y up 0-4. Unit 140 px: px = 610 + 140x, py = 800 - 140y. A = (610, 800), B = (1310, 240). Shift left by 280 when a side panel is open.
- Building = grey L, polygon through corners (1,1) (3,1) (3,2) (2,2) (2,3) (1,3), tag "Building". Its outside walls ARE streets, drawn as dark as the rest.
- Missing streets: (1,2)-(2,2) and (2,1)-(2,2) only. Inner corner = (2, 2). It lies on two outside walls, which go on right to (3, 2) and up to (2, 3).
- No labelled length, nothing to measure: true scale is fine before the pause. Choice letters in round chips.

## Not on screen before
- The two missing streets as dashed ghosts: `asked` L2 (no highlight on the inner corner yet). Ring on the inner corner: `sol1` L1.
- 126 as a count: `sol1` L8. 6: L10. 10: L11. 60: L12. **66 and the tick on C: `sol1` L13.**
- Variant: dead end mark `variant-answer` L1, 70: L3, 30: L5, **40: L6.** Hide the choice row from `variant` on.

## Scenes
- **intro**: frame 0 the grid with the grey L, a walker at A, "?" at B.
- **question**: L2 count 5 along the bottom, 4 up the left. L3 L pulses. L4 right and up arrows at A, B glows. L5 chips pulse one by one.
- **asked**: L1 outside walls glow green. L2 the two ghost streets flash red dashed.  **try1**: PauseCard, countdown 5.
- **sol1**: L1 ring at (2, 2). L2 the two arrows in, each crossed out. L3 big X on (2, 2). L4 plan card `all routes - routes through the corner`.
  L5 nine step boxes, 4 filled "up". L6 `9 × 8 × 7 × 6 = 3024`. L7 `4 × 3 × 2 × 1 = 24` orders. L8 `3024 ÷ 24 = 126`. L9 purple 2 by 2 part from A, four step boxes. L10 `4 × 3 / 2 = 6`. L11 orange 3 by 2 part to B, `5 × 4 / 2 = 10`.
  L12 `6 × 10 = 60`, then `126 - 60 = ?`. L13 **66**, strong beat, chip C green.
- **sol2**: clean grid. L2 ones, then left + below arrows. L3 1 2 3 4 5 6. L4 1 3 0 4 9 15. L5 1 4 4 8 17 32. L6 1 5 9 17 34, `34 + 32 = 66`. L7 two pills.
- **traps** (red cards): L1 E, a route straight through the L. L2 B `6 × 10`. L3 D `126 - 3 × 10 = 96`. L4 the six orders RRUU RURU RUUR URRU URUR UURR as small routes.
  L5 A `6 × 6 = 36`, beside `6 × 10`.
- **variant** / **try2**: grid 4 by 4, px = 680 + 140x, py = 800 - 140y. L polygon (2,2) (3,2) (3,1) (4,1) (4,3) (2,3): blocks right-below, right-above and left-above the inner corner (3, 2). Countdown 5.
  Missing streets (3,2)-(4,2) and (3,2)-(3,3). The inner corner gets a small dot so "3 rights and 2 ups" can be counted.
- **variant-answer**: L1 walker reaches (3, 2), both ways out crossed. L2 X on it. L3 `8 × 7 × 6 × 5 / 24 = 70`. L4 `10` in, `3` out. L5 `10 × 3 = 30`, `70 - 30 = ?`. L6 **40**.
- **recap**: L1 `all - through the corner`. L2 SignOff "Happy exploring!".

## Traps, one line each
A 36 = 6 × 6, wrong ways out and no subtracting. B 60 = the routes to remove. D 96 = 126 - 30, three ways in. E 126 = no building.

## Thumb
Chip "AMC 8 Practice", hook **"Find a Way By!"** (last word red). The grid with the grey L, walker at A, flag at B. No ring on the inner corner, no numbers, no choice row.

## As built (differs from the plan above)
- With a side panel the grid starts at x = 190 (not 330); question / asked / pause / traps / variant use smaller grids. Intro keeps the grid left, text right.
- sol1: the plan card is a running tally at the top right (All routes, full grid / − Through the corner, `?` until spoken); all 10 ways out cycle (22 frames each) in L12.
- traps: one red card at a time, choice row below with the shown trap struck; the six orders are small route pictures (3 found, then the 3 missed in green).
- Cues set from the audio (speech starts) because words.json bunches or drifts there: `question` L5 chips at 16, 53, 89, 135, 168; `sol1` L12 "126" at 160; `sol2` L5 17 at 179, 32 at 220.
- narration.json `captions`: non-breaking spaces keep maths phrases on one line (no re-voicing).
- Confetti (`Party`) starts behind the answer chip; an opaque sheet keeps it off the working rows. Notes on where 9 × 8 × 7 × 6 and 8 × 7 × 6 × 5 come from are on screen (not voiced).
