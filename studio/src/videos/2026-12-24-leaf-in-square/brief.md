# Build brief: 2026-12-24-leaf-in-square (AMC 8-style, Level 4, app only)
Question `amc_practice_amc8_mock_test_template:c2-513`. **Answer 8π − 16 = choice C (index 2).** Variant (side 10, quarter circle at A and triangle BCD): **25π − 50**.
Nearest by wording `2026-12-21-circle-over-corner-arcs` is a different problem. The real relative is `2026-12-14-three-arcs-leaves` (same leaf, radius 6, two leaves):
its leaf path and "covered twice" / "slice minus triangle" drawings can be models. Publish the two far apart.

Prompt (verbatim): "In square \(ABCD\) with side \(4\), a quarter circle centered at \(A\) and a quarter circle centered at \(C\) are drawn, each with radius \(4\),
as shown. What is the area of the shaded region inside both quarter circles?"
Choices: A 16 − 4π, B 4π − 8, C 8π − 16, D 8π, E 16π − 16.

## Figure (units, y up): exact, it can NOT be drawn off-scale
A (0,0) bottom left, B (4,0) bottom right, C (4,4) top right, D (0,4) top left. Both arcs run B to D: one centered at A (bulges toward C), one centered at C (bulges toward A).
Leaf = between the arcs. Both arcs must pass through B and D, and any stretch keeps the leaf's share of the square, so true scale is unavoidable; no length on the figure reads
as an answer (all choices contain π). No grid, no area numbers on it before the pause.
Colors: quarter circle at A green #0cc281 (light), at C violet #7b61ff (light), leaf grey #d9d9d9 until sol1-cover L3, then both colors on top of each other. Label "4" under the bottom.
Corner letters on the figure are plain dark; choice letters are always inside round chips, so corner A and choice A never look alike.

## Must not be on screen early
- Before sol1-answer L2: `8π − 16` or `4π + 4π = 8π` outside the choice row. Before sol2 L1: the line BD.
- Before variant-answer L5: 25π − 50; before L1: 25π, 50. The variant overlap has no area label.

## Scenes (line = 1-based)
- **intro** L1: the square; one arc draws, then the other, the leaf fills. Number "4" only.
- **question** L1 prompt card + choice row right, figure left. L2 corner letters pop in turn, "4". L3 quarter circle at A flashes, then at C, each with its radius. L4 leaf pulses. L5–L6 choices glow as read.
- **asked** L1 A and C blink, then a dot runs along each arc between B and D. L2 the leaf alone.
- **try1** pause 5 s, card + choices visible.
- **sol1-areas** L1 full circle of radius 4 around A, `π × 4² = 16π`. L2 only the quarter in the square stays, `16π ÷ 4 = 4π`, same tag on the other one. L3 `4 × 4 = 16`.
- **sol1-cover** L1 green quarter circle on the square, the empty bit near C blinks. L2 violet quarter circle slides on and fills it. L3 leaf shows both colors, tag "×2".
  L4 picture row: green slice + violet slice = square + leaf, with `4π + 4π = 16 + leaf`.
- **sol1-answer** L1 the square lifts out of the row. L2 `leaf = 8π − 16`, choice C green, chime at line end. L3 `8π ≈ 25`. L4 `25 − 16 = 9` as "about 9 of 16".
- **sol2** L1 line BD cuts the leaf. L2 the half on C's side turns green, its arc glows with the radius from A. L3 slice at A, then triangle (0,0),(4,0),(0,4) lifts out. L4 `4 × 4 ÷ 2 = 8`.
  L5 `4π − 8`, then the other half flips over the line BD. L6 rows `2 × 4π = 8π`, `2 × 8 = 16`, `8π − 16`. L7 pill "When to use it: no neat square".
- **traps** L1–L2 (D) both slices side by side, `4π + 4π = 8π`, `≈ 25 > 16`. L3 (B) half leaf red, the other half empty. L4 (A) the white region near C red, `16 − 4π`.
  L5 (E) two half circles of radius 4, `8π + 8π − 16`.
- **variant** L1 square ABCD again (A bottom left, B bottom right, C top right, D top left), "10" under the bottom. L2 green quarter circle at A. L3 violet triangle B, C, D (the top right half,
  cut along BD); the overlap (between line BD and the arc) pulses, "area = ?". **try2** pause 5 s.
- **variant-answer** L1 `100π ÷ 4 = 25π`. L2 `100 ÷ 2 = 50`. L3 both shapes slide onto the square, no gaps, the overlap shows "×2". L4 `25π + 50 − 100`. L5 `25π − 50`, chime at line end.
- **recap** L1 card: two overlapping shapes, "add both − covered region = overlap". L2 SignOff with the last line's text.

## Traps in one line each
A 16 − 4π: square minus one quarter circle. B 4π − 8: half the leaf. D 8π: square not taken away (bank note). E 16π − 16: half circles instead of quarter circles.

## Thumb
Chip "AMC 8 Practice", hook **"Measure the LEAF"** (LEAF in red). Figure: the square with both arcs, leaf grey, "4", purple "?". No line BD, no π terms.

## As built (differences from the plan above)
- `sol1-areas` shows the whole radius-4 circle around A with the quarter highlighted, areas in coloured rows (no tags on the figure); `sol1-cover` row = slice + slice = square + leaf (minis);
  `sol1-answer` also has the π > 3 / 8π ≈ 25 / 25 − 16 = 9 rows and a 9-of-16 bar.
- `sol2`: no lift-out. The whole slice at A is outlined at its word (the rest of the leaf fades back), then the triangle turns red inside it; the mirror half is flipped over BD by an SVG matrix.
- `variant-answer`: no slide-on. L1 shows only the quarter circle, L2 only triangle BCD, L3 both, with "No gaps!" and ×2 on the overlap.
- Recap row: both areas − covered = overlap (no A + B: A and B are corners).
- Question/asked cards use a 5-line card + choice rows (A–D, E); pause cards put the figure left and the ring right. No "Your turn!" chip (the chapter pill says it).
- Thumb: "Measure the LEAF" + square with both arcs, grey leaf, purple "?".
