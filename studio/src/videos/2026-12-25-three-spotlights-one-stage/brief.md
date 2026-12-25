# Builder brief: 2026-12-25-three-spotlights-one-stage

Question: `amc_practice_amc10_mock_test_template:c2-055` (AMC 10, level 4)
Prompt: Three circles of radius \(1\) have their centers at the vertices of an equilateral triangle with side length \(1\). What is the area of the region covered by at least one of the circles?
Choices: A π + 3√3/2, B 2π, **C 3π/2 + √3 (correct)**, D 2π + √3/2, E 3π. The bank has no figure; ours is below.
Core trick: 3π − 3 lenses + middle; or one big triangle (side 2) + three half circles.
Variant (four radius-1 circles at the corners of a square, all through its center) = **4 + 2π**.

Hook: real-world setup (as assigned). Sign-off: "Keep that pencil moving!". Contract: `narration.json` + `verify.py` (asserts every number here). L0 = first line of a scene.
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the lines tts.py prints.
Related, not a duplicate: `2026-12-24-three-semicircles-triangle` asks for the INSIDE-ALL region of three semicircles (its variant is our "middle" shape with radius 6). Here the question is the whole union, and Solution 2 is different.

## Figure F (maths plane, y up, equal axes, everything to scale)
- Centers A (0, 0), B (1, 0), C (0.5, 0.866). Circles radius 1. Extent x −1 to 2, y −1 to 1.866.
- Outer crossings, no names on screen, just dots: below AB (0.5, −0.866); right of BC (1.5, 0.866); left of CA (−0.5, 0.866).
- Big triangle = those three dots; its flat side is on TOP (y = 0.866), its point is at the bottom. A, B, C are the exact midpoints of its sides. All sides 2.
- Left panel: 240 px per unit, so 720 × 688 px; x −1 → 80 px, y = 1.866 → 130 px, bottom at 818 px. Right panel for KaTeX x 880–1880, digits ≥ 48 px, `\dfrac`, one idea per row.
- Draw the union as ONE path when it means "lit" (no darker overlaps). Colour overlaps only in the scenes that talk about them.
- Colours: circle outlines ink; lit = warm yellow tint; circle A green #0cc281, B purple #7b61ff, C blue; small triangle dark ink outline; middle orange; traps #ef4343; correct #21c45d.
- Slices are pieces of the disk with centre at the named corner:
  60° slices (middle): A from 0° to 60°, B from 120° to 180°, C from 240° to 300°.
  120° slices (lens AB): A from −60° to 60°, B from 120° to 240°.
- Lens AB: tips C and (0.5, −0.866); arcs through A and B. Middle: the bulging triangle with corners A, B, C.

## Never show X before Y
- "3π/2 + √3" as the answer (or C highlighted): not before sol1-total L3. On the choice row it is one plain chip among five.
- Outer crossing dots, the three extra triangles, the big triangle: not before sol2-triangle L0 / L1 / L3. (Exception: sol1-lens draws only the crossing below AB, and the triangle under AB.)
- Lens and middle areas: not before the last line of sol1-lens / sol1-middle.
- Variant: no outer crossings, no big square, no "4" or "2π" before variant-ans L0 / L2 / L4; "4 + 2π" not before L5.
- Decimals are on screen only, never spoken.

## Scenes
- **intro** (frame 0 = figure F as three yellow light pools on a dark stage, centred, whole union visible, no labels; three small lamp icons above): L0 lights glow, overlaps slightly brighter. L1 the union outline draws, "?" in it. The dark stage is this scene and the Thumb only.
- **question**: light background. Full prompt card and figure up from L0. L0 centers A, B, C pop, one radius labelled "1". L1 triangle draws with side "1". L2 Mark sweep on "at least one", union outline pulses. L3 no new visual. L4–L6 choice chips A–E as read.
- **asked**: L0 union fills with one flat tint, goal pill "Whole lit area = ?". L1 one dot in the middle region, badge "count it 1×" (not 3×).
- **try1**: pause card, `<Countdown seconds={5}>`, prompt and figure visible.
- **sol1-plan**: L0 the circles fill one at a time, "3 × π = 3π". L1 the lenses AB, BC, CA light in turn, "− 3 lenses". L2 middle glows orange; its counter runs "+3", then "−3", then "0" as said (each lens contains the whole middle: flash each lens outline over it). L3 row "3π − 3 × lens + middle".
  Small counter tags in a two-circle-only region may show "2 − 1 = 1".
- **sol1-triangle**: triangle ABC enlarged (side about 520 px). L0 outline. L1 altitude from C, right-angle mark, "1/2" under one half, "1" on the slant. L2 "1² − (1/2)² = 3/4", "height = √3/2". L3 "½ × 1 × √3/2 = √3/4".
- **sol1-lens**: only circles A and B, zoom on the lens (C on top, crossing below). L0 dots on both crossings. L1 the four radii + AB draw; two equilateral triangles share side AB. L2 at A mark 60° + 60° = 120°; green slice fills; "120/360 = 1/3", "π/3". L3 purple slice from B fills; "π/3 + π/3 = 2π/3". L4 the two triangles darken with a "2×" tag; "− 2 × √3/4 = − √3/2". L5 boxed "lens = 2π/3 − √3/2".
  (The two slices together are exactly the lens, and their overlap is exactly the two triangles.)
- **sol1-middle**: all three circles, zoom on the middle. L0 the three 60° slices swing in one by one, "60/360 = 1/6", "π/6 each". L1 "3 × π/6 = π/2". L2 triangle tag "3×", "− 2 × √3/4 = − √3/2". L3 boxed "middle = π/2 − √3/2".
- **sol1-total**: rows only, small figure at left. L0 "3 lenses = 2π − 3√3/2". L1 "3π − (2π − 3√3/2)", then "= π + 3√3/2". L2 "+ π/2 − √3/2"; pair the terms by colour: "π + π/2 = 3π/2", "3√3/2 − √3/2 = 2√3/2 = √3". L3 "3π/2 + √3", chip C green, chime at END.
- **sol2-triangle**: fresh figure F. L0 three outer dots pulse. L1 their radii draw; three more equal triangles tint. L2 at A, then B and C: three 60° wedges, "3 × 60° = 180°", a straight line draws through. L3 the four triangles become one big outline, each half side "1", full side "2". **Aha beat.** L4 the three outer triangles light in the colour of a circle that holds them (below AB: A; right of BC: B; left of CA: C), the first one with its slice.
- **sol2-halves**: L0 B highlighted: its side is a diameter (1 + 1), the half outside the big triangle fills purple. L1 zoom on that same right-hand side: the slivers of circles A and C beyond it (A's between the bottom dot and B; C's between B and the right dot) hatch, then sink into the purple half. Do not hide them. L2 all three half circles fill + big triangle, a different tint each, no overlaps. L3 "4 × √3/4 = √3", "3 × π/2 = 3π/2", "√3 + 3π/2" with a check. L4 tip card "circles through each other's centers → join the crossing points".
- **traps** (red cards, mini figure each): L0 A "3π − 3 lenses = π + 3√3/2", middle empty, tag "0×". L1 D "3π − 3 lenses + 2 × middle = 2π + √3/2", tag "2×". L2 E "π + π + π = 3π". L3 B "2π ≈ 6.28", then beside it "3π/2 + √3 ≈ 6.44".
- **variant** figure V: circles radius 1 centered (1, 0), (0, 1), (−1, 0), (0, −1); extent ±2, 175 px per unit. The square joining the centers is drawn as a diamond, its center O (0, 0). L0 circles + diamond, radius "1". L1 O pulses, "all 4 circles pass here"; "Total area = ?". Do not label the diamond's side (it is √2, not needed).
- **try2**: pause card, `<Countdown seconds={5}>`, figure V and the question visible.
- **variant-ans**: L0 outer crossings (±1, ±1) and O get dots; join them to the centers. L1 four unit squares tint, right-angle marks at O, sides "1". L2 big square outline (corners (±1, ±1)), "2 × 2 = 4"; to show it is covered, cut each unit square by its diagonal through O: each half is a right triangle in a quarter slice of the circle at its right angle. L3 the four half circles outside the square fill. L4 "4 × π/2 = 2π". L5 "4 + 2π", chime at END.
- **recap**: L0 row "add − overlaps + middle" with three mini icons. L1 figure F's big triangle with its half circles, then figure V's square with its half circles. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook **"Not 3π!"** ("3π" in red, 96 px+). Figure: F as three yellow light pools on a dark stage panel, brighter in the middle, triangle outline with one side "1", a big "?". No big triangle, no answer, no choices.

## Title / thumb pairs considered
1. **"3 Overlapping Circles: Find the Area | AMC 10 Geometry" + "Not 3π!"** (chosen)
2. "3 Spotlights, 1 Stage: What's Lit? | AMC 10 Geometry" + "Not 3π!" (runner-up)
3. "Circles Through 3 Centers: Total Area? | AMC 10 Geometry" + "Count it once?"
4. "Hidden Triangle in 3 Circles | AMC 10 Geometry" + "See it yet?" (gives Solution 2 away)
5. "Add, Subtract, Add Back? | AMC 10 Circle Area" + "Counted 3 times!"
#1 beats #2 because it holds the words people search ("overlapping circles area"), while the thumb still names the trap.
Query test: "AMC 10 overlapping circles area", "area of three overlapping circles", "inclusion exclusion geometry": all in the title or description.
