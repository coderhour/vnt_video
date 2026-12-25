# Builder brief: 2026-12-25-endless-circles-three-corners

Question: `amc_practice_amc10_geometry_template:c5-135` (AMC 10, level 4)
Prompt: An equilateral triangle has side length \(6\). Its inscribed circle is drawn. Then in each corner an endless chain of circles is drawn: each circle touches the two sides at that corner and the circle before it, the first one touching the inscribed circle. What is the total area of all the circles, including the inscribed circle?
Choices: A 9π/8, B 3π, C 27π/8, D 4π, **E 33π/8 (correct)**.
Core trick: in a 60° corner a circle runs from 1 to 3 radii from the tip, so each next radius is 1/3 (area 1/9) and the endless chain is a geometric series.
Variant: same picture, total circumference → **5√3 π**.

`verify.py` asserts every number and maths coordinate below. `L0` = first line of a scene. Hook pattern: **which is bigger / guess first** (assigned). It pays off twice: by area the big circle wins 24 : 9 (sol1-sum L6), by circumference the little ones win 3 : 2 (variant-sol L5).
App-first: no mp4, keep `"mp4": "pending"`. Replace the `CHAPTERS` line in meta.json with the chapter lines from tts.py.

Related, not a duplicate: `2026-12-15-spheres-stacked-in-cone` (one stack of spheres in a 3-4-5 cone, volumes, ratio 1/4). Here: flat, three corners, a 30° corner fact, and a strip solution with no series. Don't copy its scenes or its look.

## Figure (maths units, y up, same scale on both axes; compute from formulas)
- B (0, 0), C (6, 0), A (3, 3√3). Big circle: center I (3, √3), radius √3. It touches the base at (3, 0) and side AB at (1.5, 1.5√3).
- Little circles, k = 1, 2, 3…: radius r_k = √3/3^k. Top chain center (3, 3√3 − 2r_k). Left chain (3/3^k, r_k). Right chain (6 − 3/3^k, r_k).
- Draw k = 1 to 5 (k = 5 is under 1 px), so the chain visibly runs into the tip. Never leave a gap or an overlap between neighbours; keep outlines thin on small circles (≤ 2 px for k ≥ 2, ≤ 1 px for k ≥ 3).
- **Full view**, 120 px/unit: B (80, 780), C (800, 780), A (440, 156). I (440, 572) r 208; radii 69, 23, 7.7, 2.6. Label "6" under the base at y ≈ 830. Panel x 880–1860.
- **Zoom view**, top corner, 240 px/unit, A at (440, 150): first little circle center (440, 427), r 139, touching the right side at (560, 358). Big circle starts at (440, 566), center (440, 981): clip the figure at y 850. Radius steps on the middle line: y = 289, 427, 566.
- **Strip cuts** (solution 2): horizontal lines at distance √3, √3/3, √3/9 below A; full view y = 364, 225, 179.
- Colours: big circle secondary purple #7b61ff (light fill), little circles primary green #0cc281 (light fill), triangle ink. The three chains share one green. Orange for radius marks and the 30° angle. Red only for traps.
- The letters A, B, C are NOT put on the triangle: they would clash with the answer choices.

## Never show X before line Y
- No radius length, height or area number on the figure before sol1-big. Only the side "6".
- No "1/3" or "1/9" before sol1-ratio L2 / L3.
- √3 as the radius: not before sol1-big L2. 3√3 as the height: same line. 3π as the big area: not before sol1-big L3 (except inside the choice row).
- 33π/8 or choice E highlighted: not before sol1-sum L5. The winner of the guess: not before sol1-sum L6. Intro shows only "?".
- In the variant: 5√3 π not before variant-sol L4, "little ones win" not before L5.
- Fractions with `\dfrac`, digits ≥ 48 px. Chimes at the END of the answer line.

## Scenes
**intro** Frame 0: the full figure, large and centered, chains complete. L0: on "little circles" all the green circles glow, on "one big circle" the purple one glows; a scale-like pair of chips "all the little ones ?" vs "the big one ?". L1: both chips pulse, equal size.
**question** Full prompt as a card right, figure left, from the first frame. L0: outline glows, "6". L1: big circle glows with its three touch points. L2: the chains draw outward, k = 1, 2, 3, 4, in all corners together. L3: in one corner, two touch points on the sides and one on the circle before pulse. L4: goal underlined. L5: choices A, B, C appear as read; L6: D, E. L7 calm.
**asked** L0: big circle glows, then the three chains one after another. L1: the inside of the triangle is lightly shaded as a container; chip "all inside one triangle → the total stays under the triangle's area".
**try1** `<Countdown seconds={5}>`; question, figure and choices visible.
**sol1-tip** Zoom view, only the first little circle, nothing else. L0: zoom in from the full view while the others fade. L1: center dot, dashed middle line from the tip; the 60° arc splits into two 30° arcs, one stays labelled "30°". L2: radius from the center to (560, 358), right-angle mark. L3: the triangle tip–center–touch point fills orange; its mirror image over the right side of the big triangle (the longer leg) appears dashed, and the two together make an equilateral triangle; "short side = 1 radius, long side = 2 radii". (The mirror image pokes outside the big triangle; that's fine, fade it at the line's end.) L4: tip–center gets two equal ticks, "2 radii". L5: marks 1 (y = 289, "starts") and 3 (y = 566, "ends") on the middle line, next to 2 at the center.
**sol1-ratio** L0: zoom out a little so that both the first little circle and the big circle are fully visible (the full view works); both get their 1-2-3 marks: little ones to the left of the middle line, big ones to the right. L1: the shared point pulses: "little: 3 radii" = "big: 1 radius". L2: row "3 little radii = 1 big radius", then "width × 1/3"; the same 1/3 arrow hops down the chain k = 1 → 2 → 3. L3: a 3 × 3 grid square: one cell of nine filled, "1/3 × 1/3 = 1/9 of the area".
**sol1-big** Full view, chains faded. L0: the height line from the tip to the base, three equal ticks (each one big radius). L1: right half shaded, "3" on half the base, "6" on the side, right-angle mark at the foot; row "height² = 6² − 3² = 36 − 9". L2: "height² = 27", "height = √27 = 3√3", then "3 big radii = 3√3", "big radius = √3". L3: "area = π × (√3)² = 3π".
**sol1-sum** L0: "first little circle = 1/9 × 3π = π/3". L1: beside the figure, an enlarged top chain; a card slides over the first circle, and the rest is framed; an identical small framed copy of the whole chain lands exactly on it, tag "1/9 of the chain". L2: a bar of nine equal cells = the chain: 8 cells labelled "first circle", 1 cell "the rest". L3: rows "8/9 of the chain = π/3", "1/9 of the chain = π/24", "chain = 9 × π/24 = 3π/8" (show 9π/24 on the way). L4: "3 × 3π/8 = 9π/8" with the three chains glowing, then "3π = 24π/8" with the big circle. L5: "9π/8 + 24π/8 = 33π/8", answer badge "E", chime. L6: the intro's two chips return: "little ones 9π/8", "big one 24π/8", a small crown on the big one.
**sol2** Full view, big circle and top chain only; bottom chains gone. L0 as said. L1: dashed cut at y = 364, right through the touching point. L2: thirds marked along the height, top piece tinted; a shrunk copy of the whole triangle slides onto it. L3: "top piece = 1/3 × 1/3 = 1/9", "bottom strip = 8/9". L4: cuts at 225, then 179; pull the strips apart to the right, first two enlarged to the same size to show they're the same picture (circle touching both cuts and both sides); chip "same share in every strip". L5: rows "big strip = 8/9 of the triangle", "big circle = 8/9 of the circles in this column". L6: "3π ÷ 8 × 9 = 27π/8". L7: "27π/8 − 24π/8 = 3π/8". L8: the other two chains come back, "2 × 3π/8 = 6π/8", "27π/8 + 6π/8 = 33π/8" ✓, chime. L9: two pills: "Solution 1: add the endless chain", "Solution 2: cut off a smaller copy".
**traps** One red card per choice beside a mini figure that shows only the circles counted. L0: A, "3 × 3π/8 = 9π/8", big circle hollow and dashed. L1: B "3π", all chains hollow; on "Choice C" the C card "3π + 3π/8 = 27π/8", two corners hollow. L2: D "3π + 3 × π/3 = 4π", k ≥ 2 hollow and glowing red.
**variant** Full figure; fills fade out and the OUTLINES thicken, so distance around is what counts. Card "Total of all the circumferences = ?", side 6 labelled. No answer choices.
**try2** `<Countdown seconds={5}>`, card and figure visible.
**variant-sol** L0: "2π × √3 = 2√3 π". L1: "area × 1/9" struck in grey, "length × 1/3" green. L2: a bar of three cells: 2 cells "first circle", 1 cell "the rest" (same cover-the-circle picture as sol1-sum). L3: "first circle = 2√3π/3", "÷ 2 → √3π/3 (one cell)", "× 3 → √3 π". L4: "3√3π + 2√3π = 5√3π", badge, chime. L5: the two chips again: "little ones 3√3π", "big one 2√3π", the crown moves to the little ones.
**recap** L0: figure, the 1/3 arrow hopping into one corner. L1: "length × 1/3", "area × 1/3² = 1/9". L2: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Thumb
Chip "AMC 10 Practice". Hook **"Who wins?"** ("wins?" in red). Figure: the full triangle, big, purple circle and green chains filled strongly; a white "?" in the big circle. No numbers, no choices, no answer.

Title + thumb pairs considered:
1. **"Do Endless Tiny Circles Beat 1 Big One? | AMC 10 Geometry" + "Who wins?"** (chosen)
2. "Endless Circles in a Triangle: Total Area? | AMC 10 Geometry" + "It never ends!"
3. "Circles Forever in Every Corner | AMC 10 Geometry" + "Not 4π!"
4. "Triangle Full of Circles: Think It's 4π? | AMC 10 Geometry" + "Keep going!"
5. "How Do You Add Endless Circles? | AMC 10 Geometry" + "One trick"
#1 beats #2: it's a guess anyone can make from the picture, it matches the opening line, and it doesn't read like the cone video's "Infinite Spheres in a Cone: Total Volume?".
