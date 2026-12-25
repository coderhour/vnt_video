# Builder brief: 2026-12-25-snowman-party-hat

Question `amc_practice_amc10_geometry_template:c5-126` (AMC 10, level 4)
Prompt: Circles with radii \(1\) and \(3\) touch each other from outside. Their two outer common tangent lines and their common tangent line at the touching point are drawn, as shown. These three lines form a triangle. What is its area?
Choices: A 9√3/4, **B 3√3 (correct)**, C 6√3, D 16√3, E 27√3. Variant: radii 3 and 12 → **48**.
Core trick: the outer tangent lines meet at a point that splits the center line 1 : 3, so the triangle is equilateral with the small circle inside it.

`verify.py` asserts every number and coordinate below. 58 lines; `L0` = first line of a scene. Hook pattern: **real-world setup** (assigned): the two circles are a snowman, the triangle is its party hat. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
App-first: keep `"mp4": "pending"`, do not render video.mp4. Replace the line `CHAPTERS` in meta.json with the chapter lines from tts.py.

Title + thumb pairs considered:
1. **"How Big Is the Snowman's Party Hat? | AMC 10 Tangent Circles" + "Just 1 and 3?"** (chosen)
2. "3 Tangent Lines, 2 Circles, 1 Triangle | AMC 10 Geometry" + "Find the hat!"
3. "Think It's 6√3? Tangent Line Triangle | AMC 10 Geometry" + "Half is missing!"
4. "A Triangle Around the Small Circle | AMC 10 Tangent Lines" + "How big?"
5. "Radii 1 and 3 Make a Triangle | AMC 10 Geometry" + "Where's the tip?"
#1 beats #2: a picture nobody else has, readable alone in 35 characters, and the thumb says how little is given.

## Figure (maths units, y up, tip P at the origin; same px per unit on both axes; compute from formulas)
The snowman lies on its side, as in the bank figure: tip left, head, body right.
- Tip P (0, 0). Head center O1 (2, 0), r 1. Body center O2 (6, 0), r 3. The circles touch at N (3, 0): no gap, no overlap.
- Outer lines y = ±x/√3, drawn from x = −0.25 to x = 5.6. Neck line x = 3, drawn from y = −2.5 to 2.5.
- Hat = P, Q (3, √3), Q' (3, −√3). The head touches all three hat sides.
- Touching points on the top line: T1 (1.5, √3/2) and T2 (4.5, 3√3/2). Bottom ones: mirror images.
- Flipped small center: F (1, √3), the mirror image of O1 over the top line. T1 is the midpoint of O1–F.
- Solution 2: the slid line goes from O1 to Z (5, √3) on radius O2–T2, with O2–Z = 2, Z–T2 = 1, right angle at Z.
- **Full view**: 92 px/unit, P at screen (60, 510): O1 (244, 510), N (336, 510), O2 (612, 510), T1 (198, 430), T2 (474, 271), Q (336, 351), Z (520, 351); body spans x 336–888, y 234–786. Panel x 960–1880.
- **Zoom view**: 180 px/unit, P at (130, 510): O1 (490, 510), N (670, 510), T1 (400, 354), Q (670, 198), Q' (670, 822), F (310, 198). Clip the figure to x 40–920, y 190–835; the body runs out on the right.
- **Variant**: tip (0, 0), O1 (5, 0) r 3, O2 (20, 0) r 12, neck x = 8, hat corners (8, ±6), T1 (3.2, 2.4), T2 (12.8, 9.6). Full: 25 px/unit, P (60, 510) (body x 260–860, y 210–810; stop the outer lines at x = 15.5). Zoom: 48 px/unit, P (120, 510): O1 (360, 510), T1 (274, 395), neck x 504, corners (504, 222) and (504, 798); clip at x 920.

Colours: head and small radius purple #7b61ff, body and big radius dark ink, hat fill pale green with a #0cc281 outline, center line grey dashed, traps #ef4343, correct #21c45d. Labels ≥ 48 px with white halos. `\dfrac` in KaTeX. No letters are spoken except x: don't label P, O, T, Q, F, Z on screen; use dots, pulses and colours. Snowman face (two eyes, small carrot nose) ONLY in the intro and on trap E, so it never clutters the maths.

## Global rules: never show X before line Y
- No radii to the outer lines, no center line and no mark at the tip before sol1-tip. The bank figure shows radii 1 and 3 drawn straight up from the centers: use those in question, asked and try1, then fade them at sol1-tip L2, when the perpendicular ones draw. Never put a right-angle mark on the straight-up ones.
- Tip distance "2": not before sol1-tip L6. "30°": not before sol1-angle L2; "60°" at the tip: not before sol1-angle L3; at the neck corners: not before sol1-area L1.
- Height "3": not before sol1-area L2. "2√3": not before sol1-area L5. 3√3 outside the choice chips and the lit B: not before sol1-area L6.
- Don't say or label "equilateral" or "equal sides" before sol1-area L1. No "to scale, so measure it" hints.
- Variant: 5, 4, 8, 6, 12 and 48 only as spoken. The triangle there is NOT equilateral (sides 10, 10, 12): no 60° anywhere.
- No decimal value of an area on screen. Captions own y > 860.

## Scenes
**intro**: the full-view figure turned 90° counter-clockwise from upright is the later pose; start UPRIGHT (tip on top, head, body below), 66 px/unit, tip at screen (960, 205), body bottom at y 799. L0: face on the head, hat filled green, outer lines and neck line drawn from frame 0. L1: hat outline pulses, "Area = ?" chip beside it. No numbers.
**question** L0: the whole snowman tips over to the left (one 90° counter-clockwise turn, ~0.8 s) into full view, the face fades, and the full prompt card is up on the right from the first frame of this scene. Radii 1 and 3 draw as spoken. L1: the two outer lines glow. L2: the neck line glows. L3: hat fills. L4–6: choice chips light as read. L7: name line, nothing new.
**asked** L0: a dot pulses at each of the head's three touching points (outer lines and neck), one line at a time. L1: 1 and 3 glow, then the hat outline traces, goal chip "Area = ?".
**try1**: `<Countdown seconds={5}>`, figure and choices visible.

**sol1-tip** full view. L0: tip pulses; a "?" bracket along the center line from tip to small center. L1: dashed center line draws through both centers and the tip; the bottom half folds up onto the top half and back once (or a mirror shimmer). L2: straight-up radii fade; radii to T1 and T2 draw with right-angle marks, labels 1 and 3. L3: the two right triangles fill (purple P–T1–O1, light ink P–T2–O2), the shared angle arc at the tip pulses; a copy of the small one grows ×3 about the tip onto the big one. L4: panel "3 = 3 × 1", then two bars from the tip: "small distance" (one block), "big distance" (three blocks). L5: the piece between the centers is marked "1 + 3 = 4", on the figure and as the last two blocks of the bar. L6: "1 block + 4 = 3 blocks", "4 = 2 blocks", "1 block = 2"; the "?" becomes 2.
**sol1-angle** go to zoom view. L0: small triangle strong: 2 on the center line, 1 on the radius, right-angle mark at T1. L1: it flips over the top line (hinge = the line from the tip to T1); the original stays; new side F–O1 is straight because the two right angles at T1 make a line; label "1 + 1 = 2", then 2 on the other two sides. Dim the head to 30%. L2: "60°" at all three corners, then the corner at the tip splits into 30° + 30°. L3: the flipped copy fades; the small triangle mirrors down over the center line; "30° + 30° = 60°" at the tip.
**sol1-area** zoom view, rows stack in the panel. L0: right-angle mark at N (neck line ⟂ center line); the two hat halves glow as mirror copies; "180° − 60° = 120°". L1: "120° ÷ 2 = 60°", 60° at both neck corners, equal ticks on the three sides. L2: height along the center line: 2, then 1, "2 + 1 = 3". L3: halves of the neck side labelled x and x, top side labelled 2x. L4: "x² + 3² = (2x)²", "x² + 9 = 4x²", then "9 = 3x²". L5: "x² = 3", "x = √3", "2x = 2√3". L6: "½ × 2√3 × 3 = 3√3", Answer badge "B · 3√3", chime at the END of the line.

**sol2** full view, solution 1 marks cleared, hat outline kept. L0: title chip "Slide a line"; the tip gets no number. L1: a copy of the top line slides 1 unit straight towards the small center (perpendicular to itself, stays parallel) and stops when it goes through it; the head's radius to T1 shows the "1". L2: big radius to T2 split at Z into 1 (outer) and 2 (inner), "3 − 1 = 2". L3: triangle O1–Z–O2 fills; right-angle mark at Z, 2 on the inner radius, "1 + 3 = 4" under the center line. L4: "2 is half of 4", 30° at O1 inside that triangle; then the 30° arc slides left along the center line to the tip, "parallel lines, same angle". L5: zoom view; "2 × 30° = 60°" at the tip and equal ticks on the hat; lines from O1 to the three corners; three triangles in three light tints. L6: the head's three radii (to T1, its mirror image, and N) draw as heights with right-angle marks, "1" on each; panel "3 × (½ × side × 1) = ½ × side × 3". L7: "height 3 → side 2√3", "½ × 2√3 × 3 = 3√3 ✓". L8: compare card "Find the tip → you get lengths" / "Slide a line → you get the angle".

**traps** full view left, one red card at a time on the right.
- L0, A: "side = 3?" with the equilateral sum "(√3/4) × 3² = 9√3/4"; on the figure the 3 sits on the height, tip to neck.
- L1, C: "2√3 × 3 = 6√3", "× ½ missing"; a faint rectangle 3 wide and 2√3 tall around the hat, hat = half of it.
- L2, D: diameters 2 and 6 marked along the center line; "2 + 6 = 8", "(√3/4) × 8² = 16√3".
- L3, E: the hat grows about the tip to 3 times its size, until its base touches the far side of the body (x = 9); the face returns. "height 9, side 6√3", "½ × 6√3 × 9 = 27√3". The big hat is (0,0), (9, ±3√3): it needs 60 px/unit with P at (120, 510) → x 120–660, y 198–822, so ease the figure to that scale first.

**variant** variant full view. L0: radii 3 and 12 (drawn straight up, no right-angle marks). L1: hat fills, "Area = ?".
**try2**: `<Countdown seconds={5}>`, figure and question visible.
**variant-sol** L0: perpendicular radii with right-angle marks; "12 = 4 × 3"; bars of 1 block and 4 blocks. L1: "3 + 12 = 15 = 3 blocks", "1 block = 5". L2: variant zoom view; small triangle 5, 3, then "5² − 3² = 16 = 4²", 4 on the top line. L3: the upper half of the hat outlines strongly beside the small triangle. L4: shared tip angle pulses, right-angle marks at T1 and at the neck. L5: "5 + 3 = 8", "8 = 2 × 4". L6: "2 × 3 = 6", then "6 + 6 = 12" on the neck side. In the panel draw the small triangle (3, 4, 5) and the half hat (6, 8, 10) side by side in the same pose, so the matching legs are plain: 4 ↔ 8 next to the tip, 3 ↔ 6 across from it. L7: "½ × 12 × 8 = 48", Answer badge "48", chime at the end.
**recap** main full view. L0: radius to T1 draws with its right-angle mark. L1: the small triangle grows ×3 about the tip once more. L2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", lines "Just 1" and "and 3?" ("3?" in red #ef4343). Figure: the snowman upright with its face, about 62 px/unit (9 units tall ≈ 558 px, body 372 px wide), hat solid green with a thick dark outline, outer lines and neck line drawn, straight radii labelled "1" and "3" (≥ 56 px, white halo; put the "1" clear of the face, or drop the face), a big red "?" beside the hat with a short leader to it. No angles, no height, no answer.
