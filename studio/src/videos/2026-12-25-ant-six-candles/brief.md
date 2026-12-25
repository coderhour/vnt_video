# Builder brief: 2026-12-25-ant-six-candles

Question `amc_practice_amc10_geometry_template:c1-614` (AMC 10, level 4).
Prompt: In the figure, regular hexagon \(ABCDEF\) is inscribed in a circle. Point \(P\) is on the arc between \(A\) and \(B\) that contains no other vertex, and \(PA + PB = 2\). What is \(PD + PE\)?
Core trick: the sum is the same for every P, so slide P to corner A; then Ptolemy twice (PD = √3·PA + 2·PB, PE = 2·PA + √3·PB) and add.

Choices A 2 + √3, B 2 + 2√3, C 4√3, **D 4 + 2√3** (correct), E 8. Variant: PA + PB = 5, find PC + PF → **5 + 5√3**. `verify.py` asserts all of this and the coordinates.
Hook pattern: **real-world setup** (as assigned): six candles on a round cake, an ant on the rim. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
App-first (`"mp4": "pending"`): do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the lines tts.py prints. Line refs L0, L1… are 0-based.
Related, not duplicates: `2026-11-30-hexagon-arc-chords` (same figure, but PA and PB are given and it wants PD alone) and `2026-12-25-square-rim-two-sums` (a square, long sum given). Here the lead method is sliding P, which neither uses as a solution. Their figure helpers may be reused.

## Title + thumb pairs considered
1. **"6 Candles, 1 Ant: A Hexagon Puzzle | AMC 10 Geometry" + "Think it's 8?"** (chosen)
2. "Ant on a Cake: How Far Are Two Candles? | AMC 10 Geometry" + "4 + 4?"
3. "Hexagon in a Circle: Two Near, Two Far | AMC 10 Geometry" + "Think it's 8?"
4. "The Point Moves, the Sum Doesn't | AMC 10 Geometry" + "Slide it!" (gives the method away)
5. "Hexagon Meets Ptolemy's Theorem | AMC 10 Geometry" + "Far two = ?"
Chosen over #3 because #3 reads almost like our existing "Hexagon in a Circle: How Long Is PD?"; "inscribed in a circle" is in the description's search line instead.

## Figure (unit circle, y up; to scale, same orientation as the bank figure)
Angles: A 90°, B 150°, C 210°, D 270°, E 330°, F 30°, P 115°. Compute points from the angles, don't type rounded values.
Screen = center (450, 450) + 290·(x, −y): A (450,160) top, B (199,305) upper left, C (199,595) lower left, D (450,740) bottom, E (701,595) lower right, F (701,305) upper right, P (327,187). Circle 160–740 both ways.
Variant figure: same, P at 130° = (264,228), so it is nearer B.
Equation panel x ≈ 970–1880. Labels ≥ 48 px with white halos, outside the circle; P's label up-left of P. `\dfrac` for any fraction.
Colours, for lengths in the figure AND equations: PA green #0cc281, PB teal/blue, PD purple #7b61ff, PE amber; hexagon dark ink, circle grey. Traps #ef4343, correct #21c45d.

**Sliding P (angle a from A, 25° → 0°)**: P moves along the circle, never on a straight tween. To keep PA + PB = 2 to scale, the radius grows with it:
R(a) = 290 · g(25°)/g(a), where g(a) = sin(a/2) + sin(30° − a/2). It goes from 290 to 300 px. Center fixed. All segments follow from the angle.

## Global rules: never show X before line Y
- No 4, 2√3 or "side = 2" before their lines in sol1. No 4 + 2√3 outside the choice chips, and no lit chip D, before sol1-pe L5.
- PA + PB = 2 is the only number before sol1-slide L3. No decimals anywhere, no live length readouts while P slides.
- No center, radii, diagonals of the hexagon or right-angle marks before sol1-pd. (In the intro, question and asked, only circle, hexagon, P and its four segments.)
- When P sits at A, label the point "P = A". PA has length zero there: draw nothing for it.
- Side letter t and the words "Ptolemy" not before sol2-rule / sol2-lengths. The rules for PD and PE not before sol2-apply L2 / L4.
- Variant: PC, PF drawn with "?"; no 5√3, 5 + 5√3 or 1 + √3 before variant-sol L2, L3, L4.
- Captions own y > 860. Every spoken number is on screen at that moment.

## Scenes
**intro** From frame 0: circle filled as a round cake seen from above, a small candle at each of the six corners, an ant dot at P (no letters). L0: candles light one by one; ant wiggles. L1: PA and PB draw with "near two: 2"; then PD and PE draw with "far two: ?". No hexagon side lines needed yet.
**question** Cake fades to the plain figure with letters. Full prompt card + five choice chips at once on L0. L0: hexagon traces A→F. L1: arc A–B glows, P pops. L2: PA, PB glow with "PA + PB = 2", then PD, PE with "PD + PE = ?". L3: name line, nothing new.
**asked** L0: short pair glows with 2, long pair with "?". L1: "?" on one side; P moves a little along the arc, all four segments follow, and it returns.
**try1** `<Countdown seconds={5}>`, figure, prompt and choices visible.

**sol1-idea** L0: P glides over the whole arc and back, segments follow, a steady tag "PA + PB = 2"; panel "one question, ONE answer". L1: ghost dots for P along the arc, each tagged "same sum"; corner A gets a glow.
**sol1-slide** L0: P starts to slide toward A, PA shrinks; "PA → 0". L1: PB brightens; "PB → 2". L2: slide goes on, with the ring of the starting circle left as a faint ghost so the tiny growth is visible. L3: P lands on A ("P = A"); side AB lit in PB's colour with "2", then "2" ticks on all six sides. This landing is a motion beat.
**sol1-pd** L0: AD glows purple through the center dot. L1: three long diagonals split the hexagon into six triangles, tint them alternately; "2" on the radius from center to A. L2: "2" on both halves of AD; panel "PD = AD = 2 + 2 = 4".
**sol1-pe** Fade the six triangles. L0: triangle ADE fills light; AE amber. L1: the arc A→B→C→D (left half, the one WITHOUT E) glows, "180°". L2: "angle = ½ of its arc", right-angle mark at E, "½ · 180° = 90°". L3: "AE² = 4² − 2² = 16 − 4 = 12", with AD = 4 and DE = 2 on the figure. L4: "√12 = √4 · √3 = 2√3", then "PE = AE = 2√3". L5: "PD + PE = 4 + 2√3", chip D lights, chime at the END of the line. Strong beat.

**sol2-rule** L0: P slides back to 115° (radius returns to 290), then wiggles; "any P on this arc". L1: title card "Ptolemy's theorem". L2–L3: small GENERIC four-sided shape on a circle in the panel (corners at 100°, 205°, 290°, 20°), sides p, q, r, w, diagonals d₁, d₂. L2: diagonals glow, "d₁ · d₂". L3: opposite pairs glow in two colours, "d₁·d₂ = p·r + q·w".
**sol2-lengths** L0: "t" on a side; AD and BE draw through the center, "AD = BE = 2t". L1: AE and BD draw; the skipped corners F (for AE) and C (for BD) blink; note "side 2 → AE = 2√3". L2: "AE = BD = √3 · t".
**sol2-apply** L0: outline A→P→B→D→A bold; diagonals AB and PD thick (AB is a side of the hexagon but a diagonal here). L1: term by term "t·PD = PA·√3t + PB·2t"; light each opposite pair: AP & BD, then PB & DA. L2: the three t's struck with `\cancel`; "PD = √3·PA + 2·PB". L3: outline A→P→B→E→A, diagonals AB and PE; "t·PE = PA·2t + PB·√3t" (pairs AP & BE, then PB & EA). L4: "PE = 2·PA + √3·PB", 2 and √3 pulse on their words.
**sol2-add** L0: both rules stacked; PA column boxes "√3 + 2", PB column boxes "2 + √3". L1: "PD + PE = (2 + √3)(PA + PB)". L2: "(2 + √3) · 2 = 4 + 2√3"; P glides along the arc while the result stays still; chime at the END. L3: two small cards "slide → fast", "Ptolemy → proof".

**traps** Figure on the left with P = A (side 2, AD = 4, AE = 2√3 marked), one card per choice on the right, in the spoken order E, C, B, A.
- L0: figure only. L1: E "4 + 4 = 8" (red on the second 4). L2: AD through the center glows; AE visibly misses the center; "AE < 4".
- L3: C "2√3 + 2√3 = 4√3" (red on the first term: "AD is 4"). L4: B "2 + 2√3" (red 2; half of AD glows as "radius"). L5: A "(2 + √3) · 2", with "· 2" in red as the forgotten step.
**variant** Variant figure. Card: "Regular hexagon ABCDEF is inscribed in a circle. P is on the arc between A and B that contains no other vertex. PA + PB = 5. PC + PF = ?" L0: hexagon, P, PA + PB = 5. L1: PC and PF draw with "?". PD and PE are NOT drawn.
**try2** `<Countdown seconds={5}>`, figure and card visible.
**variant-sol** L0: P slides to A along the arc (same R formula, start angle 40°); "side = 5". L1: AF lit, "PF = AF = 5". L2: AC lit, corner B blinks as the skipped one, "PC = AC = √3 · 5 = 5√3". L3: "PC + PF = 5 + 5√3", pill, chime at the END. L4: small panel "PC = PA + √3·PB", "PF = √3·PA + PB", "sum = (1 + √3)(PA + PB)"; P slides back.
**recap** L0: P glides to A once more, "slide to the easiest spot". L1: the Ptolemy row "d₁·d₂ = p·r + q·w". L2: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Think it's 8?"** ("8?" in red). Figure big on the right: cake circle, hexagon, six small candles, ant dot at P, PA and PB thick green/teal with a bold "2" beside the pair (outside the circle, by the arc), PD and PE thick purple/amber with a big "?" between them. No corner letters, no choices, no √3, no answer.
