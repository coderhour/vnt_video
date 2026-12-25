# Build brief: 2026-12-24-squares-and-cubes-step-out
AMC 8-style, `amc_practice_amc8_mixed_template:c1-438` (level 4). Answer **962** (choice C, index 2). Variant (1 to 500): **473**.
No parent used (nearest by wording, `2026-12-01-yara-raffle-tickets`, is a different problem). New scenes.
Prompt (verbatim): "How many whole numbers from \(1\) to \(1000\) are neither perfect squares nor perfect cubes?"
Choices A–E: 959, 960, 962, 969, 990.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. No bank figure, nothing drawn to scale. Reveal lines: chime at line end. **try1 / try2**: PauseCard, countdown 5, question card still visible (try1 with choices, variant without).

## Not on screen before
- 31 and 10: `sol1-groups`. 64 as both: `sol1-both` L1; 1 and 729: `sol1-both` L5. 41, 38: `sol1-answer` L1.
- **962 as a result, ✓ on C: `sol1-answer` L3** (L2 shows `1000 − 38 = ?`). 969 as a count: `sol2` L2.
- Variant: 22, 7, the overlap, 27 and 473 only in `variant-answer`, each on its own line.

## Scenes
- **intro**: a long line of number people fading off to 1000, a megaphone; no one has stepped out yet.
- **question**: L1 card, L2 "1 to 1000", L3 "neither … nor" pulses, L4–L5 choice row pulses as read.
- **asked**: L1 `9` as a 3×3 dot square, `8` as a 2×2×2 block; both step forward. L2 `10` stays.
- **sol1-groups**: L2 `31² = 961`, `32² = 1024` past a wall at 1000. L3 circle "squares: 31". L4 `10³ = 1000` on the wall, circle "cubes: 10".
- **sol1-both**: L1 `64 = 8 × 8 = 4 × 4 × 4`; the circles overlap, 64 drops in the middle. L2 `4³ = (4 × 4) × 4`: bracket "a square", last 4 = `2 × 2`. L3 "cube is a square ⇔ its root is a square".
  L4 roots 1–10, with 1, 4, 9 glowing. L5 `1³ = 1`, `4³ = 64`, `9³ = 729` in the overlap.
- **sol1-answer**: L1 `31 + 10 = 41`, `41 − 3 = 38`. L2 `1000 − 38 = ?`. L3 `962` green, ✓ on C.
- **sol2**: L2 squares walk out, `1000 − 31 = 969`. L3 ten cube cards; 1, 64, 729 already gone (grey). L4 8, 27, 125, 216; L5 343, 512, 1000 walk out. L6 `969 − 7 = 962`. L7 pill.
- **traps** (red cards): L1 A `1000 − 41 = 959`. L2 two copies of 64 leaving, second one struck. L3 B `1000 − 40 = 960`. L4 1, 64, 729 in the overlap. L5 D `1000 − 31 = 969`, cubes still in line. L6 E `1000 − 10 = 990`, squares still in line.
- **variant**: card "from 1 to 500".
- **variant-answer**: L1 `22² = 484`, `23² = 529` past a wall at 500 (529 may show as a label). L2 `7³ = 343`, `8³ = 512` past it. L3 overlap 1, 64; 729 past the wall. L4 `22 + 7 − 2 = 27`. L5 `500 − 27 = ?`. L6 `473` green.
- **recap**: L1 two circles, overlap taken once. L2 `1, 4, 9 → 1, 64, 729`. L3 a front door, then `<SignOff start={at(scene, 2, 0.1)} text="Go take a look!" />`.

## Traps, one line each
A 959 = overlap counted twice · B 960 = only one of the three overlap numbers fixed · D 969 = cubes forgotten · E 990 = squares forgotten.

## Thumb
Chip "AMC 8 Practice", hook **"Who Stays in Line?"** (last word red). Number people 7, 8, 9, 10 in a row, none marked. No 64, no circles, no counts.
