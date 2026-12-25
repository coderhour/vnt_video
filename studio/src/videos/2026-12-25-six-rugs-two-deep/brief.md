# Builder brief: 2026-12-25-six-rugs-two-deep

Question: `amc_practice_amc10_mock_test_template:c2-125` (AMC 10, level 4)
Prompt: Six circles of radius \(1\) have their centers at the six vertices of a regular hexagon with side length \(1\). What is the area of the region that lies inside exactly two of the circles?
Choices: A 2π − 3√3, **B 3√3 (correct)**, C 2π, D 6π − 6√3, E 2π + 3√3. The bank has no figure; ours is below.
Core trick: the region is six equal curvy tiles; each tile's two bumps swing into its two dents and it becomes a rhombus of two unit equilateral triangles (12 triangles = 3√3). Second way: lens minus two petals.
Variant (radius 2, side 2, exactly ONE circle) = **12√3**.

Hook: real-world setup (as assigned): six round rugs. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Contract: `narration.json` + `verify.py` (asserts every number, coordinate and swing here). L0 = first line of a scene. Captions come from the `captions` map: if you reword a line, change its key too.
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the lines tts.py prints.
Related, not duplicates: `2026-12-25-three-spotlights-one-stage` (whole union of three circles), `2026-11-30-four-circle-overlap` (inside all four).

Title + thumb pairs considered:
1. **"Exactly 2 of 6 Overlapping Circles: Area? | AMC 10 Geometry" + "Just the Gold!"** (chosen)
2. "Six Circles on a Hexagon: Two Deep | AMC 10 Geometry" + "Just the Gold!"
3. "Not 2π! Six Overlapping Circles | AMC 10 Geometry" + "Two Rugs Only"
4. "Six Round Rugs: Where's It Two Deep? | AMC 10 Geometry" + "How Much Gold?"
5. "Overlapping Circles: The Swap Trick | AMC 10 Geometry" + "Bumps Meet Dents"
#1 beats #2: it holds the searched words "overlapping circles" and "area", and states the whole puzzle by itself.

## Figure F (maths plane, y up, equal axes, true circles; compute from formulas)
- Middle O (0, 0). Circle centers C0…C5 at angle 60k°, distance 1: C0 (1, 0), C1 (0.5, 0.866), C2 (−0.5, 0.866), C3 (−1, 0), C4 (−0.5, −0.866), C5 (0.5, −0.866). They are also the hexagon corners.
- Outer crossings Q0…Q5 at angle 60k + 30°, distance √3: Q0 (1.5, 0.866) is where circles 0 and 1 cross; Q5 (1.5, −0.866) where circles 5 and 0 cross.
- Far points T0…T5 at angle 60k°, distance 2: T0 (2, 0).
- Names O, C, Q, T are for you only: never put them on screen (the voice never says them). Use dots, pulses and colours; the only point label is "middle".
- **Petal k** (3 deep) = from O to Ck, two arcs: one around C(k−1), one around C(k+1). Length 1. Petal k is shared by circles k−1, k, k+1.
- **Lens k** = circles k and k+1, tips O and Qk. It contains petals k and k+1.
- **Gold tile k** (exactly 2 deep) = lens k minus its two petals. Tile 0 as one path, corners O → C1 → Q0 → C0 → O:
  O→C1 arc around C2 (DENT, bends into the rhombus); C1→Q0 arc around C0 (BUMP, bends out); Q0→C0 arc around C1 (BUMP); C0→O arc around C5 (DENT). All radius 1, 60°. At O the tile ends in a needle-thin point: correct, keep it.
- **Rhombus 0** = O, C0, Q0, C1, straight sides 1. Short diagonal C0–C1 = 1, long diagonal O–Q0 = √3 (don't draw the long one).
- **Outer tile k** (1 deep) = corners Ck, Qk, Tk, Q(k−1). Tile 0: C0→Q0 arc around C1 (DENT); Q0→T0→Q5 one 120° arc around C0 (two BUMPS, cut at T0); Q5→C0 arc around C5 (DENT).
- Swings (true rotations, no scaling):
  - Tile 0 upper: bump on side C1–Q0 turns 120° CLOCKWISE about C1 onto the dent on side C1–O. Lower: bump on C0–Q0 turns 120° COUNTERCLOCKWISE about C0 onto the dent on C0–O. They pass over the rhombus; draw the moving sliver on top with an outline.
  - Variant tile 0: bump on Q0–T0 turns 60° clockwise about Q0 onto the dent on Q0–C0; bump on Q5–T0 turns 60° counterclockwise about Q5 onto the dent on Q5–C0.
- Views (left panel; KaTeX rows on the right at x 960–1880, digits ≥ 48 px, `\dfrac`, one idea per row):
  - **Full**: 180 px/unit, O at screen (420, 480). Spans x 60–780, y 144–816.
  - **Tile**: 480 px/unit, O at (110, 720): C0 (590, 720), C1 (350, 304), Q0 (830, 304). Lens spans y 240–784.
  - **Petal** (sol2 L4–L5): 480 px/unit, O at (400, 680): C0 (880, 680), C1 (640, 264), C2 (160, 264).
  - **Variant full**: same as Full at 90 px/unit (radius 2), so it looks the same; the labels say 2.
  - **Variant tile**: 150 px/unit (radius 2 = 300 px), C0 at (430, 490): O (130, 490), C1 (280, 230), C5 (280, 750), Q0 (580, 230), Q5 (580, 750), T0 (730, 490). Clip neighbours to x 20–900, y 170–830.
- Colours: 1 deep pale teal, 2 deep gold, 3 deep purple #7b61ff, circle outlines dark ink, triangle/rhombus lines #0cc281, traps #ef4343, correct #21c45d. Draw every layer region as its own flat path; never build the depth from stacked transparent circles.

## Global rules: never show X before line Y
- The gold region itself may show from the intro (it is the question). Purple petals and any "3 deep" tag: not before sol1-map L2 / L3 (in `asked`, a "3" tag only, no petal highlight). Before that petals are just the same pale teal.
- Hexagon triangles: not before sol1-map L0. Rhombus: not before sol1-swap L1. Star outline and "12": not before sol1-count L0.
- "3√3" outside the choice chips, and a lit B: not before sol1-count L4. "√3/4" not before sol1-count L3.
- π/3, lens and petal areas only in sol2 and traps, in the order spoken.
- Variant: no triangles before variant-sol L1, no "√3" or "12" before the spoken line. "12√3" not before L6.
- No decimals anywhere. Captions own y > 860.

## Scenes
**intro** Full view centred in the frame from frame 0 (O at (960, 480)), circles as six round rugs with a thin fringe on a wood-colour floor (this scene and nowhere else). L0: nothing new. L1: gold tiles light up on "exactly two", with a "?".
**question** Light background, plain circles. Prompt card + five chips on the right and the figure at left from the first frame. L0: the six centers pop, one radius labelled 1, hexagon outline draws on "hexagon". L1: one hexagon side gets label 1. L2: Mark sweep on "exactly two", gold pulses. L3–L5: chips light as read. L6: nothing new.
**asked** L0: a small side view on the right: two rug slabs overlapping, tag "2 deep" on the overlap. L1: gold pulses, goal chip "Gold area = ?"; tags "1" and "3" on an outer tile and on one petal, each crossed out in red.
**try1** `<Countdown seconds={5}>`, prompt, chips and figure visible.

**sol1-map** Full view. L0: hexagon splits into six triangles from O. L1: six spokes labelled 1 from O; then each circle outline flashes through O; dot "middle". L2: circles 0 and 2 thick, others faded; corner C1 between them pulses; petal 1 fills purple. L3: the petal's length gets label 1; circle 1 comes back thick and covers it; tag "3 deep"; then all six petals purple. L4: circles 0 and 1 thick; lens 0 outlined, its two petals purple. L5: the rest of the lens fills gold, tag "2 deep". L6: circles 0 and 3 thick, one touching dot at O; then circles return and the other five gold tiles pop round the ring with a counter 1…6; "6 pairs → 6 tiles".
**sol1-swap** ease to Tile view, circles faint. L0: tile 0 gold, four corner dots pulse in the spoken order (O, C0 and C1, Q0). L1: four straight sides draw, each labelled 1; word "rhombus". L2: the two bumps fill orange with arrows "bump", the two dents hatch with "dent". L3: one bump and one dent lifted out side by side on the right panel, turned the same way: side 1, "radius 1" on the arc, "=" between them. L4: **aha beat**: both swings (upper, then lower, or together), the dents fill, the tile is now a clean gold rhombus; "same area" chip. L5: short diagonal C0–C1 draws, label 1; a small inset of the hexagon lights that same side. L6: both triangles tint slightly differently, 1 on every side.
**sol1-count** Full view. L0: the other five tiles do the same swing quickly, then all straight: 12 triangles forming a six-pointed star (6 in the hexagon, 6 outside). Counter "6 × 2 = 12". Circles stay as faint outlines. L1: one triangle enlarged on the right, cut by its height; "1/2" on half the bottom, "1" on the slant, right-angle mark. L2: "1² − (1/2)² = 3/4", "height = √3/2". L3: "½ × 1 × √3/2 = √3/4". L4: "12 × √3/4 = 3√3", Answer badge B, chip B green, chime at the END.

**sol2** Tile view. L0: row "gold tile = lens − 2 petals" pinned at the top of the panel with small icons; lens outlined, petals purple. L1: from C0 the slice sweeps from the tip O to the tip Q0 (through C1), tint one; from C1 the slice from O to Q0 (through C0), tint two. L2: at C0 mark 60° + 60° = 120° (the corner splits along C0–C1); "120°/360° = 1/3", "π × 1² ÷ 3 = π/3". L3: rhombus flashes "counted 2×"; "rhombus = 2 × √3/4 = √3/2"; row "lens = π/3 + π/3 − √3/2 = 2π/3 − √3/2". L4: ease to Petal view: rhombus O–C0–C1–C2; slice around C0 from C1 to O (60°) and slice around C2 from O to C1 (60°) fill; only the petal is covered twice, it turns purple. L5: "60°/360° = 1/6 → π/6 each", "π/6 + π/6 = π/3", "petal = π/3 − √3/2" (slices − rhombus). L6: ease back to Tile view; "2 petals = 2π/3 − √3"; then "(2π/3 − √3/2) − (2π/3 − √3)", strike both 2π/3. L7: "√3 − √3/2 = √3/2", boxed "gold tile = √3/2". L8: "6 × √3/2 = 3√3 ✓ B".

**traps** Full view at left, one red card at a time on the right; the figure lights exactly what each choice measures.
- L0, A: six petals lit. "6 × (π/3 − √3/2) = 2π − 3√3", tag "3 deep".
- L1, C: gold and petals lit. "3√3 + (2π − 3√3) = 2π", tag "2 or more".
- L2, D: "6 lenses + 6 petals = 6π − 6√3"; one petal blinks 3 times as lens 0, lens 1, and then the pair of circles 0 and 2 light up (that petal is petal 1), "counted 3×".
- L3, E: whole union lit as one shape. "1 deep + 2 deep + 3 deep = 2π + 3√3".

**variant** Variant full view, no layer colours at first. L0: labels 2 on one radius and one hexagon side. L1: the six outer tiles light teal on "exactly ONE", "Area = ?".
**try2** `<Countdown seconds={5}>`, figure and question visible.
**variant-sol** ease to Variant tile view. L0: outer tile 0 teal; dents hatch, the long arc traces from Q5 through T0 to Q0. L1: around C0 the four triangles fill one by one: O–C0–C1, O–C0–C5 (inside the hexagon), C0–C1–Q0, C0–C5–Q5 (the star points from before, now ghosted); "4 × 60° = 240°". L2: "360° − 240° = 120°"; radius C0–T0 draws; triangles C0–Q0–T0 and C0–T0–Q5, side labels 2. L3: bumps orange, both swings, the tile is now a straight rhombus. L4: full view, all six tiles straight; "6 × 2 = 12". L5: a side-1 triangle beside a side-2 triangle cut into 4 of it; "4 × √3/4 = √3". L6: "12 × √3 = 12√3", Answer badge, chime at the end. L7: first figure (radius 1) with 12 gold triangles and the same figure with 12 teal triangles side by side, "3√3 = 3√3", label "first figure: radius 1".
**recap** Full view, main figure. L0: tags 1, 2, 3 deep, then one bump swings. L1: curvy tile = rhombus, side by side. L2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", lines "Just the" (ink) and "Gold!" (dark gold, e.g. #c98a00). Figure: Full view with thick circle outlines at about 155 px/unit (620 × 578 px), the six gold tiles solid with their curved edges, everything else very pale. No hexagon, no triangles, no star, no numbers.
