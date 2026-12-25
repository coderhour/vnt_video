# Build brief: 2026-12-24-add-sixes-inside-360

Question `amc_practice_amc8_number_theory_template:c1-225` (level 4). Answer **D = 1008** (index 3). Variant (divisors of 200 that are multiples of 10) answer **420**.
NEAR (topic only) `2026-11-29-divisor-reciprocals`: its divisor-pair layout for 60 can be borrowed. Sibling `2026-12-24-divisor-360-by-six` asks a probability about the same divisors: keep the looks apart.
`narration.json` and `verify.py` are the contract. L0 = first line. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime on both reveals.

Prompt (verbatim): "What is the sum of all the positive divisors of \(360\) that are multiples of \(6\)?"
Choices: A 168, B 648, C 1002, D 1008, E 1170.

## Look
Every wanted divisor is a two-part tile: green "6 ×" and a white "k". Taking out the six = the green parts slide off into one big "6 ×" in front of a bracket.

## Not on screen too early
- Before the pause only 12 and 8 are shown as test numbers: no list of divisors, no 6 × 60.
- 1008 as a result and ✓ on D: not before sol1-sum L5 (L4 shows `6 × 168 = ?`).
- 168 only from sol1-sum L3 (except in the choice row).
- Variant 420: not before variant-answer L3.
- No figure to scale.

## Scenes
- **intro**: a big 360 tile, blank divisor tiles fall out of it.
- **question**: L1 prompt card; L2, L3 the choice row in two halves.
- **asked**: L0 two check boxes: "divides 360", "multiple of 6". L1 12 ✓✓, 8 ✓✗.
- **try1**: pause card, question and choices visible.
- **sol1-idea**: L0 tile `6 × k`. L1 `360 = 6 × 60`, `6 × k` goes into `6 × 60`. L2 both sixes fade, `k` goes into `60`. L3 the arrow becomes two-way. L4 "divisors of 60".
- **sol1-sum**: L0 pairs 1–60, 2–30, 3–20. L1 pairs 4–15, 5–12, 6–10; 7, 8, 9 crossed. L2 pair sums 61, 32, 23, 19, 17, 16. L3 `= 168`. L4 the big green 6 comes back, `6 × 168 = ?`. L5 `= 1008`, ✓ on D.
- **sol2**: L0 `360 = 2·2·2·3·3·5`. L1 one 2 and one 3 locked. L2 three groups: {2, 4, 8}, {3, 9}, {1, 5}. L3 one pick lights up, e.g. 4 × 3 × 5 = 60. L4 `(2 + 4 + 8)(3 + 9)(1 + 5)`. L5 `14 × 12 × 6`. L6 `168 × 6 = 1008`.
- **traps** (red cards): L0 A 168, the "6 ×" missing. L1 E 1170, all divisors, 8 in red. L2 B `1008 − 360 = 648`. L3 C `1008 − 6 = 1002`, `6 = 1 × 6`.
- **variant**: L0 the prompt. **try2**: pause.
- **variant-answer**: L0 `200 = 10 × 20`. L1 `1 + 2 + 4 + 5 + 10 + 20 = 42`. L2 `10 × 42`. L3 `= 420`.
- **recap**: L0 the sixes slide out of the sum. L1 `6 × ( … )`. L2 `<SignOff start={at(scene, 2, 0.5)} text="Happy adding!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"12 In, 8 Out!"** (last word red). Figure: a big 360 tile with small tiles 12 (green), 8 (red) and two "?" around it. No 6 × 60, no sum.
