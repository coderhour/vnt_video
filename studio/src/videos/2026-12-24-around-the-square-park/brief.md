# Build brief: 2026-12-24-around-the-square-park
AMC 8-style, `amc_practice_amc8_counting_template:c1-466` (level 4). Answer **34** (choice A, index 0). Variant: 4 by 3 grid, park at the bottom right: **23**.
Parent: `2026-10-30-grid-routes` (TWIN: one blocked corner; its own variant has this same count). Reuse its street grid, corner-number table and route drawing.
Prompt (verbatim): "A square park fills the middle of a \(4\) by \(4\) grid of streets, and there are no streets inside it. Moving only right or up along the streets, how many different routes go from \(A\) to \(B\)?"
Choices A-E: 34, 36, 52, 64, 70.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920x1080, y down.

## Figure
- Grid corner (x, y), x right 0-4, y up 0-4. Unit 140 px: px = 680 + 140x, py = 800 - 140y. So A = (680, 800), B = (1240, 240). Shift the grid left by 280 when a side panel is open.
- Park = soft green square from corner (1, 1) to (3, 3), tag "Park". Its four edges ARE streets: draw them as dark as the others. Nothing inside: no dot at (2, 2), no lines.
- No lengths are labelled and nothing can be measured to get the answer, so the grid may be true to scale before the pause.
- Every corner gets a dot except (2, 2). Letters A and B beside the grid; choice letters in round chips.

## Not on screen before
- Any corner number: `sol1` L1. The zero and the ghost corner (2, 2): `sol1` L6. "17 + 17 = ?": L9. **34 and the tick on A: `sol1` L10** (before that 34 is only in the choice row).
- The slanted halfway line: `sol2` L1. 36 as a count: `traps` L2, 70: L4.
- Variant numbers: `variant-answer` L1. **23: `variant-answer` L5.** Hide the choice row from `variant` on.

## Scenes
- **intro**: frame 0 the grid with the park, a walker at A, "?" at B.
- **question**: L2 the grid's 4 and 4 counted along the bottom and left. L3 park pulses. L4 right and up arrows at A, then B glows. L5 chips pulse one by one.
- **asked**: L1 the park's edge streets glow green, then the inside flashes empty. L2 one sample route, steps ticking "4 rights + 4 ups = 8".
- **try1**: PauseCard, countdown 5.
- **sol1**: L2 ones along the bottom and left. L3 two arrows into corner (1, 1). L4 `1 + 1 = 2`. L5 row y = 1: 1 2 3 4 5, one by one.
  L6 ghost corner (2, 2) appears with a red 0. L7 row y = 2: 1 3 0 4 9 (only the up arrow into (3, 2)). L8 row y = 3: 1 4 4 8 17.
  L9 row y = 4: 1 5 9 17, then `17 + 17 = ?` at B. L10 **34**, strong beat, chip A green.
- **sol2**: numbers fade. L2 purple line through (0, 4), (1, 3), (2, 2), (3, 1), (4, 0), five dots. L3 (2, 2) crossed out. L4 route up the left and along the top, `1 × 1 = 1`.
  L5 the four starts to (1, 3) as RUUU, URUU, UURU, UUUR. L6 its four finishes. L7 `4 × 4 = 16`. L8 mirror to (3, 1) and (4, 0): `1 + 16 + 16 + 1 = 34`. L9 pill "Blocked middle, square grid".
- **traps** (red cards): L1 ghost streets inside the park, `3 + 3 = 6` at (2, 2). L2 `6 × 6 = 36`. L3 B "through the park". L4 E `34 + 36 = 70`, "park forgotten". L5 D `70 - 6 = 64`.
  L6 C `70 - 18 = 52`. L7 9 straight left to right + 9 straight bottom to top = 18, then one route that turns at (2, 2).
- **variant** / **try2**: grid 4 wide, 3 tall, unit 150: px = 660 + 150x, py = 780 - 150y. Park from (2, 0) to (4, 2), edges open (also the bottom and right streets). Countdown 5.
- **variant-answer**: L1 bottom ones, 0 at (3, 1). L2 1 2 3 0 1. L3 1 3 6 6 7. L4 1 4 10 16, `16 + 7 = ?`. L5 **23**. Then small check `35 - 4 × 3 = 23`.
- **recap**: L1 left + below arrows, then the zero in the park. L2 SignOff "See you soon!".

## Traps, one line each
B 36 = 6 × 6, only the routes through the park's middle. C 52 = 70 - 18, only straight crossings removed. D 64 = 70 - 6, ways in only. E 70 = no park.

## Thumb
Chip "AMC 8 Practice", hook **"Which Way Round?"** (last word red). The grid with the green park, a walker at A, B flagged. No numbers, no choice row, no slanted line.
