# Build brief: 2026-12-24-neighbor-cubes-minus-one

Answer **3 (index 2, choice C)**. Variant: **(41³ − 40³ − 1)/41 = 120**.
NEAR; nearest by wording only (`2026-11-18-triple-product-fractions`): a different problem; stock lines reused.

Question `amc_practice_amc8_mock_test_template:c2-962` (level 4). No figure in the bank; nothing is drawn to scale.
Bank prompt (verbatim): "What is \(\dfrac{2025^3 - 2024^3 - 1}{2025 \times 2024}\)?"
Choices in order: \(1\), \(2\), \(3\), \(2024\), \(2025\).

## Global rules
- 1920×1080, stage above y ≈ 860. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed). `narration.json` and `verify.py` are the contract.
- question: full prompt card and all five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, the question (or variant) card still visible, calm. Variant cards show no choices.
- Show only numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line, the one strong motion beat. Never write a false chained equation.

## Not on screen before
- Any cube drawing: sol1-peel L1. The shell pieces: sol1-peel L4. 3 as a count or label: sol1-match L5 (before that, name the pieces top / front / side, no "×3").
- Variant: "3 × 40" on variant-answer L3; 120 only on L4.
- The cube is drawn off-scale (edge about 8 blocks, one-block shell) and tagged "not to scale".

## Scenes
- intro: two huge cubes "2025³" and "2024³", a tiny block "− 1", all over a fraction bar with "?".
- question: L2 numerator builds. L3 denominator. L4 "= ?". L5 five chips.
- asked: L1 "2025³: over 8 billion" (rounded words only). L2 2024 and 2025 side by side on a short number line, "+1".
- sol1-peel: isometric cube. L1 edge label 2025. L2 the inner cube (edge 2024) slides out from the back corner, fades. L3 the one-block shell stays: top, front, side coloured. L4 it splits: a flat square on each face, 2024 by 2024. L5 rods between each pair of squares, 2024 long. L6 the single corner block lifts off with "− 1".
- sol1-match: L1 one rod attaches to one square: a 2024 by 2025 rectangle. L2 it matches "2025 × 2024" in the denominator. L3 the other rods attach to theirs. L4 rectangles named top, front, side; "= ?". L5 **3**, chip C ✓.
- sol2: rows. L1 "n = 2024, n + 1 = 2025". L2 "(n + 1)³ = n³ + 3n² + 3n + 1". L3 the peeled cube returns small, each piece linked to its term. L4 n³ and 1 strike out: "3n² + 3n". L5 "3n(n + 1)". L6 over "n(n + 1)", cancel, 3. L7 "27 − 8 − 1 = 18". L8 "2 × 3 = 6", "18 ÷ 6 = 3". L9 tip card.
- traps: L1 one rectangle only. L2 two rectangles, the third a dashed ghost. L3–L4 rectangles stacking up to nearly fill the cube, beside the thin shell. L5 the corner block back on, "not a whole number".
- variant: "(41³ − 40³ − 1)/41 = ?".
- variant-answer: L1 the three rectangles, 40 by 41. L2 "3 × 40 × 41". L3 41 cancels, "3 × 40 = ?". L4 **120**.
- recap: L1 "n and n + 1". L2 big cubes vanish, thin pieces stay. L3 `<SignOff start={at('recap', 2, 0.1)} text="See you soon!" />`.

## Traps in one line
1 = one square with its rod; 2 = missed one side, two rectangles; 2024 and 2025 = nearly the whole cube, far bigger than a one-block shell.

## Thumb
Hook "Too Big to Cube?" (red "Cube?"). Figure: the bare fraction with the two giant numbers as oversized blocks. No shell, no pieces, no 3 as a result (only exponents).

## As built
- Cube is an isometric SVG of boxes (edge 8, "not drawn to scale"): L1 solid cube, L2 inner cube (violet) slides right, L3 three slabs (top green, front violet, side amber) pulled apart, L4 the 7 pieces (3 squares, 3 rods, corner), L5 rods dark slate, L6 corner red flies out with "− 1".
- sol1-match is flat: three 7:1 rectangles (square + rod) with the rod gliding on; row `2024 × 2025 = 2025 × 2024`.
- sol2 rows A–G build up, then fade into the 2 and 3 check rows; the L3 mini cube + 4 chips link the pieces to n³, 3n², 3n, 1.
- traps: A one rectangle, B two + dashed ghost, D/E a stack of rectangles in a wireframe cube beside the thin shell, then the red corner block.
- Thumb "Too Big to Cube?": the bare fraction, no figure.
- After review: rods sit evenly between their squares; traps shell is pulled apart; sol2 chips 2 × 2 with the fraction top right; check row starts from 3³ − 2³ − 1; recap corner fades out.
