# Builder brief: 2026-12-28-seven-circles-then-forever

Question: `amc_practice_amc10_mixed_template:c4-146` (AMC 10, level 4). Badge "AMC 10-style · Level 4".
Prompt (verbatim): An equilateral triangle has side length \(6\). Its inscribed circle is drawn. In each corner, a chain of circles goes on forever toward the corner: each circle touches the two sides at that corner and the circle before it, and the first one touches the inscribed circle. The figure shows the first two circles of each chain. What is the total area of all the circles, including the inscribed circle?
Choices: A 3π, B 27π/8, C 4π, D 37π/9, **E 33π/8 (correct, index 4)**.
Variant: equilateral triangle of height 24, same endless chains, total area → **88π**.
Parent: `2026-12-25-endless-circles-three-corners`. App-only: no mp4, keep `"mp4": "pending"`. Replace the `CHAPTERS` line in meta.json with the chapter lines from tts.py.

`narration.json` and `verify.py` are the contract. `L0` = first line of a scene. 1920x1080, stage above y ≈ 860, maths ≥ 48 px, `\dfrac`, both pauses `<Countdown seconds={5}>`, chimes at the END of the answer line.

## What differs from the parent
- Choices are in another order: A 3π, B 27π/8, C 4π. **37π/9 (D) is new, and the parent's 9π/8 is NOT a choice here.** Only E is unchanged.
- The figure shows exactly TWO circles per chain (7 circles with the big one). The rest of each chain is hidden until `asked` L0.
- New hook (no "big one against little ones" guess): the intro chips, the crown, and the "24 to 9" / "3 to 2" payoffs are all gone. `sol1-sum` ends at L5.
- `sol1-big` L1 is slightly reworded (same visual, same line numbers).
- `traps`, `variant`, `variant-sol` are new. The parent's circumference variant (5√3 π) is gone.
- `sol1-tip`, `sol1-ratio`, `sol2` are word for word the parent's: reuse those scenes.

## Figure (maths units, y up, same scale on both axes; compute from formulas, checked in verify.py)
- B (0, 0), C (6, 0), A (3, 3√3). Big circle: center I (3, √3), radius √3. It touches the base at (3, 0) and side AB at (1.5, 1.5√3).
- Little circles, k = 1, 2, 3…: radius r_k = √3/3^k. Top center (3, 3√3 − 2r_k), left (3/3^k, r_k), right (6 − 3/3^k, r_k).
- "Bank figure" = k = 1, 2 only. "Endless figure" = k = 1 to 5 (k = 5 is under 1 px). No gap or overlap between neighbours; outlines ≤ 2 px for k ≥ 2, ≤ 1 px for k ≥ 3.
- **Full view**, 120 px/unit: B (80, 780), C (800, 780), A (440, 156), I (440, 572) r 208; little radii 69, 23, 7.7, 2.6. Label "6" under the base at y ≈ 830. Panel x 880–1860.
- **Zoom view**, top corner, 240 px/unit, A at (440, 150): first little circle center (440, 427), r 139, touches the right side at (560, 358). The big circle starts at (440, 566), center (440, 981): clip at y 850. Radius steps on the middle line: y = 289, 427, 566.
- **Strip cuts** (sol2): √3, √3/3, √3/9 below A; full view y = 364, 225, 179.
- Colours: big circle purple #7b61ff (light fill), little circles green #0cc281 (light fill), triangle ink, orange for radius marks and the 30° angle, red only for traps.
- The letters A, B, C are NOT put on the triangle: they would clash with the answer choices.

## Not on screen too early
- Only the side "6" on the figure before sol1-big. No "1/3" before sol1-ratio L2, no "1/9" before L3.
- Radius √3 and height 3√3: not before sol1-big L2. 3π as the big area: not before L3 (except in the choice row).
- 33π/8 or E highlighted: not before sol1-sum L5.
- Circles k ≥ 3: not before asked L0. π/72: not before traps L4.
- Variant: radius 8 and 64π not before variant-sol L0, 8π not before L2, 88π not before L3.

## Scenes
**intro** Frame 0: the bank figure, large and centered. L0: the seven circles light up one by one, counter "7"; on "never end" three small dots "…" fade in beyond the last circle of each chain. L1: the circle fills glow, "total area = ?".
**question** Full prompt card right, bank figure left, from the first frame. L0: outline glows, "6". L1: the big circle glows with its three touch points. L2: k = 1, 2 draw outward in all corners together. L3: in one corner, two touch points on the sides and one on the circle before pulse. L4: goal underlined. L5: choices A, B, C appear as read. L6: D, E. L7: calm.
**asked** L0: the two drawn circles of each chain pulse; on "go on forever" k = 3, 4, 5 grow in (endless figure from here on), with a round zoom lens on the top tip so they can be seen. L1: the inside of the triangle is shaded lightly; chip "all inside one triangle → the total stays under the triangle's area".
**try1** Countdown; question, figure and choices visible.
**sol1-tip** Zoom view, only the first little circle. L0: zoom in while the others fade. L1: center dot, dashed middle line from the tip; the 60° arc splits into two 30° arcs, one stays labelled "30°". L2: radius from the center to (560, 358), right-angle mark. L3: triangle tip–center–touch point fills orange; its dashed mirror image over the right side of the big triangle completes an equilateral triangle; "short side = 1 radius, long side = 2 radii" (the mirror image pokes outside the big triangle; fade it at the line's end). L4: tip–center gets two equal ticks, "2 radii". L5: marks 1 (y = 289, "starts") and 3 (y = 566, "ends"), next to 2 at the center.
**sol1-ratio** L0: zoom out to the full view; the first little circle and the big circle get 1-2-3 marks, little ones left of the middle line, big ones right. L1: the shared point pulses: "little: 3 radii" = "big: 1 radius". L2: "3 little radii = 1 big radius", then "width × 1/3"; the same arrow hops k = 1 → 2 → 3. L3: a 3 × 3 grid square, one cell of nine filled, "1/3 × 1/3 = 1/9 of the area".
**sol1-big** Full view, chains faded. L0: height line from the tip to the base, three equal ticks (each one big radius). L1: right half shaded, "3" on half the base, "6" on the side, right-angle mark at the foot; "height² = 6² − 3² = 36 − 9". L2: "height² = 27", "height = √27 = 3√3", "3 big radii = 3√3", "big radius = √3". L3: "area = π × (√3)² = 3π".
**sol1-sum** L0: "first little circle = 1/9 × 3π = π/3". L1: an enlarged top chain; a card covers the first circle, the rest is framed; a small framed copy of the whole chain lands exactly on it, tag "1/9 of the chain". L2: a bar of nine equal cells = the chain: 8 "first circle", 1 "the rest". L3: "8/9 of the chain = π/3", "1/9 of the chain = π/24", "chain = 9 × π/24 = 9π/24 = 3π/8". L4: "3 × 3π/8 = 9π/8" with the chains glowing, then "3π = 24π/8" with the big circle. L5: "9π/8 + 24π/8 = 33π/8", badge "E", chime.
**sol2** Full view, big circle and top chain only. L0: as said. L1: dashed cut at y = 364, through the touching point. L2: thirds marked along the height, top piece tinted; a shrunk copy of the whole triangle slides onto it. L3: "top piece = 1/3 × 1/3 = 1/9", "bottom strip = 8/9". L4: cuts at 225, then 179; pull the strips apart to the right, the first two enlarged to the same size to show they're the same picture; chip "same share in every strip". L5: "big strip = 8/9 of the triangle", "big circle = 8/9 of the circles in this column". L6: "3π ÷ 8 × 9 = 27π/8". L7: "27π/8 − 24π/8 = 3π/8". L8: the other two chains return, "2 × 3π/8 = 6π/8", "27π/8 + 6π/8 = 33π/8" ✓, chime. L9: pills "Solution 1: add the endless chain", "Solution 2: cut off a smaller copy".
**traps** One red card per choice beside a mini figure that fills only the circles counted. L0: A "3π", all chains hollow; on "Choice B" the card "3π + 3π/8 = 27π/8", two corners hollow. L1: C "3π + 3 × π/3 = 4π", k ≥ 2 hollow. L2: D, exactly the seven circles of the bank figure filled; "second circle = 1/9 × π/3 = π/27". L3: "3 × π/27 = π/9", "4π + π/9 = 37π/9". L4: k ≥ 3 glow in the lens; "33π/8 − 37π/9 = 297π/72 − 296π/72 = π/72".
**variant** Endless figure again, NO "6" anywhere. L0: the triangle grows a little. L1: height line labelled "24"; card "Total area of all the circles = ?". No answer choices.
**try2** Countdown, card and figure visible.
**variant-sol** L0: three equal ticks on the height, "24 ÷ 3 = 8", "π × 8² = 64π". L1: "first little circle = 1/9 × 64π = 64π/9". L2: the nine-cell bar, "64π/9 ÷ 8 = 8π/9 (one cell)", "× 9 → 8π". L3: "3 × 8π = 24π", "24π + 64π = 88π", badge, chime.
**recap** L0: figure, the 1/3 arrow hopping into one corner. L1: "length × 1/3", "area × 1/3² = 1/9". L2: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 3π: only the big circle · B 27π/8: one corner's chain · C 4π: first circle in each corner only · D 37π/9: only the seven circles drawn in the figure, short by π/72.

## Thumb
Chip "AMC 10 Practice". Hook **"It never stops!"** ("stops!" in red). Figure: the full triangle, purple big circle and green chains filled strongly, "…" running into the tips. No numbers, no choices, no answer.
Title: "Add Every Circle in This Triangle | AMC 10 Geometry". Runner-up "One Triangle, Endless Circles: Total Area?" was too close to the sector sibling's title.
