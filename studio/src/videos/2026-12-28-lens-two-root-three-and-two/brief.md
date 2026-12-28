# Build brief: 2026-12-28-lens-two-root-three-and-two

Question `amc_practice_amc10_geometry_template:c1-709` (AMC 10, level 4). Answer **A = 10π/3 − 4√3** (index 0). Variant answer **24π − 18√3**.
Parent: `2026-12-24-circle-bite-kite` (c5-131: radii √3 and 1, centers 2 apart, area OUTSIDE the small circle).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line.

Prompt (verbatim): "Circle \(P\) has radius \(2\sqrt{3}\) and circle \(Q\) has radius \(2\). Their centers are \(4\) apart. What is the area of the shaded region inside both circles?"
Choices: A 10π/3 − 4√3, B 10π/3 − 2√3, C 14π/3 − 4√3, D 16π/3 − 4√3, E 14π/3 − 2√3.

## What differs from the parent
- Same figure scaled by 2: `MAIN = {R: 2√3, r: 2, d: 4}`. Halve U and every pixel stays: full view U 80, zoom view U 130. Labels are 2√3, 2, 4.
- The goal is the LENS (in both circles), not the bitten circle. It is the shaded region from frame 0. No "12π − lens" step anywhere; the parent's sol1-plan scene and the "more / less than 2π" chips are gone.
- The centers are spoken as P and Q: label them. In the parent's code and brief `P` is the top CROSSING point; here crossing points are unlabeled dots (X, X' below).
- Solution 2 (cut the lens in two), all trap cards, the box check and the variant are new. Correct chip is A, not E.

## Figure (maths coords, y up, to scale; compute from formulas)
P = (0, 0) r 2√3. Q = (4, 0) r 2. Crossing points X = (3, √3), X' = (3, −√3). Small circle meets PQ at x = 2, big circle at x = 2√3 = 3.46.
- Full view, 80 px/unit, P at screen (380, 510): Q (700, 510), X (620, 371), X' (620, 649); big r 277, small r 160.
- Zoom view, 130 px/unit, P at (130, 510): Q (650, 510), X (520, 285), X' (520, 735); big r 450, small r 260. Clip x 40-920, y 225-795. Equation panel x 960-1880.
- Big slice = P, X, X', 60°. Small slice = Q, X, X', 120°. Kite = P, X, Q, X' = big slice ∪ small slice. Lens = big slice ∩ small slice. The small slice is wholly inside the kite.
- The cut XX' is the line x = 3. RIGHT piece of the lens (x 3 to 3.46) = big slice − triangle PXX'. LEFT piece (x 2 to 3) = small slice − triangle QXX'.
- Until sol1-triangle draw the radii away from the crossing points, as in the parent. Dashed PQ labelled 4 underneath.
Colours as the parent: big green, small purple, lens orange, kite dark outline, traps red.

## Not on screen too early
- Radii to X, slices, kite: not before sol1-triangle L0. Right-angle mark not before L2. 60° / 30° not before L4, the center angles 60° / 120° not before L6.
- 12π not before sol1-slices L1, 2π not before L2, 4π and 4π/3 not before L3. 10π/3 outside the choice chips not before sol1-finish L3. Lit A chip and full answer not before L4.
- The cut XX' and "two pieces" not before sol2 L0.
- Variant: no angles, cut or π values before variant-sol says them.
- The only decimals allowed are in traps L4-L5 (box and size check).

## Scenes
- **intro**: full view from frame 0, lens orange. L0 lens outline traces (two arcs). L1 "Area = ?". No numbers.
- **question**: L0 full prompt card at once; 2√3, then 2, then dashed 4 appear as spoken. L1 lens pulses. L2-L6 choices light as read. L7 name line.
- **asked**: L0 2√3, 2 and 4 glow in turn. L1 lens fills stronger, label "lens" with a leader, goal chip "Area of lens = ?".
- **try1**: countdown, figure and choices.
- **sol1-triangle** (parent's scene): L0 triangle P Q X, labels 2√3, 2, 4. L1 `(2√3)² = 4 × 3 = 12`, `2² + (2√3)² = 4 + 12 = 16`, `4² = 16`. L2 right-angle mark at X.
  L3 triangle flips over PX; mirror image of Q lands at (2, 2√3) = screen (540, 233); new side `2 + 2 = 4`, straight because of the two right angles; three sides labelled 4. L4 60° at three corners, corner at P splits 30° + 30°.
  L5 flipped copy fades, triangle mirrors down onto X'. L6 `30° + 30° = 60°` at P, `60° + 60° = 120°` at Q.
- **sol1-slices**: L0 both slices fill in turn. L1 big circle outline glows, `π(2√3)² = 12π`. L2 mini circle cut in 6, `60°/360° = 1/6`, `1/6 × 12π = 2π`. L3 `π × 2² = 4π`, mini circle cut in 3, `120°/360° = 1/3`, `1/3 × 4π = 4π/3`.
  L4 zoom view, THE aha beat: slices slide home, kite outline draws, lens gets "×2". L5 picture equation: green slice + purple slice = kite + lens.
- **sol1-finish**: L0 `lens = both slices − kite`. L1 kite splits along PQ, `½ × 2 × 2√3 = 2√3`. L2 `2 × 2√3 = 4√3`. L3 `2π + 4π/3 = 6π/3 + 4π/3 = 10π/3`. L4 `lens = 10π/3 − 4√3`, badge "A", chime.
- **sol2**: zoom view, kite cleared, lens orange. L0 cut XX' draws, the pieces part by ~10 px, then close. L1 right piece glows with the big slice and triangle PXX' hatched; then left piece with the small slice and triangle QXX' hatched.
  L2 top half of the small triangle: corners Q, X and the foot M = (3, 0), hypotenuse 2, right-angle mark at M, 60° at Q; ghost mirror over XM completes the equal-sided triangle with side 2 (third corner (2, 0)). L3 `½ × 2 = 1` on MQ, `4 − 1 = 3` on PM.
  L4 `√(2² − 1²) = √3` on MX, whole cut `2√3`. L5 `½ × 2√3 × 3 = 3√3` with triangle PXX' filled. L6 `½ × 2√3 × 1 = √3` with triangle QXX' filled. L7 `2π − 3√3` tied to the right piece, `4π/3 − √3` to the left piece.
  L8 `6π/3 + 4π/3 − 3√3 − √3 = 10π/3 − 4√3`, tick. L9 two small sketches: slices filling a kite / slices poking out of one (no numbers).
- **traps** (one card at a time; the figure keeps the TRUE angles): L0 card B, half the kite filled. L1 card C, "narrow slice" pointing at P. L2 card D. L3 card E.
  L4 a box around the lens, x 2 to 2√3, y −√3 to √3: `2√3 + 2 − 4 ≈ 1.5` wide, `2√3 ≈ 3.5` tall. L5 `1.5 × 3.5 < 6`; A ≈ 3.5 ticked; B ≈ 7.01, C ≈ 7.7, D ≈ 9.8, E ≈ 11.2 crossed.
- **variant**: 42 px/unit, centers (340, 510) and (592, 510), both r 252 (each circle goes through the other's center); crossing points (466, 292) and (466, 728). L0 labels 6 on two radii drawn away from the crossing points. L1 lens orange, "Area = ?".
- **try2**: countdown, figure and question.
- **variant-sol**: L0 triangle of the two centers and the top crossing point, 6 on each side. L1 `60° + 60° = 120°` at both centers, `π × 6² = 36π`, `1/3 × 36π = 12π`. L2 cut draws, 3 and 3 on the center line, `√(6² − 3²) = √27 = 3√3`.
  L3 `½ × 6√3 × 3 = 9√3`, one triangle filled. L4 `12π − 9√3` on one piece, then `× 2 = 24π − 18√3`, badge, chime. Never draw these slices as filling the kite: they poke out of it.
- **recap**: L0 the main lens cut in two, "piece = slice − triangle". L1 zoom view, right-angle mark at X, the two slices slide home into the kite outline. L2 `<SignOff text="Keep exploring!" />`.

## Traps in one line each
B: one triangle only, `10π/3 − 2√3` · C: angles swapped, `12π/3 + 4π/6 = 4π + 2π/3 = 14π/3`, minus 4√3 · D: 120° twice, `4π + 4π/3 = 16π/3`, minus 4√3 · E: swapped and one triangle, `14π/3 − 2√3`.

## Thumb
Chip "AMC 10 Practice", hook **"Find This Sliver"** ("Sliver" red). Figure: full view, lens solid orange with a red "?" beside it on a leader, labels 2√3 and 2 on radii drawn away from the crossing points. No kite, no slices, no cut, no answer.

## As built
- question / asked: question card + 2-column choices in the right panel; try1 and try2 use a top question bar, a smaller figure (`SMALL`), a choice column and the countdown. P and Q are labelled on the figure; the dashed 4 sits left of the lens.
- sol1-slices rows use split parts (`Parts`) so every result shows only when spoken; the equation picture (slice + slice = kite + lens) is on L5.
- sol2: pieces part by 10 px at the cut, hatch on the triangles in L1, half-triangle with ghost mirror in L2, an orange bracket for the whole cut 2√3, rows end at L7; L9 shows two small sketches (fit / poke out).
- traps: B half the kite filled, C narrow-slice label, D / E rows, box with ≈1.5 and ≈3.5, then A ≈ 3.5 ticked and B 7.01, C 7.7, D 9.8, E 11.2 struck out.
- variant-sol: no slices drawn (they poke out of the kite); only angle arcs, the cut and one filled triangle.
- Figures are to scale (brief contract); the size check in traps relies on that.
- After review: result rows stay up until their numbers are used (slices, finish, sol2, variant-sol); sol2 L5-L6 draw the triangle heights; the asked chip reads "Lens area = ?" beside choice E.
