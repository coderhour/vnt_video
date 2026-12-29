# Build brief: 2026-12-24-leo-250-into-cubes
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-263` (level 4). Answer **6** (choice D, index 3): n = 4, 32, 108, 256, 500, 864. Variant (24n a cube, n < 1000): **4**: 9, 72, 243, 576.
Nearest video: `2026-12-01-square-cube-double-duty` (NEAR: that one also needs a square). Closest sibling: `2026-12-24-eighteen-n-cube` (same idea, 18n and n < 200): its scene code can be reused, some lines are the same.
Prompt (verbatim): "Leo multiplies \(250\) by a positive integer \(n\) less than 1000 and gets a perfect cube. How many values of \(n\) are possible?"
Choices A–E: 3, 4, 5, 6, 7.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. The bank has no figure, and nothing before the pauses is drawn to scale.
## Not on screen before
- "Multiple of 10": `sol1-root` L4. Each value of n: its own line in `sol1-list`. The count 6 / ✓ on D: `sol1-list` L7 (L6 shows the six values and "how many?", no counter). Prime trays: `sol2`.
- Watch 6 and 4: "60" is a number being cubed and 4 is the smallest n; never style them as the count. Variant count 4: only `variant-answer` L5.

## Scenes
- **intro**: Leo (name pill) at a machine "250 × ?"; plain block cubes of different sizes roll out.
- **question**: L1 card in. L2 `250 × n`, "n < 1000". L3 `= a perfect cube`, "how many n?". L4 choice row, chips pulse as read.
- **asked**: L1 3 × 3 × 3 block cube, `3 × 3 × 3 = 27`. L2 "n < 1000" on n; the cube gets a tag "no limit".  **try1**: PauseCard, countdown 5.
- **sol1-root**: L1 `250n = (?)³`. L2 `250 = 2 × 5 × 5 × 5`, tags "÷ 2", "÷ 5" on the cube. L3 the tags pass to the number being cubed. L4 strip `10, 20, 30, …`.
- **sol1-list**: table (number cubed | cube | n). L1 `10³ = 1000`, n = 4. L2 `20³ = 8000`, `8 × 4 = 32`. L3 `30³ = 27,000`, 108; `40³`, 256. L4 `50³ = 125,000`, 500; `60³`, 864.
  L5 `70³`, 1372 past a red wall "1000", row struck. L6 the six n glow, "how many?". L7 big **6**, ✓ on D, chime at line end.
- **sol2**: trays of three. L1 empty tray "groups of 3". L2 tray of 5s full; tray of 2s has one, two dashed 2s drop in. L3 `2 × 2 = 4`. L4 extra full trays. L5 `n = 4 × cube`, `cube < 250`.
  L6 strip 1, 8, 27, 64, 125, 216, wall, 343 struck. L7 "6 cubes → 6 values". L8 pill "Big limit? Count the cubes".
- **traps** (red cards on the list of n): L1 C stops at 500, 864 slides in. L2 E 1372 past the wall. L3 B stops at 256. L4 A stops at 108. L5 "stop only when a value passes the limit".
- **variant** / **try2**: card "24 × n = a perfect cube", "n < 1000". Countdown 5.
- **variant-answer**: L1 trays: three 2s full, one 3 + two dashed 3s → 9. L2 `9 × 1 = 9`, `9 × 8 = 72`. L3 `9 × 27 = 243`, `9 × 64 = 576`. L4 `9 × 125 = 1125` past the wall, "count = ?". L5 big **4**, chime at line end.
- **recap**: L1 a full tray. L2 "fill the groups", then × 1, × 8, × 27, wall. L3 `<SignOff start={at(scene, 2, 0.1)} text="Have fun building!" />`.

## Traps, one line each
A 3 = stopped at 108 · B 4 = stopped at 256 · C 5 = stopped at 500, missed 864 (bank note) · E 7 = also counted 1372, over the limit (bank note).

## Thumb
Chip "AMC 8 Practice", hook **"Cube After Cube"** (last word red). The machine "250 × ?" with plain block cubes of different sizes rolling out (more than fit in the frame, so no count shows). No values of n, no trays.

## As built
- intro: nine cubes roll out. question: choices on screen from the first line.
- sol1-list: one column of seven rows, each with its cube and `m × 4` step, red 'over 1000' pill beside 1372 (no strike); six n chips + 'how many?' on the right at L6, Badge 6 and ✓ on D at L7.
- sol2: `250 = 2 × 5 × 5 × 5` at 'prime factors', `cube < 1000 ÷ 4 = 250`. variant-answer: `n = 9 × cube` heads the list, Badge 4 at the top right.
- sol2 L6: chips 1…216, red wall chip 250, struck 343. traps: one red card, row of n chips per choice (headers C 5, E 7, B 4, A 3). Cues come from words.json (`wf`/`sq`).
- Thumb: 'Cube After Cube', the 250 × ? machine with a clipped row of nine plain cubes.
