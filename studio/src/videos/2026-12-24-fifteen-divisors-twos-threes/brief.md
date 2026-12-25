# Build brief: 2026-12-24-fifteen-divisors-twos-threes
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-171` (level 4). Answer **144** (choice B, index 1). Variant (10 divisors, primes 2 and 7): **112**.
Nearest video: `2026-11-29-square-to-cube-divisors` (NEAR: that one goes from n² to n³). Borrow its cards and choice row only.
Prompt (verbatim): "A positive integer \(N\) has exactly \(15\) positive divisors. Its only prime factors are \(2\) and \(3\), and both divide \(N\). What is the smallest possible value of \(N\)?"
Choices A–E: 72, 144, 324, 432, 648.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. The bank has no figure, and nothing before the pauses is drawn to scale.
## Colours
Prime 2 = blue, prime 3 = amber, prime 7 = violet, right = green, traps = red #ef4343.

## Not on screen before
- `sol1-rule`: exponents, "add one", any grid. 3 × 5: `sol1-split` L2. Exponents 2 and 4: `sol1-split` L4.
- 324 as a candidate: `sol1-compare` L2. L3 shows `2⁴ × 3² = 16 × 9` with "= ?". 144 and ✓ on B: L4 only. "Perfect square": `sol2` L3.
- Variant: 112 only on `variant-answer` L4 (L3 shows `16 × 7 = ?`).

## Scenes
- **intro**: a closed box "N = ?" with blue 2 tiles and amber 3 tiles drifting in (an uncountable heap), and 15 empty divisor slots round it.
- **question**: L1 card in. L2 "15 divisors" pulses. L3 tiles 2 and 3, tag "both". L4 "smallest N?". L5 choice row, chips pulse as read.
- **asked**: L1 divisors of 12 pop in: 1, 2, 3, 4, 6, 12, counter 6. L2 `N = 2 × … × 3 × …`, goal chip "smallest".  **try1**: PauseCard, countdown 5.
- **sol1-rule**: L1 `12 = 2² × 3`. L2 three column heads: no 2s, one 2, two 2s. L3 two row heads: no 3s, one 3. L4 the 3 × 2 grid fills with 1, 2, 4 / 3, 6, 12, then `(2 + 1) × (1 + 1) = 6`.
- **sol1-split**: L1 two boxes `? × ? = 15`. L2 `1 × 15`, `3 × 5`. L3 `1 × 15` struck out, tag "a prime is missing". L4 3 → 2 and 5 → 4, tag "− 1".
- **sol1-compare**: L1 two cards with exponents 2 and 4 swapping over the primes. L2 `2² × 3⁴ = 4 × 81 = 324`. L3 `2⁴ × 3² = 16 × 9`, "= ?". L4 big **144**, ✓ on B, chime at line end.
- **sol2**: L1 divisors of 12 with arcs 1–12, 2–6, 3–4. L2 fifteen dots, seven arcs, the middle dot loops to itself. L3 `N = d × d`, tag "perfect square". L4 candidates 6, 12 (numbers being squared).
  L5 `6² = 2² × 3²`, `3 × 3 = 9` ✗. L6 `12² = 2⁴ × 3²`, `5 × 3 = 15` ✓, 144. L7 pill "Odd count? Perfect square".
- **traps** (red cards): L1 C `2² × 3⁴`, 15 divisors, tag "not the smallest". L2 D `2⁴ × 3³`. L3 5 → 4 ✓, 3 → 3 with the missing "− 1". L4 `5 × 4 = 20`. L5 E `2³ × 3⁴`, 20. L6 A `2³ × 3²`, `4 × 3 = 12`.
- **variant** / **try2**: card "10 divisors", tiles 2 and 7, "smallest?". Countdown 5.
- **variant-answer**: L1 `1 × 10` struck, `2 × 5`. L2 exponents 1, 4. L3 `2⁴ × 7 = 16 × 7`, "= ?". L4 big **112**, chime at line end. L5 `2 × 7⁴ = 4802`, much taller bar (no scale numbers).
- **recap**: L1 divisor count → two factors, one under each prime. L2 "− 1" on each → exponents. L3 "bigger exponent → smaller prime". L4 `<SignOff start={at(scene, 3, 0.1)} text="Happy counting!" />`.

## Traps, one line each
A 72 = 12 divisors, too few · C 324 = bigger exponent on the 3 (bank note) · D 432 = took one from the 5 but not from the 3, 20 divisors · E 648 = same slip, primes swapped, 20 divisors.

## Thumb
Chip "AMC 8 Practice", hook **"Which Number Is It?"** (last word red). The closed box "N = ?" with blue 2 and amber 3 tiles and 15 empty slots. No exponents, no choice value, no grid.
