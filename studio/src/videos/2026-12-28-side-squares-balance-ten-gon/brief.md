# Build brief: 2026-12-28-side-squares-balance-ten-gon

Question `amc_practice_amc10_mock_test_template:c2-133` (level 5). Answer **B = 40** (index 1). Variant (regular hexagon, same equation) answer **6**.
Parent: `2026-12-15-right-angle-diagonals` (12-gon, answer 75). Reuse its figure helpers, arcs, table and trap ladder with n = 10.
`narration.json` and `verify.py` (run it: prints coordinates) are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Four of the \(10\) vertices of a regular \(10\)-sided polygon are chosen and labeled \(A\), \(B\), \(C\), \(D\) in order around the polygon. For how many choices of the four vertices is \(AB^2+CD^2=BC^2+DA^2\)?"
Choices: A \(20\), B \(40\), C \(50\), D \(60\), E \(100\).

## What differs from the parent
- The question is about SIDES. New chapter `key-right` + `key-tilt` proves: equation true <=> diagonals perpendicular (both directions).
- 10 corners: 36 deg steps, 18 deg on the circle, opposite gaps add to 5, 4 x 4 = 16 patterns, 160 / 4 = 40. Jumps 2-4 (ten each) and 5 (five diameters).
- No square or rectangle fits this equation in a 10-gon: do NOT copy the parent's square inset or its "Squares work" idea.
- Traps: A = apart pairs (20), D = 40 + 20, E = all 100; C = a miscount in solution 2. The 40 corner pairs equal the answer by coincidence.

## Figure (exact)
Centre (520, 450), R 330, V0 at the top, clockwise. Thin grey circle and polygon, corner dots r 7. Right panel x 960-1880.
V0 (520,120) V1 (714,183) V2 (833.8,348) V3 (833.8,552) V4 (714,717) V5 (520,780) V6 (326,717) V7 (206.2,552) V8 (206.2,348) V9 (326,183)
- **Hero**: A = V0, B = V1, C = V4, D = V8. Gaps p, q, r, s = 1, 3, 4, 2; four different side lengths. Diagonals AC purple `#7b61ff`, BD green `#0cc281`,
  crossing at P = (557, 234) at exactly 90 deg. P label centred at (522, 303). Letters A-D outside the circle.
- **Tilt example** (key-tilt only): same A, B, C, D = V7. P = (573.6, 285), angle APB = angle CPD = 72 deg, the other two 108. P label at (546, 370).
- Side colours: AB and CD orange `#f59e0b`, BC and DA blue `#3b82f6`. In solution 1 the same colours go on the arcs p, r (orange) and q, s (blue).
- **Hexagon** (same centre and R): V0 (520,120) V1 (805.8,285) V2 (805.8,615) V3 (520,780) V4 (234.2,615) V5 (234.2,285).

## Not on screen too early
- Diagonals, P and any right-angle mark: not before `key-right` L0 (they are the key insight). Intro, question, asked, try1 show sides only.
- The word "perpendicular" not before key-tilt L3 (key-right may show 90 deg).
- 40 as a result, or a highlight on choice B: not before `sol1-count` L4. The five choice chips together are fine.
- 20, 50, 60, 100 as results: each only on its own traps line (sol1-count's 160 and sol2's 80 are fine).
- Variant: no example shape before variant-sol; 6 as the answer not before its L3; the six kites only on L4.

## Scenes
- **intro**: L0 the hero quad from frame 0 with coloured sides; the row `AB² + CD² = BC² + DA²` on a level balance. L1 a "how many?" pill.
- **question**: full card on the right, figure left. L0 four corners light up, A, B, C, D appear in order. L1 the equation is underlined, matching sides glow. L2 chips as read. L3 nothing new.
- **asked**: L0 orange pair on one pan, blue pair on the other. L1 the letters step one corner on (A -> V1, B -> V4, C -> V8, D -> V0): the two sides of the equation swap; then step back. Goal pill "count the shapes".
- **try1**: card, choices, countdown.
- **key-right**: L0 draw AC and BD, P appears. L1 right-angle mark at P, the four triangles PAB, PBC, PCD, PDA tinted in turn. L2 rows `AB² = PA² + PB²`, `CD² = PC² + PD²`.
  L3 rows `BC² = PB² + PC²`, `DA² = PD² + PA²`; both totals become `PA² + PB² + PC² + PD²`, a green `=`.
- **key-tilt**: L0 D steps from V8 to V7 (jump, no tween), the two 72-deg angles at P are shaded (label "< 90°", not 72). L1 `AB² < PA² + PB²`, `CD² < PC² + PD²`.
  L2 the other two angles "> 90°", `BC² > PB² + PC²`, `DA² > PD² + PA²`; the balance tips to the blue side; small note "tilted the other way: the same, swapped".
  L3 back to the hero; boxed rule `AB² + CD² = BC² + DA²  <=>  AC ⊥ BD`.
- **sol1-gaps**: L0 ten steps light up, "10 steps, 36° each". L1 arcs p, q, r, s, then the numbers 1, 3, 4, 2.
- **sol1-angle**: L0 shade triangle PBC, mark the outside angle APB and the inside angles at B (PBC) and C (PCB); `∠APB = ∠B + ∠C`. L1 "½ arc: 36° step -> 18°".
  L2 angle at C 18°, arc p (V0-V1) glows. L3 angle at B 72°, arc r (V4-V8) glows. L4 `18° + 72° = 90°`. L5 `angle = 18° × (p + r)`, then `18° × (p + r) = 90°`, `p + r = 5`.
- **sol1-count**: L0 pairs (1,4) (2,3) (3,2) (4,1). L1 `q + s = 10 - 5 = 5`, `4 × 4 = 16`. L2 `10 × 16 = 160`, the pattern steps from corner to corner.
  L3 the hero read from A, B, C, D: (1,3,4,2) (3,4,2,1) (4,2,1,3) (2,1,3,4). L4 `160 ÷ 4 = 40`, chip B green, the one strong beat.
- **sol2-one**: fresh figure. L0 diagonal V0-V4. L1 "jump 4", V1, V2, V3 glow. L2 dashed line through the centre parallel to V0-V4; the polygon flips onto itself (V0<->V9, V4<->V5).
  L3 chords V1-V8, V2-V7, V3-V6 with right-angle marks at (557,234), (617,418.5), (676.9,603). L4 "3 corners -> 3 partners".
- **sol2-table**: rows jump | partners | diagonals: 2|1|10, 3|2|10, 4|3|10, 5|4|5. L0 partners column. L1 diagonals column. L2 `10 × (1+2+3) + 5 × 4 = 60 + 20 = 80`. L3 `80 ÷ 2 = 40`. L4 pill "one picture or a formula".
- **traps**: L0 title "Perpendicular, but not the two diagonals". L1 V0-V2 and V3-V4 in red, never cross, chip A 20. L2 `40 + 20 = 60`, chip D. L3 V0-V2 and V2-V5, right angle at V2, diameter V0-V5 dashed.
  L4 `5 × 8 = 40 corner pairs`, note "same number as the answer, by coincidence". L5 `60 + 40 = 100`, chip E. L6 table row 5 with its 5 crossed out and a red 10: `10 × (1+2+3+4) = 100`, `100 ÷ 2 = 50`, chip C.
- **variant**: hexagon and card "Regular hexagon, corners A, B, C, D in order: how often is AB² + CD² = BC² + DA²?". **try2**: same card, countdown.
- **variant-sol**: L0 the kite V0, V1, V2, V4 (gaps 1, 1, 2, 2; diagonals V0-V2 and V1-V4 cross at (662.9, 367.5)), `p + r = 3`. L1 (1,2) (2,1), "same for q, s". L2 `2 × 2 = 4`, `4 × 6 = 24`. L3 `24 ÷ 4 = 6`. L4 six small hexagons, the kite turned one step each.
- **recap**: L0 hero with the balance and the right angle. L1 orange arcs p and r glow, "p + r = half the circle". L2 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 20: perpendicular pairs with four different ends that never cross · C 50: ten centre diagonals instead of five · D 60: crossing + never crossing · E 100: every perpendicular pair, shared corners too.
Bank `choice_notes` cover D and E; A and C are our "what you'd get if" stories (numbers asserted in verify.py).

## Thumb
Chip "AMC 10 Practice", hook **"Do They Balance?"** ("Balance?" red). Figure: the 10-gon with the hero quad, orange AB / CD and blue BC / DA, a small square drawn on each side if it fits.
No diagonals, no right angle, no 40.

## As built (differences)
- Letter A sits inside the polygon at (497,178) (the chapter pill covers the space above V0). Balance (`Balance`) = squares on the four real side lengths (scale 0.29), used in intro, asked, key-tilt (0.62), recap.
- key-right totals: `S = PA² + PB² + PC² + PD²`, then `AB²+CD² = S`, `BC²+DA² = S`. Pause cards: shortened card, chips, countdown at 70 %.
- sol1-count L4: five chips with B green (no Answer badge); variant-sol L4: six small hexagons with the kite turned a step each.
- After review: figure layer (`Stage`) sits 14 px lower than the coordinates above; asked shows the five chips under a smaller balance (scale 0.7); balance square scale 0.255, key-tilt weighs the tilted shape.
- traps L6: A / D / E rows clear first; the wrong 10 is struck out and points to 5 (not the 5 crossed out).
