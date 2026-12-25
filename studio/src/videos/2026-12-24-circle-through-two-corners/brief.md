# Build brief: 2026-12-24-circle-through-two-corners (AMC 8-style, Level 4, app only)
Question `amc_practice_amc8_mock_test_template:c2-540`. **Answer 25π = choice C (index 2)**, radius 5. Variant (24 × 18 rectangle): **169π**, radius 13.
Nearest video `2026-12-21-square-on-tangent` has the same figure upside down (radius 5 given, square asked), so publish far apart. Its scene code (center, middle
line, right triangle) can be a model, but flip it: here the circle passes through the BOTTOM corners and touches the TOP side.

Prompt (verbatim): "A circle passes through two corners of a square with side \(8\) and touches the opposite side of the square at one point, as shown.
What is the area of the circle?"
Choices: A 16π, B 20π, C 25π, D 32π, E 64π.

## Figure (units, y up; bottom left corner (0,0))
Square 8 wide, height H. Circle center (4, H − r), r = (16 + H²) / (2H): it touches the top at (4, H), passes through (0,0) and (8,0), bulges past both sides and dips
below the bottom.
- **Before the reveal: OFF-SCALE, H = 6.8, r = 4.576, center (4, 2.224)** (area reads nearest 20π by the width, nearest 32π by the height; asserted).
- **Morph to true scale (H = 8, r = 5, center (4, 3)) on sol1-test L4** ("Yes!"); true from then on.
- Label "8" under the BOTTOM side only, never on a vertical side.
- Colors: square dark outline, circle violet #7b61ff, right triangle green #0cc281.

## Must not be on screen early
- Before asked L2: a center dot. Before sol1-test L4: k = 3, radius 5, 3-4-5. Before sol1-test L7: "25π" outside the choice row, a ✓ on choice C (25 as 5² is fine from L4).
- Before variant-answer L4: 5, 13. Before L6: 169π.

## Scenes (line = 1-based)
- **intro** L1: figure big; the two bottom corners blink, then the top touch point. No numbers except "8".
- **question** L1 prompt card + choice row right, figure left. L2 "side 8", corners blink. L3 touch point blinks. L4 circle fills softly. L5–L6 choices glow as read.
- **asked** L1 corners and touch point again. L2 purple "center?" floating inside, "r = ?".
- **try1** pause 5 s, card + choices visible.
- **sol1-center** L1 two equal dashed segments from the center to the bottom corners, then the middle line. L2 the bottom side splits: "4", "4". L3 center to bottom side: "k".
  L4 center to touch point: "8 − k".
- **sol1-triangle** L1 radius to the bottom left corner; triangle (0,0), (4,0), center; right-angle mark at (4,0). L2 labels 4, k, 8 − k.
- **sol1-test** table with columns height k | radius | 4² + k² | radius². L1 header. L2 `1 | 7 | 17 | 49` ✗. L3 `2 | 6 | 20 | 36` ✗. L4 `3 | 5 | 25 | 25` ✓, morph to true scale.
  L5 arrows: center moves up, corner segment longer, top segment shorter. L6 `r = 5`, `π × 5²`. L7 `25π`, choice C green, chime at line end.
- **sol2** equation rows. L2 `4² + k² = (8 − k)²`. L3 `(8 − k)² = 64 − 16k + k²`. L4 row `16 + k² = 64 − 16k + k²`, cancel k² on both sides, `16 = 64 − 16k`. L5 `16k = 48`, `k = 3`,
  `r = 8 − 3 = 5`. L6 pill "When to use it: the numbers may not be whole".
- **traps** true-scale square, trap circle in red. L1–L2 (A) r 4, center (4,4), corners missed. L3 (E) r 8 (draw it smaller scale so it fits). L4 (D) center (4,4), through all four
  corners, the part above the top side flashes. L5–L6 (B) center at height 2: segment to the corner labelled `√20`, segment to the top labelled 6; rows `16 + 4 = 20`, `6² = 36`.
- **variant** rectangle OFF-SCALE: 24 wide, drawn 15 tall, r 12.3, center (12, 2.7). Labels "24" (bottom), "18" (side). **try2** pause 5 s.
- **variant-answer** L1 `12`, `k`, `18 − k` on the triangle. L2 `12² + k² = (18 − k)²`. L3 `144 + k² = 324 − 36k + k²`, cancel, `144 = 324 − 36k`. L4 `36k = 180`, `k = 5`,
  `r = 18 − 5 = 13`; morph to true scale (H 18, center (12, 5)). L5 `π × 13²`. L6 `169π`, chime at line end.
- **recap** L1 card: the triangle with "half the side", "height k", "radius". L2 SignOff with the last line's text.

## Traps in one line each
A 16π: half the side as radius (bank note). B 20π: stopping at height 2, 4² + 2² = 20. D 32π: circle through all four corners, r² = 4² + 4². E 64π: the side as radius (bank note).

## Thumb
Chip "AMC 8 Practice", hook **"How Big a CIRCLE?"** (CIRCLE in red). Figure: the OFF-SCALE square and circle, "8" under the bottom, three blinking points as dots, purple "?".
No center, no triangle, no 5.
