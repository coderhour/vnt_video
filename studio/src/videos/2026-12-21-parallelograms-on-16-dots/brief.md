# Builder brief: 2026-12-21-parallelograms-on-16-dots

Question `amc_practice_amc10_counting_template:c2-038` (AMC 10, level 5). Answer **C, 158** (verify.py: brute force 158,
168 same-midpoint pairs, 10 flat; variant 3×4 dots = 63 − 3 = 60). 60 narration lines. Hook pattern: which is bigger / guess first.
Sign-off: `<SignOff text="Keep exploring!" />` on recap line 2 (0-based).
Thumb hook (chosen with the title): **"Slanted Ones Too?"**. Title: "How Many Parallelograms on 16 Dots? | AMC 10 Counting".

## Coordinates (maths, y up; use one mapping everywhere)
- Main grid: dot (x, y), x, y ∈ {0,1,2,3}. Suggested screen map `X = 230 + 150x`, `Y = 760 − 150y` (left half, stays above y 860).
- Midpoint "spot" = (sx/2, sy/2), sx, sy ∈ 0..6 (sums of the two endpoints). On the main grid a spot is drawn at `X = 230 + 75sx`, `Y = 760 − 75sy`.
- Right panel (x ≈ 1000–1840): the 7×7 board of spots (cells ≈ 100 px), row sy = 0 at the BOTTOM (same orientation as the grid).
- Key-idea parallelogram: A(0,0), B(3,1), C(3,3), D(0,2) (diagonals AC and BD meet at (1.5,1.5); checked: not a rhombus, not a rectangle,
  diagonals not perpendicular, different lengths). Do NOT use (0,0),(2,1),(3,3),(1,2): it is a rhombus with perpendicular diagonals.
- Hook / Thumb shapes (they touch only at dot (0,1), no overlap): upright rectangle (0,0),(2,0),(2,1),(0,1) (green);
  slanted parallelogram (0,1),(3,2),(3,3),(0,2) (purple; checked: a real parallelogram, not a rectangle).
- Flat example: row y = 1: outer segment (0,1)–(3,1) and inner (1,1)–(2,1), shared midpoint (1.5, 1).

## Global "never before" rules
- 168 not on screen before sol1-board line 4 ("That's 168 pairs"); the row sums appear on line 3, the total on line 4.
- 158 not before sol1-flat line 4 ("168 minus 10…"); the green answer badge on line 5 (chime at END of line 5).
- 36 / 122 not before sol2-guess lines 0 / 1. Variant 63 not before variant-answer line 1, 60 not before line 4.
- No animation may pass through a choice value (no counters ticking up through 144/152/158/168/176): show totals as text, not counters.
- Choice row on screen: A 144, B 152, C 158, D 168, E 176.

## Scenes
**intro** (≤ 8 s, figure from frame 0): 4×4 dot grid. Line 0: draw the upright rectangle (green, labelled "upright rectangles")
and then the slanted parallelogram (purple, "all the others"); a big "?" between two labels "Upright rectangles" vs
"Everything else". Line 1: "Guess now!" pill.

**question**: line 0 "Hi, I'm Vantee." (shared name clip). Lines 1–3: question card (TeX: "The 16 points (x, y) with x, y ∈ {0,1,2,3}…"),
grid with axes ticks 0–3 on both axes visible by ~8 s. Line 3: small note "rectangles & squares count · area > 0". Lines 4–5: choice row A–E.

**asked**: line 0 highlight "all four corners on the dots". Line 1: three mini-icons with ticks: slanted ✓, tilted square ✓, flat (4 dots on
a line, red ✗).

**try1** (pause): `<Countdown seconds={5}>`, question + grid still visible.

**sol1-test** (chapter "Solution 1: match the midpoints"):
- L0: grid, a few faded random parallelograms flicker in then out ("forever").
- L1: draw A(0,0) B(3,1) C(3,3) D(0,2); draw diagonals AC and BD; tick marks showing each diagonal halved; dot at (1.5,1.5) labelled "same midpoint".
- L2: reverse: fade the sides, keep only the two diagonals (two segments, same midpoint), then redraw the sides joining their ends → parallelogram.
- L3: flat case: row y=1 outer (0,1)–(3,1) and inner (1,1)–(2,1) in red, shared midpoint (1.5,1); the "shape" is a line → red ✗ "flat".
- L4: rule card: "parallelogram = 2 segments, same midpoint, not on one line".

**sol1-center**:
- L0: mark the center spot (1.5,1.5) (gold).
- L1: one dot and its twin: (0,0) ↔ (3,3) with a dashed half-turn arrow through the center; then (1,0) ↔ (2,3).
- L2: step in all 8 twin segments one by one (no pop-in): (0,0)-(3,3), (1,0)-(2,3), (2,0)-(1,3), (3,0)-(0,3), (0,1)-(3,2), (1,1)-(2,2), (2,1)-(1,2), (3,1)-(0,2);
  counter "8 segments" + "16 ÷ 2 = 8".
- L3: TeX `\dfrac{8\times 7}{2} = 28` pairs. (The 2 flat ones among them come back in sol1-flat; do not mention here.)

**sol1-spin**:
- L0: spot (1.5, 1) (sums 3, 2) marked gold. Clear the center segments.
- L1: a ghost copy of the grid rotates 180° about (1.5,1) (smooth rotation of the GHOST copy is fine: it is a picture of the turn, not a shape
  being counted); dots where ghost lands on a real dot glow.
- L2: the glowing overlap = rectangle 4 dots across (x 0..3) × 3 dots up (y 0..2): label "4 × 3 = 12 dots", then "12 ÷ 2 = 6 segments".
- L3: TeX `\dfrac{6\times 5}{2} = 15` pairs.
- L4: second example spot (1,1) (a dot, sums 2,2): overlap 3 × 3 = 9 (x 0..2, y 0..2); the spot's own dot crossed out: "9 − 1 = 8 dots → 4 segments →
  \dfrac{4×3}{2} = 6 pairs" (voice says "eight dots: six pairs"; show the 4 segments step too).

**sol1-board**:
- L0: right panel 7×7 board of spots (also show the spots as small dots on the grid, every half step).
- L1: width labels 1 2 3 4 3 2 1 along the bottom edge AND the left edge of the board.
- L2: show the rule chip "overlap = width × height (−1 if the spot is a dot) → ÷ 2 segments → pairs"; then fill the PAIRS board row by row
  (bottom row first). Pairs board (row sy, bottom→top; columns sx 0..6):
  - sy 0: 0 0 0 1 0 0 0
  - sy 1: 0 1 3 6 3 1 0
  - sy 2: 0 3 6 15 6 3 0
  - sy 3: 1 6 15 28 15 6 1
  - sy 4: 0 3 6 15 6 3 0
  - sy 5: 0 1 3 6 3 1 0
  - sy 6: 0 0 0 1 0 0 0
  Heat-colour by value (0 faded grey). The 28 (center) and 15 / 6 (the spin examples) should match what was just shown.
- L3: row sums at the right of each row: 1, 14, 33, 72, 33, 14, 1.
- L4: total "= 168 pairs".

**sol1-flat**:
- L0: back to the grid.
- L1: row y=1: outer pair (0,1)–(3,1) and inner pair (1,1)–(2,1) in red, midpoint (1.5,1).
- L2: step through: 4 rows, 4 columns (the same outer/inner pairs), then the two long diagonals (0,0)-(3,3)&(1,1)-(2,2) and (3,0)-(0,3)&(2,1)-(1,2)
  (both at the center). Counter "4 + 4 + 2 = 10 flat pairs". On the board, mark the spots they live on: (sx,sy) = (3,0),(3,2),(3,4),(3,6),(0,3),(2,3),(4,3),(6,3), center ×2.
- L3: a slanted 3-dot line, e.g. (0,1),(1,2),(2,3), labelled "3 dots: too few for 2 segments".
- L4: TeX `168 - 10 = 158`.
- L5: answer badge "C  158" (Answer component, chime at end of line), choice C highlighted green.

**sol2-families** (chapter "Solution 2: add by families"): the pairs board again, families coloured:
- L0: mirror lines on the board (vertical + horizontal through the center).
- L1: center 28; its 4 side neighbours (sx,sy) = (3,2),(3,4),(2,3),(4,3) = 15 each → "4 × 15 = 60".
- L2: three families of 24: diagonal neighbours (2,2),(2,4),(4,2),(4,4) "6 × 4"; middle-line spots (3,1),(3,5),(1,3),(5,3) "6 × 4"; the eight 3s
  (1,2),(2,1),(1,4),(4,1),(5,2),(2,5),(5,4),(4,5) "3 × 8".
- L3: two families of 1: (1,1),(1,5),(5,1),(5,5) and (3,0),(3,6),(0,3),(6,3): "1 × 4 + 1 × 4 = 8". All other spots are 0 (faded).
- L4: `28 + 60 + 72 + 8 = 168`.
- L5: `168 - 10 = 158`.
- L6: chip "mirror symmetry → add one family at a time".

**sol2-guess**: back to the hook's two labels.
- L0: upright rectangle on the grid; TeX `6 \times 6 = 36` (6 = pairs of columns, show "choose 2 of 4 columns = 6", same for rows).
- L1: `158 - 36 = 122` under "Everything else"; the slanted side wins (purple glow).

**traps** (chapter "Common traps"): four red trap cards, one per line:
- D 168: "168 − 10 flat pairs not removed" with the row-y=1 flat pair mini-figure.
- E 176: "176 > 168 = every same-midpoint pair → impossible".
- A 144: "158 − 14 upright squares = 144" (mini grid flashing the 14 upright squares: 9 small, 4 medium, 1 big; label "squares count!").
- B 152: "158 − 6 tilted squares = 152" (mini grid stepping the 6 tilted squares: side (1,1) ×4, e.g. (1,0),(2,1),(1,2),(0,1); side (1,2) ×1 =
  (1,0),(3,1),(2,3),(0,2); side (2,1) ×1 = (2,0),(3,2),(1,3),(0,1)).

**variant** (chapter "Your turn: a variant"): new grid x ∈ {0,1,2}, y ∈ {0,1,2,3} (12 dots, same spacing). L0 text "x ∈ {0,1,2}, y ∈ {0,1,2,3}". L1 "How many parallelograms?".
**try2** (pause): `<Countdown seconds={5}>`, the 12-dot grid visible.

**variant-answer**:
- L0: width labels across 1 2 3 2 1, up 1 2 3 4 3 2 1; the 5-wide × 7-tall pairs board fills (bottom→top, columns sx 0..4):
  sy0: 0 0 0 0 0 · sy1: 0 1 3 1 0 · sy2: 0 3 6 3 0 · sy3: 1 6 15 6 1 · sy4: 0 3 6 3 0 · sy5: 0 1 3 1 0 · sy6: 0 0 0 0 0
  (row sums 0, 5, 12, 29, 12, 5, 0 may show small).
- L1: "= 63 pairs".
- L2: rows of 3 dots and one slanted 3-dot line, "3 dots: no flat pair".
- L3: the 3 columns (4 dots each) in red: outer/inner pair each → "3 flat".
- L4: `63 - 3 = 60` green badge.

**recap** (chapter "Recap"): L0 rule card "parallelogram = 2 segments, same midpoint, not on one line" with the A,B,C,D figure;
L1 "count pairs at each midpoint → remove the flat ones"; L2 SignOff "Keep exploring!".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px, 3 words): **"Slanted Ones Too?"** ("Slanted" in purple). Figure: big 4×4 dot grid with two
shapes drawn bold: green upright rectangle (0,0),(2,0),(2,1),(0,1) and purple slanted parallelogram (0,1),(3,2),(3,3),(0,2)
(light fill each). Big "?" next to the grid. No numbers, no answer, no choices.
