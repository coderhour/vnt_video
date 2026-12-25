# Build brief: 2026-12-24-leg-24-triangles (parent `2026-12-15-side-sixty-triangles`, TWIN, an AMC 10 video)

Question `amc_practice_amc8_geometry_template:c1-446`. Answer **7** (choice D, index 3). Variant (leg of 20) answer **4**.
Prompt (verbatim): "How many different right triangles with whole-number side lengths have a leg of length \(24\)?"
Choices A–E: 3, 4, 5, 7, 8.
**Biggest difference from the parent: 24 is always a LEG.** Drop the parent's hypotenuse case (scenes hyp-threes, hyp-twos), its "13 + 1" sum and
every "60 = hypotenuse" picture. Every "AMC 10" chip becomes "AMC 8". Lines are 1-based.

The 7 triangles (pair u × v = 144 → b = v − u, c = u + v):
1 × 144 → 143, 145 · 2 × 72 → 70, 74 · 3 × 48 → 45, 51 · 4 × 36 → 32, 40 · 6 × 24 → 18, 30 · 8 × 18 → 10, 26 · 9 × 16 → 7, 25.

## Not on screen before
- 7 as a count, ✓ on D: answer L2. No counter on the pair list, no row numbers.
- The triangle 7, 24, 25: traps L6 (it shows a "7"). In leg-check only the 1 × 144 and 8 × 18 triangles are worked out.
- 576: leg-setup L3. 144: leg-parity L5. 15 divisors: sol2 L4.
- Variant: 400, 100, the pairs and 4 as a count only in variant-sol.

## Scenes
- **intro** (parent intro): triangle 24-143-145 to scale, 10 px per unit: right angle (240, 620), top (240, 380), far corner (1670, 620).
  Labels "24" left, "143" below, "145" above the long side, right-angle mark. Row `24² + 143² = 145²` may be left out (not spoken).
- **question**: card + chips A 3 · B 4 · C 5 · D 7 · E 8 up by frame 240; highlight "a leg of length 24" on L2.
- **asked** (parent asked, left triangle only): generic triangle, legs labelled "24" and "b", right-angle mark; both legs glow, longest side greyed for 24.
  L2 the flipped copy lands on it, "= same".
- **try1**: as parent.
- **leg-setup**: parent scene with 24. Generic triangle left (drawn 240 × 360 px, labels 24 / b / c). Rows: L2 `24² + b² = c²`; L3 `c² − b² = 576`;
  L4 `c² − b² = (c − b)(c + b)`; L5 `(c − b)(c + b) = 576`.
- **leg-parity**: L1 `(c + b) − (c − b) = 2b` "even"; L2 "both even" stays, "both odd" struck; L3 red card `9 × 64 = 576`, `c = 73 ÷ 2 = 36.5` ✗;
  L4 `c − b = 2u`, `c + b = 2v`; L5 `4uv = 576`, `uv = 144`; L6 `u < v`.
- **leg-list**: table u | v, rows land with their words. L2 1 · 144, 2 · 72, 3 · 48, 4 · 36; L3 6 · 24, 8 · 18, 9 · 16; L4 12 · 12 struck red, "b = 0".
- **leg-check**: L1 `c = u + v`, `b = v − u`; L2 row 1 · 144 → `144 − 1 = 143`, `144 + 1 = 145`, the intro triangle small; L3 row 8 · 18 → 10 and 26, triangle
  10-24-26 to scale (10 px per unit: leg 24 vertical, leg 10 across).
- **answer** (parent answer, new sum): L1 brackets run down the rows of the table; L2 "7 triangles" green, chime at line end; L3 chip D ✓.
- **sol2** (parent sol2 with two primes): L2 `144 = 16 × 9`, then `2 × 2 × 2 × 2 × 3 × 3`; L3 two pick columns, twos 0 1 2 3 4 "5 ways", threes 0 1 2 "3 ways";
  L4 `5 × 3 = 15`; L5 fifteen dots (1, 2, 3, 4, 6, 8, 9, 12, 16, 18, 24, 36, 48, 72, 144) pair up, 12 alone, `14 ÷ 2 = 7`; L6 tip.
- **traps** (red cards, chip lit): L1 E 8: row 12 · 12, "b = 0". L2 B 4: b = 32, 45, 70, 143 all longer than 24. L3 A 3: b = 7, 10, 18 all shorter than 24
  (show as bars; label values are optional since they are not spoken). L4 `4 + 3 = 7`. L5 C 5: 3-4-5 grows by 8 into 24-32-40; tag "scaled copies: 5".
  L6 the two others: 7-24-25 to scale (10 px per unit) and the 24-143-145 sliver, tag "not copies".
- **variant** / **try2**: card "How many different right triangles with whole-number sides have a leg of length 20?".
- **variant-sol** (parent variant-sol, no hypotenuse line): L1 `20² = 400`, `(c − b)(c + b) = 400`; L2 `4uv = 400`, `uv = 100`;
  L3 rows 1 · 100, 2 · 50, 4 · 25, 5 · 20 (triangles 20-99-101, 20-48-52, 20-21-29, 15-20-25 may be added at L5); L4 10 · 10 struck; L5 "4 triangles", chime at line end.
- **recap** (parent recap without its hypotenuse line): L1 rule card `leg² = (c − b)(c + b)`, "both even or both odd"; L2 SignOff text "Happy solving!".

## Traps in one line each
A 3: only b < 24 (7, 10, 18) · B 4: only b > 24 (32, 45, 70, 143) · C 5: only scaled copies (10, 18, 32, 45, 70), missing 7-24-25 and 24-143-145 · E 8: 12 × 12 kept (bank).

## Off-scale
The answer is a count, so no length gives it. The generic triangle uses legs 240 × 360 px (b would be 36, which is NOT a solution: `24² + 36²` is no square).
Never draw the seven triangles, or a fan of them, before answer L2.

## Thumb
Chip "AMC 8 Practice" (the parent says AMC 10). Hook **"Count Them All"** (last word red). Figure: one shared vertical leg "24" with TWO triangles on it, feet at 18 and 45
(12 px per unit), and a "?" on the open floor. Not the parent's fan of four (4 is choice B and the variant's answer). No count, no choices.
