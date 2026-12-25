# Build brief: 2026-12-24-biggest-square-one-to-ten

Question `amc_practice_amc8_mixed_template:c1-392`. Answer **720, choice D** (index 3). Variant: **stop at 9, m = 72**.
NEAR `2026-12-24-square-divisors-12-factorial` (same prime tiles, but it COUNTS square divisors of 12!; no line is reused). Never write "10!" on screen: the prompt doesn't.
Prompt (verbatim, LaTeX as plain text): "What is the largest whole number m such that m^2 divides 1 · 2 · 3 ··· 10?"
Choices: A 180, B 240, C 360, D 720, E 1440. Lines are 1-based inside a scene. `narration.json` and `verify.py` are the contract.
Badge everywhere "AMC 8-style". Try1 / try2: question card, countdown 5 s, choices only on try1.

## Must not be on screen early
- `720` as the answer and the green chip D: sol1-build L3 (L2 ends on `144 × 5 =`).
- Prime tiles: from sol1-primes. `72`: variant-answer L5 (L4 ends on `8 × 9 =`).
- Don't draw a square with a number inside before the pause.

## Scenes
- **intro**: number tiles 1–10 fall together into an empty square outline with "?".
- **question**: L2 `1 · 2 · 3 ··· 10`. L3 `m² divides it`, "largest m?". L4 chips A–E.
- **asked**: L1 `m = 2`, `2² = 4`, 4 divides the product, tick. L2 "largest" underlined.
- **sol1-primes**: tiles 1–10 split into prime chips. L2 the 2s: 2→1, 4→2, 6→1, 8→3, 10→1, total 8. L3 the 3s: 3→1, 6→1, 9→2, total 4.
  L4 two 5s, one 7. Final shelf: eight 2s, four 3s, two 5s, one 7.
- **sol1-half**: L1 `6² = 2 × 3 × 2 × 3`. L2 the pairs glow, "every count doubles". L3 arrow "count ÷ 2".
  L4 the shelf splits into halves: 2222, 33, 5 slide into m. L5 the 7 stays alone, grey.
- **sol1-build**: L1 `2⁴ = 16`, `3² = 9`, `5`. L2 `16 × 9 = 144`, `144 × 5 =`. L3 `720`, tick on D.
- **sol2**: tiles 1–10 again. L2 `4 = 2²`, `9 = 3²`, `2 × 8 = 16 = 4²`. L3 tile 1 fades; 3, 5, 6, 7, 10 remain.
  L4 `3 × 6 = 18`, `5 × 10 = 50`, `18 × 50 = 900 = 30²`. L5 the 7 alone. L6 `m = 2 × 3 × 4 × 30 = 720`. L7 "when to use it" pill.
- **traps**: L1–L2 A 180: one 2 in each of 2, 4, 6, 8, 10 = five 2s → two in m; the missed 2s in 4 and 8 light up.
  L3–L4 B 240: one 3 in each of 3, 6, 9 = three 3s → one in m; the second 3 in 9 lights up.
  L5–L6 C 360: 8 drawn with two 2s, seven 2s → three in m; the third 2 lights up. L7 E 1440: `2⁵` in m needs `2¹⁰`, shelf has eight.
- **variant**: tiles 1–9. **variant-answer**: L1 tile 10 leaves with a 2 and a 5. L2 seven 2s = three pairs + 1, `2³ = 8`. L3 four 3s, `3² = 9`; single 5 and 7 grey.
  L4 `8 × 9 =`. L5 `72`.
- **recap**: L1 primes in pairs. L2 count → halve → round down → multiply. L3 `<SignOff text="Keep building squares!" />`.

## Traps in one line each
A: one 2 per even number. B: one 3 in 9. C: two 2s in 8. E: ten 2s needed, eight there.

## Thumb
Hook **"Hidden Square"**. Figure: tiles 1–10 around a big empty square labelled `m × m`, "?" inside. No prime shelf, no number in the square.
