# Builder brief: 2026-12-25-fold-the-circle-quad

Question `amc_practice_amc10_geometry_template:c1-608` (AMC 10, level 4).
Prompt: In the figure, quadrilateral \(ABCD\) is inscribed in a circle with \(AB = BC = 6\), \(CD = 4\) and \(DA = 7\). What is \(BD\)?
Core trick: AB = BC on a circle, so BD bisects angle D and BD² = AB² + DA·CD (fold over BD, or similar triangles where the diagonals cross).

Choices A 2√13, B 2√15, **C 8 (correct)**, D 6√2, E √85. Variant: AB = BC = 7, CD = 4, DA = 8 → **BD = 9**.
`verify.py` asserts all lengths, angles, traps and the pixels below. App-first (`"mp4": "pending"`): scenes + Thumb, do NOT render video.mp4.
Hook pattern: **trap-first** (as assigned). Sign-off: `<SignOff start={at('recap', 3, 0.1)} text="You have got this!" />`.

Title: "Four Sides, No Right Angle: Find BD | AMC 10 Geometry" (53). Thumb hook: **"Think it's √85?"**
Pairs considered: (1) the chosen one; (2) "Think This Diagonal Is √85? Nope! | AMC 10 Geometry" + "Not square!"; (3) "6, 6, 4, 7 Around a Circle | AMC 10 Geometry" + "How long is BD?"; (4) "One Fold Finds This Diagonal | AMC 10 Geometry" + "Fold it?"; (5) "Twin Sides on a Circle | AMC 10 Geometry" + "BD = ?".
(1) beats (2) because the title says what makes the problem hard and leaves the wrong answer to the thumb, so the two don't repeat each other.

## Figure (math units, y up, to scale; compute from formulas, don't type rounded values)
A (0, 0), D (7, 0), B (1.5, √33.75 ≈ 5.8095), C (7.21875, 3.9940). Center O (3.5, 2.1947), radius 4.1312.
P (folded C) = (3, 0), F = (1.5, 0) straight below B, E (diagonal crossing) = (4.594, 2.542); BE = 4.5, DE = 3.5.
So side DA lies flat at the bottom: A bottom left, D bottom right, B top left, C right. This is the bank figure turned and mirrored; same shape. Keep this orientation in EVERY scene.

*Base view* (all main-problem scenes): 70 px/unit, x = 195 + 70X, y = 594 − 70Y.
A (195,594), B (300,187), C (700,314), D (685,594), P (405,594), F (300,594), E (517,416), O (440,440), R 289. Circle x 151–729, y 151–729.
*Variant view*: AB = BC = 7, CD = 4, DA = 8: A (0,0), D (8,0), B (2, √45), C (8.4444, 3.9752), P (4,0), F (2,0), O (4, 2.4597), R 4.6957. 62 px/unit, x = 160 + 62X, y = 592 − 62Y:
A (160,592), B (284,176), C (684,346), D (656,592), P (408,592), F (284,592), O (408,440), R 291.
Equation panel x ≈ 860–1880.

Colours: AB and BC (the equal sides) green #0cc281; CD amber; DA purple #7b61ff; BD dark ink, thick; circle grey. Same colours for these numbers in equations. Traps #ef4343, correct #21c45d.
Labels ≥ 48 px with white halos. Side labels 6, 6, 4, 7 outside their sides (7 below AD). When A–P–F–D segment labels are needed (sol1-fold on), put them in a row just below AD and move the "7" to a brace lower down (all above y ≈ 780). A, D labels sit outside the circle, left and right of their points.

## Global rules: never show X before line Y
- Corners B (86.9°) and D (93.1°) look almost square but are not. Never draw a right-angle mark at A, B, C or D, except the red struck-out ones in the intro/traps. Never print degree values, except "180°" in traps-right L2.
- Never draw or mark the center O or a radius. AC is not drawn before sol2-cross L1 (and is hidden again in the variant).
- No P before sol1-fold L2; no F or h before sol1-height L0 / sol1-solve L0.
- BD's label is "?" until sol1-solve L6. No 8 as a value of BD anywhere before it (the choice chip is fine). 28 and 64 not before sol1-solve L5.
- Rule BD² = AB² + DA·CD in letters not before recap L1 (sol2-add shows it in numbers).
- No BE = 4.5 or DE = 3.5 on screen. No decimals: write 1½ and 5½ (`1\tfrac12` reads small, so use a display-size mixed fraction ≥ 48 px).
- The fold is a rigid flip of triangle BCD about line BD (reflect: distance from BD scales 1 → −1). Never a corner-by-corner tween. Leave a dashed ghost of the original.
- Captions own y > 860. Every spoken number is on screen at that moment.

## Scenes (lines from 0)
**intro** Frame 0: full figure with the four side labels, BD drawn with "?". L0: "√85 ?" pops in red beside BD, then a red strike. L1: a dashed red square mark pulses at corner A with "?", then fades.
**question** Full prompt card (KaTeX) + five choice chips from L0. L0: the four corner dots pulse on the circle. L1: AB, BC glow (6, 6), CD (4), DA (7) as each is said. L2: BD glows with "?". L3: name line, nothing new.
**asked** L0: triangles ABD and BCD tint in two pale colours. L1: AB and BC glow, double-tick marks appear on both, B pulses.
**try1** `<Countdown seconds={5}>`, figure, prompt and choices visible.

**sol1-angles** L0: angle ADB and angle BDC wedges at D, both plain grey. L1: wedge ADB lights and a soft beam goes to side AB; then wedge BDC and side BC. L2: arcs AB and BC (the short arcs, no other corner on them) thicken in green, "equal arcs". L3: both wedges turn the same orange with one matching tick; panel: "angle on the circle = ½ × its arc", then "∠ADB = ∠BDC".
**sol1-fold** The main "aha": the strong motion beat. L0: BD becomes a dashed crease; triangle BCD (filled pale amber) flips over it, landing by the end of L1. L1: the folded DC lies on DA; the two orange wedges coincide. L2: dot P with label, segment DP = 4 (amber). L3: panel "7 − 4 = 3", segment PA = 3. L4: BP = 6 in green next to BA = 6; triangle ABP fills pale green with equal ticks. Fade BCD to a dashed ghost.
**sol1-height** L0: BF drops from B, right-angle mark at F, label F. L1: equal ticks on AF and FP, "3 ÷ 2 = 1½", labels 1½ and 1½; then on "D to F" the panel "DF = 4 + 1½ = 5½", brace under DF.
**sol1-solve** L0: label BF as h; right triangles BFA (or BFP) and BFD outlined in turn. L1: small triangle BFP lit: h² = 6² − (1½)². L2: big triangle BFD lit: BD² = h² + (5½)². L3: h² travels into the row: BD² = 6² + (5½)² − (1½)². L4: under the last two terms: (5½ + 1½)(5½ − 1½) = 7 × 4. L5: BD² = 36 + 28 = 64. L6: after the pause BD = 8, label on the figure, chip C lights green, chime at the end of the line.

**sol2-cross** L0: figure unfolds back to the original; "7 × 4" on the panel, 7 flies to DA and 4 to CD. L1: AC draws, E dot + label.
**sol2-first** L0: triangle BAE filled, BDA outlined; shared angle at B marked blue. L1: triangle ABC outlined, AB and BC ticks, angles BAC and BCA turn orange. L2: angle BCA and angle BDA both beam to side AB (arc AB lit); BDA turns orange. L3: small text "similar = same shape, different size"; fade all but the blue pair (B, B) and the orange pair (angle BAE in the small triangle, angle BDA in the big one); draw both triangles pulled out side by side on the panel, turned the same way: small B–A–E matches big B–D–A (B↔B, A↔D, E↔A). L4: BE/BA = BA/BD, then BE × BD = 6 × 6 = 36.
**sol2-second** L0: triangle DAE filled, DBC outlined, equal orange angles at D (ADE and BDC, from solution 1). L1: angle DAC (= DAE) and angle DBC both beam to side CD, both turn teal; pulled-out pair D–A–E ↔ D–B–C. L2: DE/DC = DA/DB, then DE × BD = 7 × 4 = 28.
**sol2-add** L0: the two results stacked; BE and DE slide together along BD. L1: BD × BD = 36 + 28 = 64, BD = 8, chip C. L2: pill "Similar triangles: when you spot the matching angles", then pill "Fold: when you like Pythagoras".

**traps-right** Trap cards with the small figure. L0: E √85: 6² + 7² = 36 + 49 = 85, red square mark at A, struck out. L1: A 2√13: 6² + 4² = 36 + 16 = 52, √52 = 2√13, red mark at C, struck out. L2: "∠A + ∠C = 180°", then "90° at A would mean 90° at C". L3: "√85 ≠ √52" and both cards get a cross. Below the 180° row, one small line: "their two arcs make the whole circle; each angle is half its arc".
**traps-other** L0: D 6√2: 6² + 6² = 72, √72 = 6√2, red mark at B struck out; dashed line AC lit with "this is AC's spot", BD in ink. L1: B 2√15: 36 + 6 × 4 = 60, √60 = 2√15, next to 36 + 7 × 4.
**variant** Variant view, new card: "ABCD is inscribed in a circle. AB = BC = 7, CD = 4, DA = 8. BD = ?" Labels appear as spoken.
**try2** `<Countdown seconds={5}>`, card and figure.
**variant-sol** L0: same fold, P lands 4 from D, "8 − 4 = 4". L1: F, "4 ÷ 2 = 2", "DF = 4 + 2 = 6". L2: h² = 7² − 2² = 49 − 4 = 45. L3: BD² = 45 + 36 = 81, then BD = 9 after the pause, chime. Then a small check row: "7² + 8 × 4 = 81 ✓".
**recap** L0: main figure, equal sides glow, orange angles at D, a small fold loop once. L1: rule card "BD² = AB² + DA × CD (only when AB = BC and all four corners are on a circle)", with 64 = 36 + 28 below. L2: red square mark at A struck out. L3: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Think it's √85?"** with √85 in red (96 px). Figure big on the right: circle, quadrilateral, side labels 6, 6, 4, 7, thick BD with "?". No fold, no AC, no 8.
