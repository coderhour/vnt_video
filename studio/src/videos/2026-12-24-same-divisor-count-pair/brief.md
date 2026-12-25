# Build brief: 2026-12-24-same-divisor-count-pair

Question `amc_practice_amc8_number_theory_template:c1-425` (level 5). Answer **B = 132** (index 1): a = 60, b = 72. Variant answer **57** (12 + 45).
Parent (NEAR): `2026-11-18-product-3600-gcf-30`; copy its Composition helpers (`PairCard`, `Tile`, `MathChip`, `TrapHead`, `ChoiceRow`), never its numbers.
Sister in this batch: `2026-12-24-gcf-six-lcm-360`. Here the central object is a **divisor counter** (a round violet badge with the count) under each number.
`narration.json` (50 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920×1080, y down, stage above
y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). SFX: chime at the END of both reveal lines, ticks on both pauses.

Prompt (verbatim): "Two positive integers \(a < b\) have greatest common factor \(12\) and least common multiple \(360\), and they have the same number of positive divisors. What is \(a + b\)?"
Choices: A 120, B 132, C 156, D 204, E 372.

## Not on screen too early
- 132 (outside the choice row) or ✓ on B: not before sol1-count L7 (L6 shows `60 + 72`, no sum). 57: not before variant-answer L5 (L4 shows `12 + 45`).
- No pair is favoured before sol1-count L3: the four cards look the same.

## Scenes
- **intro**: two `?` tiles, each with the same empty counter badge `= ` between them. No numbers.
- **question**: full prompt card at L0; L1 marks "a < b" and "GCF 12" (spelled out); L2 marks "LCM 360" and "same number of divisors"; L3 marks "a + b", all choices pop in; L4 nothing new.
- **asked**: L0 number 6 with 1, 2, 3, 6 below it and counter 4. L1 parent chip for the greatest common factor. L2 chip "least common multiple = smallest positive number that a and b both go into".
- **try1**: parent.
- **sol1-split** (parent sol2-split): L0 blocks `a = [12][x]`, `b = [12][y]`. L1 chip "x and y share no factor bigger than 1". L2 parent's merging blocks: 12 and 2 → 24 on both, ✗.
  L3 bar from tiles `[12]`, `[x]`, `[y]`. L4 `LCM = 12 × x × y`. L5 `12 × xy = 360`, `xy = 360 ÷ 12 = 30`.
- **sol1-pairs**: L0 split chips 1×30, 2×15, 3×10, 5×6. L1 they turn into cards (12, 360), (24, 180), (36, 120), (60, 72), each as said.
- **sol1-count**: L0 empty counters under all eight numbers. L1 `60 = 2·2·3·5`; slots "twos: 0, 1 or 2". L2 slots: twos 3 ways, three 2 ways, five 2 ways,
  `3 × 2 × 2 = 12`; counter 12. L3 `72 = 2·2·2 × 3·3`, slots "twos: 0, 1, 2 or 3" and "threes: 0, 1 or 2", `4 × 3 = 12`; counter 12; the card glows. L4 counters 6 and 24. L5 counters 8, 18, 9, 16.
  Small rows for L4–L5 are optional, from: 12: 3×2 · 360: 4×3×2 · 24: 4×2 · 180: 3×3×2 · 36: 3×3 · 120: 4×2×2.
  L6 other cards fade, `60 + 72`. L7 `= 132`, B badge, confetti.
- **sol2-knock** (new): the four cards back, no counters. L0 a circle "divisors of 12" inside a bigger circle "divisors of 360". L1 `360` pops in the outer ring; card ✗.
  L2 36: factor pairs 1–36, 2–18, 3–12, 4–9 as arcs, and 6 with a loop; "odd". L3 120: "not a square: even"; card ✗. L4 list 1, 2, 3, 4, 6, 8, 12, 24, counter 8.
  L5 list 1, 2, 3, 4, 5, 6, 9, 10, 12 … counter "9+"; card ✗. L6 (60, 72) ✓; factor pairs 60: 1–60, 2–30, 3–20, 4–15, 5–12, 6–10; 72: 1–72, 2–36, 3–24, 4–18, 6–12, 8–9; `6 × 2 = 12`.
- **traps** (red cards): L0 C `36 + 120 = 156`, counters 9 and 16. L1 D `24 + 180 = 204`, 8 and 18. L2 E `12 + 360 = 372`, 6 and 24.
  L3 A `60 + 60 = 120`, equal counters. L4 "greatest common factor of 60 and 60 = 60, not 12"; strike.
- **variant**: card "Two whole numbers have greatest common factor 3, least common multiple 180, and the same number of divisors. What is their sum?". **try2**: parent.
- **variant-answer**: L0 `180 ÷ 3 = 60`, `xy = 60`. L1 chips 1×60, 3×20, 4×15, 5×12. L2 cards (3, 180), (9, 60), (12, 45), (15, 36).
  L3 (3, 180) ✗ "3 goes into 180"; then 9 and 36 boxed as squares, (9, 60) ✗ and (15, 36) ✗. L4 (12, 45) ✓, counters 6 and 6; `12 + 45`. L5 `= 57` badge.
- **recap**: L0 parent recap L0 blocks. L1 chip "square = odd number of divisors". L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy divisor hunting!" />`.

## Traps in one line each
A 120 = 60 + 60 (GCF is 60) · C 156, D 204, E 372 = the pairs whose divisor counts differ (9/16, 8/18, 6/24).

## Thumb
Chip "AMC 8 Practice", hook **"Find the Twins?"** ("Twins?" red); figure: two `?` tiles with an equals sign between two violet divisor counters `?`, chips "GCF 12", "LCM 360". No pair, no sum.
