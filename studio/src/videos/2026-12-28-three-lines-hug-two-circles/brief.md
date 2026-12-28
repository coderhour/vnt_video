# Builder brief: 2026-12-28-three-lines-hug-two-circles

Question `amc_practice_amc10_geometry_template:c1-532` (AMC 10, level 4). The bank has no figure for it. Badge "AMC 10-style · Level 4".
Prompt (verbatim): Circles with radii \(1\) and \(3\) are externally tangent. Their two common tangent lines that do not pass between them, together with the common tangent line through the point where they touch, form a triangle. What is its area?
Choices: A √3, B 2√3, **C 3√3 (correct, index 2)**, D 4√3, E 6√3. Variant: radii 4 and 36 → **108**.

Parent: `2026-12-25-snowman-party-hat` (c5-126): same circles, same triangle, same area. Copy its scenes, then change what differs:
- **Choices and letter**: 3√3 is **C** here (B there). A, B and D are new values, and 6√3 is E (C there). No 9√3/4, 16√3 or 27√3 anywhere.
- **Prompt card**: new wording above. question L0–L2 and L4–L6 are new lines; L3 and L7 are the parent's.
- **Traps**: all four cards are new (A one of three equal triangles, B the side, D center distance as side, E no ½). No diameters card, no giant-hat card, so the face appears only in the intro.
- **Variant**: radii 4 and 36, not 3 and 12. The small triangle's legs swap roles: 3 lies ALONG the outer line, 4 is the radius. New scales.
- sol1-tip L3, sol1-area L6, sol2 L4 and L5, and the sign-off are reworded; the maths of both solutions is unchanged.

Core trick: the outer tangent lines meet at a point that splits the center line 1 : 3, so the triangle is equilateral with the small circle inside it.

`verify.py` asserts every number and coordinate below. 58 lines; `L0` = first line of a scene. Hook pattern: **real-world setup**: the two circles are a snowman, the triangle is its party hat. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
App-first: keep `"mp4": "pending"`, do not render video.mp4. Replace the line `CHAPTERS` in meta.json with the chapter lines from tts.py.

Title + thumb pairs considered:
1. **"Three Lines Hug Two Circles: What Area? | AMC 10 Geometry" + "Hat size?"** (chosen)
2. "Circles 1 and 3, One Triangle: How Big? | AMC 10 Geometry" + "Find the tip!"
3. "Can You Size Up This Triangle? | AMC 10 Tangent Circles" + "Only 2 radii?"
4. "Radii 1 and 3 Build a Triangle | AMC 10 Tangent Lines" + "Where's the tip?"
5. "Two Circles, Three Tangent Lines | AMC 10 Geometry" + "Measure the hat!"
#1 beats #2: it says what the picture is and what is asked, and the thumb adds the snowman, which the title leaves out.

## Figure (maths units, y up, tip P at the origin; same px per unit on both axes; compute from formulas)
The snowman lies on its side, tip left, head, body right.
- Tip P (0, 0). Head center O1 (2, 0), r 1. Body center O2 (6, 0), r 3. The circles touch at N (3, 0): no gap, no overlap.
- Outer lines y = ±x/√3, drawn from x = −0.25 to x = 5.6. Neck line x = 3, drawn from y = −2.5 to 2.5.
- Hat = P, Q (3, √3), Q' (3, −√3). The head touches all three hat sides.
- Touching points on the top line: T1 (1.5, √3/2) and T2 (4.5, 3√3/2). Bottom ones: mirror images.
- Flipped small center: F (1, √3), the mirror image of O1 over the top line. T1 is the midpoint of O1–F.
- Solution 2: the slid line goes from O1 to Z (5, √3) on radius O2–T2, with O2–Z = 2, Z–T2 = 1, right angle at Z.
- **Full view**: 92 px/unit, P at screen (60, 510): O1 (244, 510), N (336, 510), O2 (612, 510), T1 (198, 430), T2 (474, 271), Q (336, 351), Z (520, 351); body spans x 336–888, y 234–786. Panel x 960–1880.
- **Zoom view**: 180 px/unit, P at (130, 510): O1 (490, 510), N (670, 510), T1 (400, 354), Q (670, 198), Q' (670, 822), F (310, 198). Clip the figure to x 40–920, y 190–835; the body runs out on the right.
- **Variant**: tip (0, 0), O1 (5, 0) r 4, O2 (45, 0) r 36, neck x = 9, hat corners (9, ±12), T1 (1.8, 2.4), T2 (16.2, 21.6), outer lines y = ±4x/3.
  Full: 8 px/unit, P (60, 510): O1 (100, 510) r 32 px, neck x 132, O2 (420, 510) r 288 px (body x 132–708, y 222–798), T1 (74, 491), T2 (190, 337), corners (132, 414) and (132, 606); stop the outer lines at x = 18 (y = ±24). The small circle is tiny here: put its "4" outside it, at the lower left, with a short leader.
  Zoom: 26 px/unit, P (120, 510): O1 (250, 510) r 104 px, T1 (167, 448), neck x 354, corners (354, 198) and (354, 822); clip to x 40–920, y 190–835, the body runs out on the right.

Colours: head and small radius purple #7b61ff, body and big radius dark ink, hat fill pale green with a #0cc281 outline, center line grey dashed, traps #ef4343, correct #21c45d. Labels ≥ 48 px with white halos. `\dfrac` in KaTeX. No letters are spoken except x: don't label P, O, T, Q, F, Z on screen; use dots, pulses and colours. Snowman face (two eyes, small carrot nose) ONLY in the intro, so it never clutters the maths.

## Global rules: never show X before line Y
- No radii to the outer lines, no center line and no mark at the tip before sol1-tip. In question, asked and try1 draw radii 1 and 3 straight up from the centers, and fade them at sol1-tip L2, when the perpendicular ones draw. Never put a right-angle mark on the straight-up ones.
- Tip distance "2": not before sol1-tip L6. "30°": not before sol1-angle L2; "60°" at the tip: not before sol1-angle L3; at the neck corners: not before sol1-area L1.
- Height "3": not before sol1-area L2. "2√3": not before sol1-area L5. 3√3 outside the choice chips and the lit C: not before sol1-area L6.
- Don't say or label "equilateral" or "equal sides" before sol1-area L1. No "to scale, so measure it" hints.
- Variant: 9 ×, 40, 5, 3, 9, 12, 24 and 108 only as spoken. The triangle there is NOT equilateral (sides 15, 15, 24): no 60° on its figure (L3 may show "60°" struck out in the panel).
- No decimal value of an area on screen. Captions own y > 860.

## Scenes
**intro**: the full-view figure turned 90° counter-clockwise from upright is the later pose; start UPRIGHT (tip on top, head, body below), 66 px/unit, tip at screen (960, 205), body bottom at y 799. L0: face on the head, hat filled green, outer lines and neck line drawn from frame 0. L1: hat outline pulses, "Area = ?" chip beside it. No numbers.
**question** L0: the whole snowman tips over to the left (one 90° counter-clockwise turn, ~0.8 s) into full view, the face fades, and the full prompt card is up on the right from the first frame of this scene. Radii 1 and 3 draw as spoken, then the touching point pulses on "touch from outside". L1: the two outer lines glow. L2: the neck line glows. L3: hat fills. L4–6: choice chips light as read. L7: name line, nothing new.
**asked** L0: a dot pulses at each of the head's three touching points (outer lines and neck), one line at a time. L1: 1 and 3 glow, then the hat outline traces, goal chip "Area = ?".
**try1**: `<Countdown seconds={5}>`, figure and choices visible.

**sol1-tip** full view. L0: tip pulses; a "?" bracket along the center line from tip to small center. L1: dashed center line draws through both centers and the tip; the bottom half folds up onto the top half and back once (or a mirror shimmer). L2: straight-up radii fade; radii to T1 and T2 draw with right-angle marks, labels 1 and 3. L3: the two right triangles fill (purple P–T1–O1, light ink P–T2–O2), the shared angle arc at the tip pulses; a copy of the small one grows ×3 about the tip onto the big one. L4: panel "3 = 3 × 1", then two bars from the tip: "small distance" (one block), "big distance" (three blocks). L5: the piece between the centers is marked "1 + 3 = 4", on the figure and as the last two blocks of the bar. L6: "1 block + 4 = 3 blocks", "4 = 2 blocks", "1 block = 2"; the "?" becomes 2.
**sol1-angle** go to zoom view. L0: small triangle strong: 2 on the center line, 1 on the radius, right-angle mark at T1. L1: it flips over the top line (hinge = the line from the tip to T1); the original stays; new side F–O1 is straight because the two right angles at T1 make a line; label "1 + 1 = 2", then 2 on the other two sides. Dim the head to 30%. L2: "60°" at all three corners, then the corner at the tip splits into 30° + 30°. L3: the flipped copy fades; the small triangle mirrors down over the center line; "30° + 30° = 60°" at the tip.
**sol1-area** zoom view, rows stack in the panel. L0: right-angle mark at N (neck line ⟂ center line); the two hat halves glow as mirror copies; "180° − 60° = 120°". L1: "120° ÷ 2 = 60°", 60° at both neck corners, equal ticks on the three sides. L2: height along the center line: 2, then 1, "2 + 1 = 3". L3: halves of the neck side labelled x and x, top side labelled 2x. L4: "x² + 3² = (2x)²", "x² + 9 = 4x²", then "9 = 3x²". L5: "x² = 3", "x = √3", "2x = 2√3". L6: "½ × 2√3 × 3 = 3√3", Answer badge "C · 3√3", chime at the END of the line.

**sol2** full view, solution 1 marks cleared, hat outline kept. L0: title chip "Slide a line"; the tip gets no number. L1: a copy of the top line slides 1 unit straight towards the small center (perpendicular to itself, stays parallel) and stops when it goes through it; the head's radius to T1 shows the "1". L2: big radius to T2 split at Z into 1 (outer) and 2 (inner), "3 − 1 = 2". L3: triangle O1–Z–O2 fills; right-angle mark at Z, 2 on the inner radius, "1 + 3 = 4" under the center line. L4: "2 is half of 4", 30° at O1 inside that triangle; then the 30° arc slides left along the center line to the tip, "parallel lines, same angle". L5: zoom view; "2 × 30° = 60°" at the tip and equal ticks on the hat; lines from O1 to the three corners; three triangles in three light tints. L6: the head's three radii (to T1, its mirror image, and N) draw as heights with right-angle marks, "1" on each; panel "3 × (½ × side × 1) = ½ × side × 3". L7: "height 3 → side 2√3", "½ × 2√3 × 3 = 3√3 ✓". L8: compare card "Find the tip → you get lengths" / "Slide a line → you get the angle".

**traps** zoom view left, one red card at a time on the right; clear each mark before the next line.
- L0, A: the three triangles around the small center come back in their light tints, one stays lit; "½ × 2√3 × 1 = √3", "only 1 of 3".
- L1, B: the neck side of the hat glows with "2√3"; "side = 2√3", "asked: area".
- L2, D: ease to full view; the center line between the two centers glows with "4"; "side = 4?", "(√3/4) × 4² = 4√3". The hat keeps its true size.
- L3, E: back to zoom view; "2√3 × 3 = 6√3", "× ½ missing"; a faint rectangle 3 wide and 2√3 tall around the hat, hat = half of it.

**variant** variant full view. L0: radii 4 and 36 (drawn straight up, no right-angle marks). L1: hat fills, "Area = ?".
**try2**: `<Countdown seconds={5}>`, figure and question visible.
**variant-sol** L0: perpendicular radii with right-angle marks; "36 = 9 × 4"; bars of 1 block and 9 blocks. L1: "4 + 36 = 40 = 8 blocks", "1 block = 5". L2: variant zoom view; small triangle 5, 4, then "5² − 4² = 9 = 3²", 3 on the top line (tip to T1). L3: the upper half of the hat outlines strongly beside the small triangle. L4: shared tip angle pulses, right-angle marks at T1 and at the neck. L5: "5 + 4 = 9", "9 = 3 × 3". L6: "3 × 4 = 12", then "12 + 12 = 24" on the neck side. In the panel draw the small triangle (3, 4, 5) and the half hat (9, 12, 15) side by side in the same pose, so the matching legs are plain: 3 ↔ 9 next to the tip, 4 ↔ 12 across from it. L7: "½ × 24 × 9 = 108", Answer badge "108", chime at the end.
**recap** main full view. L0: radius to T1 draws with its right-angle mark. L1: the small triangle grows ×3 about the tip once more. L2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "Hat size?" ("size?" in red #ef4343). Figure: the snowman upright with its face, about 62 px/unit (9 units tall ≈ 558 px, body 372 px wide), hat solid green with a thick dark outline, outer lines and neck line drawn, straight radii labelled "1" and "3" (≥ 56 px, white halo; put the "1" clear of the face, or drop the face), a big red "?" beside the hat with a short leader to it. No angles, no height, no answer.

## Built (as shipped)
Copy of the parent's scenes. Changes: prompt card at 46-48 px with choice chips visible from question frame 8 (also in asked); traps zoom view, then full view for D, back to zoom for E; variant bars 1 + 9 blocks; panel triangles 3-4-5 beside 9-12-15; variant "4" label sits lower left with a short leader; all text >= 48 px except the chip letters.
