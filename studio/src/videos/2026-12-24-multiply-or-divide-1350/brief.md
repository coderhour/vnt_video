# Build brief: 2026-12-24-multiply-or-divide-1350
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-279` (level 4). Answer **70** (choice C, index 2): n = 20, m = 50. Variant (48): **42** (n = 36, m = 6).
Nearest video: `2026-10-30-square-and-cube` (NEAR: one n for a square and a cube). Borrow cards and choice row only. Sibling `2026-12-24-eighteen-n-cube` also uses trays of three.
Prompt (verbatim): "Let \(n\) be the smallest positive integer such that \(1350n\) is a perfect cube, and let \(m\) be the smallest positive integer such that \(\frac{1350}{m}\) is a perfect cube. What is \(n + m\)?"
Choices A–E: 30, 52, 70, 80, 100.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. The bank has no figure, and nothing before the pauses is drawn to scale.
## Shared visual: prime trays
One tray per prime, three slots each: 2 = blue, 3 = amber, 5 = violet. A full tray gets a green rim. Added tiles have a dashed outline; removed tiles drop out below.

## Not on screen before
- Primes and trays: `sol1-primes`. n = 20: `sol1-multiply` L3. m = 50 as an answer: `sol1-divide` L3 (50 as a factor of 1350 already stands in `sol1-primes` L1: don't highlight it).
- 70 and ✓ on C: `sol1-divide` L5 (L4 shows `20 + 50 = ?`). Variant 42: `variant-answer` L6 (L5 shows `36 + 6 = ?`).

## Scenes
- **intro**: a "1350" sign at a fork: road "×" up to a big block cube, road "÷" down to a small one, both cubes plain, no numbers.
- **question**: L1 card in. L2 "1350" pulses. L3 `1350 × n = cube`. L4 `1350 ÷ m = cube`. L5 `n + m = ?`, choice row, chips pulse as read.
- **asked**: L1 4 × 4 × 4 block cube, `4 × 4 × 4 = 64`. L2 the two roads as job 1 and job 2, then a plus sign.  **try1**: PauseCard, countdown 5.
- **sol1-primes**: L1 `1350 = 27 × 50`. L2 `27 = 3 × 3 × 3`, `50 = 2 × 5 × 5`. L3 tiles land in trays: one 2, three 3s, two 5s. L4 a small product copied three times → "groups of 3".
- **sol1-multiply**: L1 "put in". L2 tray of 3s goes green; dashed 2, 2 and 5 drop in. L3 `2 × 2 × 5 = 20`, `n = 20`. L4 `1350 × 20 = 27,000`, `= 30³` on its own row.
- **sol1-divide**: trays reset to one 2, three 3s, two 5s. L1 "take out". L2 tray of 3s locked; 2, 5, 5 drop out. L3 `2 × 5 × 5 = 50`, `m = 50`, left `27 = 3³`. L4 `20 + 50 = ?`. L5 big **70**, ✓ on C, chime at line end.
- **sol2**: L1 `1350 × n`, tags 2, 3, 5. L2 the tags pass to the number being cubed → `2 × 3 × 5 = 30`. L3 `30³ = 27,000 = 1350 × 20`, n = 20. L4 `1350 ÷ m`, "biggest cube wins".
  L5 `12³` struck "too big", ladder 11³, 10³, 9³ … 1³ (no values). L6 a cursor walks down, red ✗ on 11³ … 4³, ✓ on `3³ = 27`, `1350 ÷ 27 = 50`. L7 pill "Know your cubes? Double check".
- **traps** (red cards, trays): L1 B `n = 2`: trays two 2s, three 3s, two 5s. L2 A `m = 10`: three 3s and one 5 left. L3 E `n = 50`: two 2s, three 3s, four 5s. L4 D 30 (from `30³`) put where n belongs. L5 "× fill" / "÷ take out".
- **variant** / **try2**: card `48 × n = cube`, `48 ÷ m = cube`, `n + m = ?`. Countdown 5.
- **variant-answer**: L1 `48 = 16 × 3`, trays: four 2s (one full tray + 1), one 3. L2 dashed 2, 2, 3, 3. L3 `4 × 9 = 36`, `n = 36`. L4 reset; extra 2 and the 3 drop out, `m = 6`, left `8 = 2³`. L5 `36 + 6 = ?`. L6 big **42**, chime at line end.
- **recap**: L1 one full tray. L2 the two jobs side by side. L3 `<SignOff start={at(scene, 2, 0.1)} text="Until next time!" />`.

## Traps, one line each
A 30 = took out only one 5, m = 10 (bank note) · B 52 = n = 2, forgot the 5s (bank note) · D 80 = used 30, the number being cubed, for n · E 100 = 50 for both jobs (bank note).

## Thumb
Chip "AMC 8 Practice", hook **"Two Ways to Cube"** (last word red). The 1350 sign at the fork with "×" and "÷" and two plain block cubes with "?". No 20, 50, 27, no trays.

## As built (builder notes)
- Prime trays are rows 2/3/5 at x 1000 on the solution scenes; tiles beyond three open a second tray (E: four 5s, variant: four 2s). `Fork` = the 1350 sign with × and ÷ roads, used in intro, try1 and the Thumb.
- `asked` figure = a 4×4×4 block (`64 = 4 × 4 × 4`) plus the job chips; `try1` shows the question, the choices and a small Fork.
- sol2 L3 shows `1350 ÷ m = cube` + "biggest cube wins"; the ladder is 12³ … 1³ in one row, ✗ on 11³–4³ with a ▼ cursor, ✓ on 3³.
- Traps: B/A/E have trays (E's 5s tray spills into a second tray), D shows `30³`, a struck `n = 30` and `30 + 50 = 80`; L5 turns the card violet with × fill / ÷ take out.
- Thumb hook changed to **"Which Road?"** (the brief's "Two Ways to Cube" repeats the title's word "Cube").
- After review: trap D stays up until "To multiply"; the sol2 ladder stays to the end of the scene with `Same answer: 20 + 50 = 70`; the ✗ walk starts on "test"; variant and try2 also say "n, m: smallest positive integers"; `m = 2 × 3 = 6`.
