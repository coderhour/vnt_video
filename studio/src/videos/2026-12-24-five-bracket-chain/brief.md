# Build brief: 2026-12-24-five-bracket-chain

Answer **(5¹⁶ − 1)/4** (index 2, choice C). Variant ((3 + 1)(3² + 1)(3⁴ + 1)(3⁸ + 1)(3¹⁶ + 1)) answer **(3³² − 1)/2**.
NEAR; nearest `2026-11-18-triple-product-fractions` (a telescoping sum of fractions): only stock lines reused. New here: a missing factor starts a chain of differences of squares.

Question `amc_practice_amc8_mock_test_template:c2-968` (level 4). `narration.json` and `verify.py` are the contract.
Bank prompt (verbatim): "What is \((5 + 1)(5^2 + 1)(5^4 + 1)(5^8 + 1)\)?"
Choices in order: \(\frac{5^{8} - 1}{4}\), \(\frac{5^{16} - 1}{6}\), \(\frac{5^{16} - 1}{4}\), \(5^{16} - 1\), \(\frac{5^{32} - 1}{4}\). No figure in the bank.

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat.
- Every fraction is a stacked `\dfrac` (captions use "/4", the screen never does). Exponents must stay readable: base ≥ 64 px.
- Never write "product = 5¹⁶ − 1": the chain row starts with the helper, so it reads "4 × product = 5¹⁶ − 1".

## Not on screen before
- The helper (5 − 1) or any "minus one" bracket: sol1-tool L1 (the choices excepted). 5¹⁶ − 1 as a result: sol1-chain L5. Chip C singled out: sol1-undo L2.
- Variant: "3 − 1" on variant-answer L1; (3³² − 1)/2 on L5.

## Shared visual: the folding chain
Four linked carriages in a row (each 300 × 130 px, gap 20 px, y ≈ 380), green: "5 + 1", "5² + 1", "5⁴ + 1", "5⁸ + 1". The violet helper engine "5 − 1" couples on at the left. Each fold: the engine swallows the next carriage and its label changes. When the engine arrives, a small tag "extra × 4" stays pinned at the top right until sol1-undo L2.

## Scenes
- intro: the four carriages roll in, the last one off the right edge at first; the camera settles with all four and "= ?".
- question: L2–L3 carriages light one by one; L4–L6 five choice chips, wide, in two rows (3 + 2).
- asked: L1 the exponents 1, 2, 4, 8 glow, "× 2" arrows between them (the 5 in "5 + 1" gets its small ¹ as the line says it). L2 chips pulse together.
- sol1-tool: L1 "(n − 1)(n + 1)". L2 "9 × 11 = 99 = 10² − 1". L3 a 2 × 2 multiplication box: n², n, −n, −1. L4 n and −n cancel, "n² − 1".
- sol1-chain: L1 engine "5 − 1 = 4" couples on, tag "extra × 4". L2 engine → "5² − 1". L3 → "5⁴ − 1". L4 → "5⁸ − 1". L5 → "5¹⁶ − 1", no carriages left.
- sol1-undo: L1 "4 × product = 5¹⁶ − 1", then "÷ 4". L2 **(5¹⁶ − 1)/4**, chip C ✓.
- sol2: a row of 16 slots labelled 5⁰ … 5¹⁵ (each 100 px). L1 "(5 + 1)(5² + 1)". L2 slots 0–3 fill (write the first as 1). L3 "× (5⁴ + 1)", a copy slides four slots right, 0–7 full. L4 "× (5⁸ + 1)", a copy slides eight right, 0–15 full, brace "S". L5 a second row "5S" shifted by one slot; the matching slots cancel, 1 and 5¹⁶ stay. L6 "4S = 5¹⁶ − 1", then the answer with ✓.
- traps: L1 **5¹⁶ − 1** with the tag "extra × 4" still on. L2 "÷ 6" crossed, "÷ 4". L3 "6 × 26 = 156". L4 "624 ÷ 4 = 156" ✓. L5 "624 ÷ 6 = 104" ✗. L6 chain without its last carriage, (5⁸ − 1)/4. L7 an extra carriage "5¹⁶ + 1" couples on, (5³² − 1)/4.
- variant: five carriages with base 3, "= ?".
- variant-answer: L1 engine "3 − 1 = 2", tag "extra × 2". L2 three folds. L3 "3¹⁶ − 1", then the last carriage moves in; its label stays hidden behind a "?". L4 the "extra × 2" tag flashes. L5 the "?" opens: **(3³² − 1)/2**.
- recap: L1 a "+1" carriage row with an empty engine slot; L2 engine on, folds, tag comes off; L3 `<SignOff start={at('recap', 2, 0.1)} text="See you next time!" />`.

## Traps in one line
5¹⁶ − 1 = forgot to divide by the helper; over 6 = divided by the first bracket; 5⁸ = last bracket left out; 5³² = one bracket too many.

## Thumb
Hook "Four Brackets, One Answer" (red "One"). Figure: the four green carriages in a row, then "= ?". No empty slot and no word "missing" (that gives the method away), no "5 − 1", no "minus one", no choices.
