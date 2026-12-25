# Build brief: 2026-12-24-three-equal-slices-point

Question `amc_practice_amc8_geometry_template:c1-865` (level 4). Answer **B = 8** (index 1): P = (5, 3). Variant answer **11**: (7, 4). Parent (NEAR): `2026-11-18-point-in-square-areas` (its P-with-triangles shading is reusable; not its numbers).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed per scene (L0 = first). 1920×1080, y down, stage above y ≈ 860, maths ≥ 48 px.
Badge "AMC 8-style". Pauses hold 5 (`<Countdown seconds={5}>`), question card still visible. SFX: tick on pauses, chime at the END of the two reveal lines.

Prompt (verbatim): "Triangle \(ABC\) has \(A = (0, 0)\), \(B = (12, 0)\) and \(C = (3, 9)\). Point \(P\) inside it makes triangles \(PAB\), \(PBC\) and \(PCA\) all have the same area. What is the sum of the coordinates of \(P\)?"
Choices: A 6, B 8, C 12, D 16, E 24.

## Not on screen too early
- The point P at its true place: not before sol1-slide L5 (height line y = 3 from sol1-height L3 is fine). (5, 3) not before L5; the sum 8 not before L7 (L6 shows `5 + 3 =`).
- No grid, no axis ticks and no P dot before the pause; use a floating `P?` tag beside the triangle.
- 11: not before variant-answer L4 (L3 shows `7 + 4 =`).

## Figures
- Before the pause: sketch, no grid, tag "not to scale": A (420, 700), B (1320, 700), C (645, 440) px, labels (0, 0), (12, 0), (3, 9). With AB as a 12-ruler its balance point reads about 6 (verify.py).
- From sol1-height on: true grid, 60 px per unit, y up, origin at (300, 760): A (300, 760), B (1020, 760), C (480, 220), D (540, 760), M (660, 760), P (600, 580). Right panel for rows from x = 1140.
- PAB green, PBC purple, PCA amber, everywhere.

## Scenes
- **intro**: the sketch; three slice colours shimmer over it without borders; `?`.
- **question**: L0 name line, nothing new. L1 A and its label, L2 B and C, sides drawn. L3 three chips PAB = PBC = PCA (equal areas). L4 goal "x + y = ?". L5 choices.
- **asked**: L0 a bar cut into three equal parts, "1/3 each". L1 `P = (x, y)`, `x + y = ?`.
- **sol1-height**: L0 true grid, base 12, dashed height 9. L1 `½ × 12 × 9 = 54`, `54 ÷ 3 = 18`. L2 `6 × height = 18`. L3 `height = 3`, dashed line y = 3 across the triangle, `y = 3`.
- **sol1-slide**: L0 amber chip `PCA = 18`. L1 D at (4, 0), triangle DCA shaded, base 4, height 9. L2 `½ × 4 × 9 = 18` ✓. L3 side AC and the dashed line through D parallel to it, equal distance ticks. L4 step on AC: right 3, up 9; small step right 1, up 3. L5 from D: up 3, right 1, P lands on the crossing with y = 3, label (5, 3). L6 `5 + 3 =`. L7 `8`, B badge, confetti, all three slices fill.
- **sol2**: L0 M (6, 0), line CM. L1 halves CAM and CMB, bases 6 and 6. L2 a P on CM (draw it at (5.5, 1.5), not yet the final spot), PAM and PMB shaded. L3 they fade; PCA = PBC. L4 P jumps to height 3; `PAB = 18`, `18`, `18`. L5 step left 3, up 9; a third: left 1, up 3, (5, 3). L6 M tagged "average of A and B", then the three corners equally weighted. L7 `(0+12+3)/3 = 5`, `(0+0+9)/3 = 3`.
- **traps**: L0 E `15 + 9 = 24`, "÷ 3 missing". L1 C point C, `3 + 9 = 12`. L2 A point M, `6 + 0 = 6`, "on the edge". L3 D corner sums A 0, B 12, C 12. L4 line x + y = 12 runs along side BC; the inside is shaded "less than 12"; 12, 16, 24 struck.
- **variant**: sketch only, corners (0, 0), (15, 0), (6, 12), no P. **try2** pause.
- **variant-answer**: L0 `(0+15+6)/3 = 7`. L1 `(0+0+12)/3 = 4`. L2 true grid, bottom slice `½ × 15 × 4 = 30`, whole `90`. L3 P (7, 4), `7 + 4 =`. L4 `11`.
- **recap**: L0 three corners and their average. L1 cardboard triangle balanced on a pencil tip; `<SignOff start={at(scene, 1, 0.7)} text="Try it!" />`.

## Traps in one line each
A 6 uses the midpoint M (6, 0) · C 12 uses corner C, 3 + 9 · D 16 is impossible inside, x + y < 12 · E 24 forgets to divide by 3.

## Thumb
Chip "AMC 8 Practice", hook **"Where Is P?"**; figure: the not-to-scale sketch with (0, 0), (12, 0), (3, 9) and a floating `P?` outside. No slices meeting at a point, no 8, no (5, 3).
