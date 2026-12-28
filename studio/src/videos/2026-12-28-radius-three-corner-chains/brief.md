# Builder brief: 2026-12-28-radius-three-corner-chains

Question `amc_practice_amc10_geometry_template:c1-671` (AMC 10, level 4). Answer **C = 99π/8** (index 2). Variant answer: **radius 4**.
Parent: `2026-12-25-endless-circles-three-corners` (side 6 given, answer 33π/8). Reuse its Composition.tsx: same figure, same pixels, same scene ids.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>` with the question visible, chime at the END of each reveal line. App only: keep `"mp4": "pending"`.

Prompt (verbatim): "A circle of radius \(3\) is inscribed in an equilateral triangle. In each corner, a circle is drawn tangent to the two sides and to the first circle; then a smaller circle tangent to the two sides and to that one, and so on forever, as shown. What is the total area of all the circles?"
Choices: A 45π/4, B 12π, **C 99π/8**, D 27π/2, E 18π.

## What differs from the parent
- Given: the big radius is 3. The side is NOT given: no "6" label anywhere. Label the radius "3" instead (line from the big center straight down to the base, as in the bank figure).
- **intro**: new hook (can endless circles have a total?). No "which is bigger" chips, no crown, here or later.
- **sol1-big**: no height, no Pythagoras, no √3. Just 9π, radius 1, π.
- **sol1-sum**: the parent's L0 is gone (the first circle's area is found in sol1-big), so every cue moves up one line. L5 is new.
- **sol2**: one extra line (L2: where the cut and the base sit), so later cues move down one line.
- **traps**: all four stories are matched to these choices; C is the answer here. **variant** / **variant-sol**: new (backwards from a total area).
- Every area is 3 times the parent's: 9π, π, 9π/8, 27π/8, 72π/8, 81π/8, 18π/8. A leftover 33, 24π/8, 3π/8 or √3 on screen is a bug.

## Figure (maths units, y up, same scale on both axes; compute from formulas)
- B (0, 0), C (6√3, 0), A (3√3, 9). Big circle: center I (3√3, 3), radius 3, touching the base at (3√3, 0).
- Little circles k = 1, 2, 3…: r_k = 3/3^k (1, 1/3, 1/9…). Top chain center (3√3, 9 − 2r_k), left (√3 r_k, r_k), right (6√3 − √3 r_k, r_k). Draw k = 1 to 5; thin outlines on small ones, no gaps or overlaps.
- **Full view**, 120/√3 = 69.28 px/unit (the parent's pixels): B (80, 780), C (800, 780), A (440, 156), I (440, 572) r 208; radii 69, 23, 7.7, 2.6. Panel x 880-1860.
- **Zoom view**, top corner, 240/√3 = 138.56 px/unit, A (440, 150): first little circle center (440, 427) r 139, touches the right side at (560, 358). Big circle starts at (440, 566), center (440, 981): clip at y 850. Radius steps on the middle line: y = 289, 427, 566.
- **Strip cuts**, 3, 1, 1/3 below A: full view y = 364, 226, 180.
- Big circle purple #7b61ff, little circles green #0cc281 (light fills), triangle ink, orange for radius marks and the 30° angle, red only for traps.
- Do NOT letter the triangle A, B, C (they clash with the choices).

## Not on screen too early
- Only the given "3" is on the figure before sol1-big. 9π not before sol1-big L0, little radius 1 and area π not before L1.
- "1/3" not before sol1-ratio L2, "1/9" not before L3.
- 99π/8 (outside the choice row) or a highlighted C: not before sol1-sum L4.
- Variant: "1/8" not before variant-sol L2, 16π not before L4, radius 4 not before L5. Its figure shows "r = ?", never "3".

## Scenes
- **intro** Frame 0: full figure, large and centered. L0: the chains draw outward into the corners; tag "total area = ?". L1: the "?" pulses.
- **question** Prompt card right, figure left from the first frame. L0: big circle and its radius "3" glow, then the triangle. L1: the three touch points. L2: chains draw outward k = 1, 2, 3, 4 in all corners together. L3: in one corner, the two side touch points and the one on the circle before pulse. L4: goal underlined. L5: choices A, B, C; L6: D, E, as read. L7 calm.
- **asked** L0: big circle glows, then the three chains one after another. L1: triangle inside lightly shaded; chip "all inside one triangle → the total stays under the triangle's area".
- **try1** Countdown; question, figure and choices visible.
- **sol1-tip** Exactly the parent's scene (zoom view; no numbers but 30° and the radius counts). L1: 60° splits into two 30° arcs. L2: radius to (560, 358), right-angle mark. L3: tip-center-touch triangle fills orange, its mirror image over the triangle's right side makes an equilateral triangle; "short side = 1 radius, long side = 2 radii". L4: "2 radii" ticks. L5: marks 1 (y 289, "starts") and 3 (y 566, "ends").
- **sol1-ratio** Exactly the parent's. L0: full view, first little circle and big circle each with 1-2-3 radius marks. L1: the shared point pulses. L2: "3 little radii = 1 big radius", "width × 1/3" hopping down the chain. L3: 3 x 3 grid, one cell filled, "1/3 × 1/3 = 1/9 of the area".
- **sol1-big** Full view. L0: big circle glows, "π × 3² = 9π". L1: first little circle glows, "radius = 3 × 1/3 = 1", "π × 1² = π", then a small check "9π × 1/9 = π ✓".
- **sol1-sum** L0: enlarged top chain; a card covers the first circle, a small framed copy of the whole chain lands on the rest, tag "1/9 of the chain". L1: nine-cell bar: 8 cells "first circle", 1 cell "the rest". L2: "8/9 of the chain = π", "1/9 of the chain = π/8", "chain = 9 × π/8 = 9π/8". L3: "3 × 9π/8 = 27π/8" (chains glow), "9π = 72π/8" (big circle). L4: "27π/8 + 72π/8 = 99π/8", badge "C", chime. L5: the intro figure returns, its "?" becomes 99π/8.
- **sol2** Big circle and top chain only. L1: dashed cut at y 364 through the touching point. L2: height marked in three equal big radii, the cut at mark 1, the base at mark 3. L3: top piece tinted; a shrunk copy of the whole triangle slides onto it. L4: "top piece = 1/3 × 1/3 = 1/9", "bottom strip = 8/9". L5: cuts at 226, then 180; first two strips enlarged to the same size: same picture; chip "same share in every strip". L6: "big strip = 8/9 of the triangle", "big circle = 8/9 of the circles in this column". L7: "9π ÷ 8 × 9 = 81π/8". L8: "81π/8 − 72π/8 = 9π/8". L9: other two chains return, "2 × 9π/8 = 18π/8", "81π/8 + 18π/8 = 99π/8 ✓", chime. L10: pills "Solution 1: add the endless chain", "Solution 2: cut off a smaller copy".
- **traps** One red card per choice, with a mini figure showing only the circles counted. L0 B: "9π + 3 × π = 12π", k >= 2 hollow and glowing. L1 A: "9π + 2 × 9π/8 = 45π/4", one corner hollow. L2 D: "π + π/3 + π/9 + … = 3π/2" (one chain, crossed "× 1/3"), "9π + 3 × 3π/2 = 27π/2". L3 E: "1/3 of 9π = 3π" crossed, "9π + 3 × 3π = 18π", k >= 2 hollow. The value of D and E must be on their cards as the letter is said.
- **variant** Figure with "r = ?" (no 3, no choices). Card L0 "Same picture, unknown size"; L1 "Total area of all the circles = 22π. Big circle's radius = ?".
- **try2** Countdown, card and figure visible.
- **variant-sol** L0: "first little circle = 1/9 of the big circle". L1: the nine-cell bar, "first circle = 8/9 of its chain". L2: "1/9 ÷ 8 × 9 = 1/8", "one chain = 1/8 of the big circle". L3: bar of 8 purple cells + 3 green cells, "11/8 of the big circle = 22π". L4: "1/8 → 22π ÷ 11 = 2π", "big circle = 8 × 2π = 16π". L5: "4² = 16, radius = 4", badge, chime.
- **recap** L0: figure, the 1/3 arrow hopping into one corner. L1: "length × 1/3", "area × 1/3² = 1/9". L2: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
B 12π: only the first circle per corner (the bank's note) · A 45π/4: chains in two corners · D 27π/2: areas shrink by 1/3 instead of 1/9, after a correct first circle π · E 18π: first circle given 1/3 of the big area, then stop.

## Thumb
Chip "AMC 10 Practice". Hook **"What's the Total?"** ("Total?" red). Figure: the full triangle, big, purple circle and green chains filled strongly, radius "3" marked. No choices, no areas, no answer.
Title: "Can You Add Up Circles That Never End? | AMC 10 Geometry". It beat "A Radius, a Triangle, and Endless Circles" because it is a question the picture itself makes you ask.

## As built
- Composition follows the scene plan above; cues come from words.json (`wf`). Choices appear at scene frame ~10 (before abs frame 240) and each pulses when read.
- Question card at 48 px (x 850, y 110, w 1020; also on `asked`, with the choices), choices in one row at y 690, size 50. Traps: one card at a time (B, A, D, E), value on the card as the letter is said; E's struck claim is "first circle = 1/3 × 9π".
- Variant-sol: the badge/radius rows sit at y 450-580 (L5), earlier rows stay. Thumb: "What's the Total?" over the filled figure with the radius 3 marked.
- After review: 30° sits outside the tip and appears when said; the C badge stays through sol1-sum L5; D's working is spread over the line; recap L1 is "1/3 × 1/3 = 1/9", then "area × 1/9"; variant-sol L4 reads "one eighth = 22π ÷ 11 = 2π".
