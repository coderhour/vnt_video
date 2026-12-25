# Builder brief: 2026-12-25-tilted-rectangle-in-square

Question `amc_practice_amc10_geometry_template:c1-868` (AMC 10, level 4)
Prompt: Rectangle EFGH has one vertex on each side of square ABCD, which has side length 9. The rectangle is not a square, and EF = 2·FG. What is the area of rectangle EFGH?
Choices A 18, B 24, C 27, **D 36** (correct), E 54. Variant: square 20, EF = 3·FG → **150**. `verify.py` asserts every number below.
Core trick: the corner triangles are similar (legs x, y and 2x, 2y); equal square sides force x = y = 3.
56 lines. Hook pattern: **trap-first** (choice A, 18). Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />` in recap.

Title: "Tilted Rectangle in a Square: Not 18! | AMC 10 Geometry". Thumb hook: **"Only one fits!"**
Pairs considered: (1) the chosen one; (2) "Think It's 18? Rectangle in a Square | AMC 10 Geometry" + "Only one fits!"; (3) "Square Side 9, Tilted Rectangle Inside | AMC 10 Geometry" + "Not 18!"; (4) "Twice as Long, Tilted in a Square | AMC 10 Geometry" + "Not 3 × 6!"; (5) "Four Corners, Four Sides: Find the Area | AMC 10 Geometry" + "Tilted how?". (1) beats (2) because the picture comes first, and shape plus trap both fit in the 40-character mobile cut.
"Only one fits" is true: up to mirror images there is one such 2:1 rectangle.

## Figure (maths coords, y up, to scale; D = origin)
A (0,9) top left, B (9,9) top right, C (9,0) bottom right, D (0,0) bottom left.
E (3,9) top, F (9,3) right, G (6,0) bottom, H (0,6) left. EF = GH = 6√2 (long), FG = HE = 3√2 (short).
Big triangles: at B (EB = BF = 6) and at D (GD = DH = 6). Small triangles: at C (FC = CG = 3) and at A (HA = AE = 3).

- **Full view**, 60 px/unit: square x 160–700, y 240–780. Screen points: A (160,240), B (700,240), C (700,780), D (160,780), E (340,240), F (700,600), G (520,780), H (160,420). Center (430, 510). Right panel for equations x ≈ 900–1880.
- Labels: E, F, G, H and A, B, C, D outside the square, ≥ 48 px; "9" outside the left side (x ≈ 90), so it stays clear of the top and right sides, which carry x / y pieces later.
- Side pieces: EB = 2x, BF = 2y, FC = x, CG = y, GD = 2x, DH = 2y, HA = x, AE = y. Put them outside the square; from sol1-legs L0 drop the A, B, C, D labels to small ones at the corners' diagonal outside. Italic lower-case x, y in KaTeX.
- The true figure has x and y equal in length. That is correct, but until sol1-legs L4 nothing on screen may claim it: no equal ticks on both legs of a triangle, no 45° mark.

Colours: rectangle fill pale amber with a dark outline, small triangles green #0cc281, big triangles purple #7b61ff, equal angles orange. Traps #ef4343, correct #21c45d.

## Global rules: never show X before line Y (lines counted from 0)
- 36 as the rectangle's area: not before sol1-area L3 (choice chips are fine from question L3). 36 as "big triangles" from sol1-area L2; always say which: "purple = 36", "rectangle = 36".
- 45°, "x = y", isosceles ticks: not before sol1-legs L4. Lengths 3 and 6: not before sol1-legs L6 / L7. "3 × 6" not in the intro: only traps L0.
- 3√2 and 6√2: only from traps L1.
- Sol 2 starts clean: remove the 3s, 6s, x and y; the 3 and 6 come back at sol2 L7, the grid at L8.
- Variant: no x, 5, 15 or 150 before variant-sol says them. Variant figure labels: 20, E, F, G, H only.
- Captions own y > 860. Every spoken expression is on screen as KaTeX at that moment.

## Scenes
**intro**, full view from frame 0, rectangle filled, "9" labelled. L0: red "18?" stamp beside the figure, struck through on "wrong". L1: stamp shrinks away, the rectangle pulses. No multiplication shown.
**question** L0: question card (full prompt) on the right at once; the square traces, then E, F, G, H pop one by one and the rectangle draws. L1: "9" glows; chip "not a square"; EF glows, then FG, chip "EF = 2 · FG". L2: rectangle fill pulses, "Area = ?". L3–4: choices light as read. L5: name line, nothing new.
**asked** L0: chips "side 9" and "EF = 2 · FG". L1: "?" at the tilt (small arc at E) and on EF and FG, then goal chip "Area = ?".
**try1** `<Countdown seconds={5}>`, figure and choices visible.

**sol1-match** L0: four corner triangles tint, two green (A, C), two purple (B, D). L1: zoom to the right side around F (or enlarge an inset); the straight side B–F–C highlights as 180°; angles BFE, EFG (right-angle mark, "90°"), GFC. L2: row "∠BFE + ∠GFC = 90°", then in triangle EBF: "∠BFE + ∠BEF = 90°". L3: ∠GFC and ∠BEF fill the same orange; right-angle marks at B and C; the green triangle lifts off, turns 90° counter-clockwise (screen) and sits beside the purple one as a half-size copy: FC lies along EB, CG along BF. L4: EF and FG thick, "EF = 2 · FG", chip "×2" between the triangles.
**sol1-legs** L0: labels x on FC, y on CG; then 2x on EB, 2y on BF, each pair pulsing with its ×2. L1: GH pulses with EF, HE with FG; the copies at D and A get labels (GD = 2x, DH = 2y, HA = x, AE = y). L2: top side glows, row "top = y + 2x"; right side glows, row "right = x + 2y". L3: row "y + 2x = x + 2y". L4: strike one x and one y on BOTH sides, the row becomes "x = y", highlight sweep. This is the aha: one strong motion beat.
 L5: small inset (panel, x ≈ 1250–1700): the same-size 2:1 rectangle inside its upright bounding box, tilt a turning from 25° to 45°, side FG = w. Box width = w(2cos a + sin a), height = w(2 sin a + cos a); corners, from the box's top left with y down: E (w sin a, 0), F (width, 2w sin a), G (2w cos a, height), H (0, w cos a). Red "box: not a square" until 45°, then a green ✓ "square!". Compute from the formula, never tween the corners.
 L6: "top = 3x = 9", "x = 3", "y = 3". L7: labels on the figure change to 3 and 6 everywhere.
**sol1-area** L0: row "9 × 9 = 81". L1: the two green triangles slide together into a 3 × 3 square (panel, same 60 px scale), "3 × 3 = 9". L2: the two purple ones slide into a 6 × 6 square, "6 × 6 = 36" in purple. Use translations and turns only; leave ghosts on the figure. L3: row "81 − 9 − 36 = 36", Answer badge "D · 36" in empty space, chime at the end of the line. Small grey note under it: "Two 36s? Only because EF is exactly twice FG."

**sol2** clean full view. L0: chip "Start from the center", a "?" dot in the middle. L1: diagonal EG draws, a dashed horizontal line halfway (y 510), its midpoint dot lands on it. L2: diagonal FH draws, a dashed vertical line halfway (x 430), its midpoint dot lands on it. L3: both dots merge at (430, 510), "same center". L4: the four half-diagonals flash as equal and a thin circle through E, F, G, H draws (radius √22.5 ≈ 4.743 units = 284.6 px); then mark the middles of the top side (430, 240) and right side (700, 510) and the equal gaps to E and F (90 px each) with single ticks. The circle pokes slightly outside the square: draw it thin and don't clip it.
 L5: inset with E at the same gap but on B's side of the middle, (6,9), and F still at (9,3), G (3,0), H (0,6): it is a square (each corner is the last one after a quarter turn). Show quarter-turn arrows, then a red "square: not allowed". Cut to this figure, no tween from ours.
 L6: back to ours: E and F both on the far side of their middles; EB and BF glow with equal ticks; the same for the other three corners. L7: ×2 chip, then "6 + 3 = 9", labels 6 and 3. L8: 3 × 3 grid draws (lines at 3 and 6); the center box fills whole, then the six half boxes one by one with a counter "1 whole + 6 halves". The two boxes at corners B and D stay empty. L9: halves pair up into three boxes: "1 + 3 = 4 boxes", "4 × 9 = 36" ✓, chime. L10: compare card: "Any tilt? → label x and y" / "Neat grid? → count boxes".

**traps** figure with 3s and 6s on the left, trap cards on the right, one at a time:
- L0, A 18: legs 3 and 6 outlined red, "3 × 6 = 18 ✗".
- L1: FG and EF glow; "FG = √(3² + 3²) = 3√2", "EF = 6√2", "3√2 × 6√2 = 36" ✓.
- L2, C 27 and E 54: "9 × 3 = 27 ✗", "9 × 6 = 54 ✗", the 9 side and the leg outlined red each time.
- L3: same cards; EF and FG glow as the sides that should be used.
- L4, B 24: the rectangle splits across the middle, from (6,6) on EF to (3,3) on GH, into two equal squares; "24 ÷ 2 = 12?".
- L5: "FG² = 3² + 3² = 18 ≠ 12" ✗.

**variant** new figure, square 20 at 27 px/unit in the same place (x 160–700, y 240–780): E (5,20), F (20,5), G (15,0), H (0,15) → screen E (295,240), F (700,645), G (565,780), H (160,375). Label 20 and E–H; chip "EF = 3 · FG", with 3 emphasised. L1: "Area = ?".
**try2** countdown 5, figure and question visible.
**variant-sol** L0: small legs x, y; big legs 3x, 3y; "top = y + 3x". L1: "right = x + 3y", "y + 3x = x + 3y", "2x = 2y", "x = y". L2: "4x = 20", "x = 5", labels 5 and 15. L3: "20 × 20 = 400", "5 × 5 = 25", "15 × 15 = 225", "400 − 25 − 225 = 150", answer badge 150, chime at the end. L4: 4 × 4 grid (step 5): 2 whole + 8 halves = 6 boxes, "6 × 25 = 150" ✓. Whole boxes: the middle two on the diagonal from A to C (x 5–10, y 10–15 and x 10–15, y 5–10).
**recap** L0: original figure, the four triangles light in turn. L1: labels x, y, 2x, 2y; "top = right"; then the triangles fade and the rectangle stays filled. L2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", lines "Only one" and "fits!" ("fits!" in red #ef4343). Figure: square about 520 px (58 px/unit) with the tilted rectangle filled amber, thick dark outlines, a big "9" (≥ 64 px) on the left side and a red "?" in the rectangle's middle. No E–H letters, no 3, 6, 18 or 36, no choices.

meta.json: replace the "CHAPTERS" line with the lines tts.py prints. App-first: `"mp4": "pending"`, no mp4 render.
