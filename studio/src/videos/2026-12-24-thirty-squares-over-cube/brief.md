# Build brief: 2026-12-24-thirty-squares-over-cube

AMC 8-style, Level 4. Question `amc_practice_amc8_arithmetic_template:c1-725`. Answer **0.35** (choice C, index 2; true value 9455/27000 = 0.3502). Variant (1² + … + 10²)/10³ = **0.385** exactly.
Bank prompt (verbatim): "Which is closest to \\(\\frac{1^2 + 2^2 + 3^2 + \\cdots + 30^2}{30^3}\\)?"
Choices A–E: 0.03, 0.1, 0.35, 0.5, 1. No bank figure.
Nearest video `2026-11-19-sum-inverse-squares` is a different problem (NEAR, new script). Line numbers are 1-based inside each scene.
The voice says "thirty-five hundredths"; the SCREEN shows decimals. No Σ sign.

## Must not be on screen early
- Before the first pause: no squares stacked beside or inside a cube, no pyramid, no bars, no number line: a true-size picture gives the size away.
  Show only the written fraction and unscaled number tiles.
- Before sol1-sum L7: no 0.35 except on the choice chip, no ✓. L6 shows `? × 270 ≈ 9,455`; `35 × 270` waits for L8.
- Before variant-answer L4: no 385 and no 0.385.

## Key visual: three number triangles
Row r of a triangle holds r discs, each showing r. Copy 1 green #0cc281 (the 1 at the top), copy 2 violet #7b61ff (the 1 bottom left), copy 3 orange (the 1 bottom right).
Disc at spot (a, b, c), a + b + c = n − 1, shows n − a, n − b, n − c (verify.py `stacks`). Turn = 120° with the digits kept upright.
For n = 3 the stacked spots, top to bottom, read (1,3,3) / (2,2,3) (2,3,2) / (3,1,3) (3,2,2) (3,3,1), each = 7.

## Scenes
- intro L1: the fraction with "1² + 2² + ⋯ + 30²" on top and "30³" below, big "= ?".
- question L2: top glows. L3: bottom glows, then "closest". L4–5: chips A–E light one by one.
- asked L1: `30 × 30 × 30 = 27,000`. L2: tiles `1 + 4 + 9 + ⋯ + 900 = ?`.
- try1: PauseCard, countdown 5, prompt and choices visible.
- sol1-triangle L1: empty 3-row triangle. L2: rows fill 1 / 2 2 / 3 3 3, row sums 1, 4, 9 at the side. L3: two copies slide out, turn, stack back (numbers side by side in
  each spot). L4: top spot `1 + 3 + 3 = 7`. L5: move along one edge step, tags "same", "+1", "−1". L6: all six spots show 7.
- sol1-sum L1: 30-row triangle outline, top spot `1 + 30 + 30 = 61`. L2: `1 + 2 + ⋯ + 30 = 15 × 31 = 465` spots. L3: `465 × 61 = 28,365`. L4: `÷ 3 = 9,455`.
  Beside it the same as a formula: `30 × 31 × 61 / 6`. L5: `27,000 ÷ 100 = 270`. L6: `? × 270 ≈ 9,455`. L7: `≈ 0.35`, chip C green (one strong beat).
  L8: `35 × 270 = 9,450`, "5 left".
- sol2 L1: 30 squares as a row cut into 6 groups 1–5, 6–10, …, 26–30. L2: group tops 25, 100, 225, 400, 625, 900. L3: `5 × (25 + 100 + 225 + 400 + 625 + 900) = 11,375`.
  L4: 0, 25, 100, 225, 400, 625. L5: `= 6,875`. L6: number line 0 to 1 with band 6,875/27,000 to 11,375/27,000 (≈ 0.25 to 0.42) and the five choices; ticks halfway to the neighbours of C at 0.225 and 0.425, the band lies between them. L7: "When to use it" tag.
- traps, one red card each: L1 E `30 × 900 / 27,000 = 1`. L2 D `(1 + 2 + ⋯ + 30) / 30² = 465/900 ≈ 0.52`. L3 A `900 / 27,000 ≈ 0.03`.
  L4 B `27² + 28² + 29² + 30² = 3,254 > 2,700`.
- variant L1–2: `(1² + 2² + ⋯ + 10²) / 10³ = ?`, tag "exact, as a decimal". try2: PauseCard, countdown 5.
- variant-answer L1: 10-row outline, `1 + 10 + 10 = 21`. L2: `55 × 21 = 1,155`. L3: `1,155 ÷ 3 ÷ 1,000 = ?`. L4: `= 0.385`, green badge.
- recap L1: the stacked triangles, `spots × (2n + 1) ÷ 3`. L2: `n(n+1)/2 × (2n+1) ÷ 3 = n(n+1)(2n+1)/6`. L3: the squeeze band. L4: `<SignOff text="Bye for now!" />`.

## Traps (one line each; the bank has no notes)
A 0.03: only 30² kept. B 0.1: no natural slip, needs a top of 2,700. D 0.5: squares forgotten. E 1: every square taken as 30².

## Thumb
Chip "AMC 8 Practice". Hook "Guess the Size!". Figure: the written fraction with "= ?". Never 0.35, 9,455, a cube with a pyramid in it, or a trap value.
