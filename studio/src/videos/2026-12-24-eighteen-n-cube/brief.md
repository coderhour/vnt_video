# Build brief: 2026-12-24-eighteen-n-cube
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-260` (level 4). Answer **2** (choice B, index 1): n = 12 and 96. Variant (50n a cube, n < 600): **3**: n = 20, 160, 540.
Nearest video: `2026-12-01-square-cube-double-duty` (NEAR: that one also needs a square). Borrow Cards, ChoiceRow, KStrip, Blocks, Strike, Badge.
Prompt (verbatim): "How many positive integers \(n\) less than 200 make \(18n\) a perfect cube?"
Choices A–E: 1, 2, 3, 4, 16.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. No figure in the bank, nothing to scale before the pauses.

## Not on screen before
- 12 and 96 as values of n: `sol1-list` L1, L2. The count 2 / ✓ on B: `sol1-list` L6 (L5 shows the two values and "how many?"). "Multiple of 6": `sol1-root` L4.
- Groups of three / prime tiles: `sol2`. Variant 20, 160, 540: `variant-answer` L1, L2, L3; the count 3 only on L5.

## Scenes
- **intro**: a machine "× 18": a "?" card goes in, a cube of blocks comes out (plain cube, no grid lines to count, no numbers but 18).
- **question**: L1 card in. L2 `18 × n = a perfect cube`. L3 "n < 200" pulses. L4 choice row, chips pulse as read.
- **asked**: L1 a 3 × 3 × 3 block cube, `3 × 3 × 3 = 27`. L2 number strip 1 … 199 with a wall at 200, goal chip "how many n?".  **try1**: PauseCard, countdown 5.
- **sol1-root**: L1 `18n = (?)³`. L2 `18 = 2 × 3 × 3`; the 2 and a 3 glow, tags "÷ 2" and "÷ 3" on the cube. L3 the glow passes from the cube to the number being cubed.
  L4 strip `6, 12, 18, …`.
- **sol1-list**: a three-row table (number cubed | cube | n). L1 `6³ = 216`, `216 ÷ 18 = 12`. L2 `12³ = 1728`, `1728 ÷ 18 = 96`. L3 `18³ = 18 × 18 × 18`, `÷ 18`, one 18 cancels,
  `18 × 18 = 324` (don't show 5832). L4 red wall at 200, row 3 struck out, arrow "bigger". L5 12 and 96 glow, "how many?". L6 big **2**, ✓ on B, chime at line end.
- **sol2**: prime tiles in trays of three. L1 empty tray "groups of 3". L2 tray of 2s: one filled, two empty; tray of 3s: two filled, one empty; the missing 2, 2, 3 drop in violet.
  L3 `2 × 2 × 3 = 12`. L4 extra trays, each a full triple. L5 `1, 8, 27, …` as block cubes. L6 `12 × 1 = 12` ✓, `12 × 8 = 96` ✓, `12 × 27 > 200` ✗. L7 "2 values". L8 pill "Big numbers? Prime factors".
- **traps** (red cards): L1 A: only 12, then 96 slides in. L2 C: 324 past the wall. L3 D: `12 × 64 = 768` far past the wall. L4 E: strip of multiples of 12 (12, 24, 36, …, 192), counter 16.
  L5 `18 × 24 = 432` between `7³` and `8³` on a line, stamp "not a cube".
- **variant** / **try2**: card "50 × n = a perfect cube", "n < 600". Countdown 5.
- **variant-answer**: L1 trays: one 2, two 5s, missing 2, 2, 5 → `2 × 2 × 5 = 20`. L2 `20 × 1 = 20`, `20 × 8 = 160`. L3 `20 × 27 = 540`, still left of the wall at 600.
  L4 `20 × 64 = 1280` past the wall, "count = ?". L5 big **3**, chime at line end.
- **recap**: L1 a full tray of three. L2 "fill the groups", then `× 1, × 8, × 27`. L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep on stacking!" />`.

## Traps, one line each
A 1 = stopped at 12 · C 3 = also counted 324, past 200 · D 4 = would need 768 as well · E 16 = every multiple of 12 below 200, but 18 × 24 = 432 is not a cube.

## Thumb
Chip "AMC 8 Practice", hook **"Which n Fit?"** (last word red). The "× 18" machine with "?" going in and a plain block cube coming out. No 12, 96, 324; no prime tiles.
