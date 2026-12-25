# Builder brief: 2026-12-24-circle-square-corner-cut

Question `amc_practice_amc10_geometry_template:c5-125` (AMC 10, level 4): square of side 20, inscribed circle, a line touching the circle cuts off a right triangle at one corner, longest side 9. Area of the triangle?
Choices **A 10** (correct), B 15, C 20, D 30, E 40. Variant: square 40, long side 17 → **60**. `verify.py` asserts every number below.
56 lines. Hook pattern: **trap-first** (choice C, 20). Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />` in recap.

Title: "Circle in a Square, One Cut: Not 20! | AMC 10 Geometry". Thumb hook: **"Corner area?"**
Pairs considered: (1) the chosen one; (2) "Think It's 20? Circle in a Square | AMC 10 Geometry" + "Cut the corner"; (3) "Side 20, Cut 9: Find the Area | AMC 10 Geometry" + "Not 20!"; (4) "You Don't Need the Legs! | AMC 10 Triangle Area" + "Only a 9?"; (5) "One Line Touches the Circle | AMC 10 Geometry" + "Shaded = ?". (1) beats (2) because the shape comes first, so the 40-character mobile cut still shows both the picture and the trap.

## Figure (maths coords, y up, to scale; circle center O = origin)
Circle radius 10. Square corners (±10, ±10). Our corner C = (10, 10), top right. Touching points T = (0, 10) (top), R = (10, 0) (right).
Triangle: left corner P = (1.2984, 10), lower corner Q = (10, 7.7016), right angle at C. Touching point on the long side S = (2.5538, 9.6684).
Legs: top PC = a = (11+√41)/2 ≈ 8.70, right CQ = b = (11−√41)/2 ≈ 2.30. PT = PS = 1.298 (green); QS = QR = 7.702 (purple).
Compute these from the formulas in code, don't type rounded values.

- **Full view** (intro, question, asked, try1, traps): 28 px/unit, O at (400, 500) → square x 120–680, y 220–780; P (436, 220), Q (680, 284), S (472, 229).
- **Quarter view** (sol1-tangents, sol1-perimeter, sol2): zoom on the top right quarter, 60 px/unit, O at (160, 800) → T (160, 200), C (760, 200), R (760, 800), P (238, 200), Q (760, 338), S (313, 220). Move from full to quarter view with one smooth camera zoom; keep the square's two edges and the circle's arc running past the quarter, clipped, so it still reads as the same picture.
- Right panel for equations x ≈ 900–1880.
- The triangle is flat (true to scale). Never redraw it with nicer legs. S is NOT the middle of the long side, and S is close to P: keep the green pieces (78 px in quarter view) thick (10 px) and give them callout labels off the line. PT lies on the square's top side, outside the triangle; QR lies on the right side, below the triangle.
- Labels (≥ 48 px): "20" below the square; "9" below-left of the long side, inside the circle, with a white halo; "10" labels outside the square. Right-angle mark at C (small, it must fit in 138 px).
- No letters are spoken except a and b. Do not label P, Q, S, T, R, C on screen: use the colours, dots and pulses.

Colours: green #0cc281 = pieces at the left corner, purple #7b61ff = pieces at the lower corner, triangle fill light amber, 9 in dark ink. Traps #ef4343, correct #21c45d.

## Global rules: never show X before line Y
- 10 as the AREA, or "A · 10" highlighted: not before sol1-square L8 (index from 0). 10 as a length (radius, half side) is fine from sol1-tangents L1. The choice chips are fine from question L3.
- Perimeter 20: not before sol1-perimeter L2. Legs sum 11: not before sol1-perimeter L3.
- 20 as a·b: not before sol1-square L6. Always mark which 20 is meant: "perimeter = 20", "a × b = 20", "side 20".
- Never show 8.70 / 2.30 or the √41 forms anywhere. a and b labels only from sol1-square L0.
- Variant: no 60, no 8 and 15, before the line that says them (variant-sol L3, L4). Label the variant figure only 40 and 17.
- Captions own y > 860. Every spoken expression is on screen as KaTeX at that moment.

## Scenes (line numbers from 0)
**intro**, full view from frame 0, triangle shaded, 20 and 9 labelled. L0: a red "20?" stamp beside the triangle, struck through on "wrong". L1: the stamp shrinks away, the triangle pulses. No hint of rectangles or halves.
**question** L0: question card (full prompt) on the right at once; the square's outline traces, then the circle with four dots at its touching points. L1: the line slides in and stops as it touches the circle (or just draws itself), triangle fills. L2: long side glows, "9"; then "Area = ?". L3–4: choices light as read. L5: name line, nothing new.
**asked** L0: glow side 20, then long side 9, with chips. L1: both legs dashed with "?" each, then the fill pulses, goal chip "Area = ?".
**try1** `<Countdown seconds={5}>`, figure and choices visible.

**sol1-tangents** L0 (full view): dots at the middle of all four sides. L1: chip "20 ÷ 2 = 10", zoom to quarter view, braces "10" from T to C (above the top side) and from C to R (right of the right side). L2: pulse at P; the two lines from P to the circle (PT and PS) draw in green, dots at T and S. L3: equal tick marks on PT and PS on "are equal"; then O dot and radii OT, OS draw on "Draw lines from the center". L4: right triangles OTP and OSP fill pale green, right-angle marks at T and S, radius labels "10" on OT and OS, the shared side OP highlighted dashed. L5: the same for Q: QS and QR purple with double ticks, radii OS and OR, shared side OQ; triangle fills fade after.
**sol1-perimeter** the "aha", one strong motion beat. L0: pulse at S, the long side splits there into green PS and purple SQ. L1: green PS rotates about P onto PT; purple SQ rotates about Q onto QR. Both swing the short way, on the circle's side of the line (green about 165° clockwise on screen from S via straight down to T, purple about 105° via the left to R), never through the shaded triangle; ghosts stay on the long side. L2: the top side T–C glows as one 10, the right side C–R as one 10; row "perimeter = 10 + 10 = 20". L3: row "legs together = 20 − 9 = 11".
**sol1-square** figure small on the left, with labels a (top) and b (right). L0: "a + b = 11" pinned. L1: "a² + b² = 9² = 81" pinned. L2: two grey "a = ?, b = ?" chips, waved away with "not whole numbers". L3: the big square of side a + b draws to scale (50 px/unit → 550 px; e.g. x 1000–1550, y 230–780), sides marked a and b, "11² = 121". L4: it splits: a² (435 px), b² (115 px), two a×b rectangles (435 × 115). b² is small: put its label outside with a leader. L5: a² and b² slide out or fade, row "121 − 81 = 40". L6: "2 rectangles = 40", then "1 rectangle = 20", "a × b = 20". L7: a diagonal cuts one rectangle; our triangle flies from the figure onto one half (same scale). L8: "20 ÷ 2 = 10", Answer badge "A · 10", chime at the end of the line.
Row stack must include "(a+b)² = a² + b² + 2ab" next to L4 as a small caption of the picture.

**sol2** quarter view again, no a or b on screen. L0: title chip "No Pythagoras". L1: OT and OR draw, the 10 × 10 square glows, "10 × 10 = 100". L2: triangle amber "?"; the remaining five-sided piece tints grey, "rest = ?". L3: lines OP, OS, OQ draw: slices OTP and OSP green, OSQ and ORQ purple, each pair with matching ticks. L4: outline O–P–Q (one green + one purple), base PQ thick, "9". L5: height OS drawn thick, "10", right-angle mark at S. L6: "9 × 10 ÷ 2 = 45". L7: slices OTP and ORQ glow, "45 + 45 = 90". L8: "100 − 90 = 10" ✓, only the triangle stays filled. L9: compare card: "Know the legs' sum → rectangles" / "Know the radius → slices".
The slice OTP is thin (78 px at the top): colour it strongly and don't put text inside.

**traps** the a+b square picture stays as the reference on the left, trap cards on the right, one at a time:
- L0, C 20: one rectangle outlined red, "a × b = 20", half of it green "÷ 2 = 10".
- L1, E 40: both rectangles outlined, "2ab = 40", "40 ÷ 4 = 10".
- L2, B 15: "4 × 15 = 60". L3: "121 − 60 = 61 ≠ 81" with ✗.
- L4, D 30: "4 × 30 = 120", "121 − 120 = 1 ≠ 81" with ✗.
In L2–L4 keep the picture schematic (don't resize the regions to fake values): sums only.

**variant** a new figure: square 40, long side 17, legs 15 (top) and 8 (right). To scale with radius 20: O at origin, corner (20, 20), P = (5, 20), Q = (20, 12), S = P + (5/17)(15, −8) = (9.412, 17.647). Use 14 px/unit for the full view. Labels 40 and 17 only. L1: "Area = ?".
**try2** countdown 5, figure and question visible.
**variant-sol** L0: "40 ÷ 2 = 20", braces 20 and 20, "perimeter = 40". L1: "40 − 17 = 23". L2: "23² = 529", "17² = 289". L3: "529 − 289 = 240", "240 ÷ 4 = 60", answer badge 60, chime at the end of the line. L4: legs 15 (top) and 8 (right) appear on the figure, "8 + 15 = 23", "8 × 15 ÷ 2 = 60" ✓.
**recap** L0: quarter view replay of the unfold, green and purple landing on the two sides. L1: mini a+b square, "(a+b)² − c² = 4 × area" with c marked on the long side (true: 121 − 81 = 40 = 4 × 10). L2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", lines "Corner" and "area?" ("area?" in red #ef4343). Figure: full view at about 26 px/unit (520 px square), circle outline, triangle filled amber with a thick dark outline, "20" below and a big "9" (≥ 64 px) under the long side inside the circle, a red "?" with an arrow to the triangle from outside its corner. No 10, no choices.

meta.json: replace the "CHAPTERS" line with the lines tts.py prints. App-first: `"mp4": "pending"`, no mp4 render.
