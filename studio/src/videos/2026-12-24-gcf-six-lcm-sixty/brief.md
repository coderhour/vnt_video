# Build brief: 2026-12-24-gcf-six-lcm-sixty

Question `amc_practice_amc8_number_theory_template:c1-417` (level 4). Answer **D = 90** (index 3): pairs (6, 60) and (12, 30). Variant answer **100**: (4, 80) and (16, 20). Parent (NEAR): `2026-11-19-lcm-gcf-squared`.
Factor-times-partner lines also appear in `2026-12-24-gcf-six-lcm-360` (reuse its sol1-split layout). Sister in this batch: `2026-12-24-product-1200-neither-divides`; here a detective look (suspect cards), there three clue stamps.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed per scene (L0 = first). 1920×1080, y down, stage above y ≈ 860, maths ≥ 48 px.
Badge "AMC 8-style". Pauses hold 5 (`<Countdown seconds={5}>`), question card still visible. SFX: tick on pauses, chime at the END of the two reveal lines.

Prompt (verbatim): "Two positive integers have greatest common factor \(6\) and least common multiple \(60\). What is the sum of all possible values of the larger number?"
Choices: A 30, B 60, C 72, D 90, E 108.

## Not on screen too early
- 90: only as choice D before sol1-check L6 (L5 shows `30 + 60 =`). No ✓ on D before then.
- No hint that there are two pairs before sol1-check L4. No suspect numbers before sol1-list L2.
- 100: not before variant-answer L5 (L4 shows `80 + 20 =`).

## Scenes
- **intro**: two silhouette cards `?` and `?`, a magnifying glass, two blank clue notes.
- **question**: L0 name line, nothing new. L1 clue "GCF 6" (spelled out). L2 clue "LCM 60". L3 goal "sum of all possible LARGER numbers". L4 choices.
- **asked**: question card, choices and the case figure stay up. L0 chip GCF = biggest number that goes into both. L1 chip LCM = smallest positive number both go into. L2 blank pair rows, the larger slot of each highlighted, a `+` between; draw the rows fading off so no count is shown.
- **sol1-list**: L0 "multiples of 6". L1 "goes into 60". L2 6, 12, …, 60 in a row; the others fade once 60 is named. L3 `n and n: GCF = LCM = n`, "but 6 is not 60", pair struck.
- **sol1-check**: pair cards. L0 (6, 12) LCM 12 ✗. L1 (6, 30) LCM 30 ✗. L2 (12, 30) GCF 6, LCM 60 ✓. L3 60 with a slot; arrow "goes into 60, so GCF = itself" → 6. L4 (6, 60) ✓. L5 the two larger numbers lift out, `30 + 60 =`, choice row replaces the suspects. L6 `90`; at the line end D lights up, D badge, chime, confetti.
- **sol2**: L0 blocks `[6][x]`, `[6][y]`. L1 rule chip. L2 a 2 in both: 6 and 2 merge into 12 ✗. L3 tiles `[6] [x] [y]` as named. L4 `LCM = 6 × x × y`. L5 `6 × xy = 60`, `xy = 10`. L6 `1 × 10`, `2 × 5` both ✓. L7 (6, 60), (12, 30), `60 + 30 = 90`. L8 tip card.
- **traps** (red cards): L0 A only (12, 30), (6, 60) ghosted. L1 B only (6, 60). L2 C `60 + 12 = 72`, 12 tagged "smaller". L3 E `6 + 60 + 12 + 30 = 108`. L4 the word "larger" underlined in the question card.
- **variant**: card "GCF 4, LCM 80. Sum of all possible values of the larger number?". **try2** pause.
- **variant-answer**: L0 `80 ÷ 4 = 20`, `xy = 20`. L1 1×20, 2×10, 4×5. L2 2×10 struck. L3 (4, 80), (16, 20). L4 `80 + 20 =`. L5 `100`.
- **recap**: L0 blocks. L1 `<SignOff start={at(scene, 1, 0.5)} text="Case closed!" />`.

## Traps in one line each
A 30 only the pair (12, 30) · B 60 only the pair (6, 60) · C 72 = 60 + 12, one larger and one smaller · E 108 adds all four numbers.

## Thumb
Chip "AMC 8 Practice", hook **"Who Are They?"**; figure: two silhouette cards `?` `?` under notes "GCF 6" and "LCM 60". No pair, no 90.
