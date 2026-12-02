# Build brief: 2026-12-01-balanced-cube-faces

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-625` (difficulty 5). Answer **4/35** (third
choice, index 2, "C"). Variant (2 white + 6 black unit cubes, every face shows exactly one white square) answer **1/7**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; fraction lines have `captions` overrides (1/35 …). Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A \(2\) by \(2\) by \(2\) cube is built from \(4\) white and \(4\) black unit
cubes placed at random. What is the probability that each of the six faces of the big cube shows exactly \(2\) white squares?"
Choices (in this order, lettered A–E): \(\dfrac{1}{35}\), \(\dfrac{2}{35}\), \(\dfrac{4}{35}\), \(\dfrac{8}{35}\), \(\dfrac{12}{35}\).
The bank has no SVG.

Hook pattern: **real-world setup + yes/no question** ("Greta snaps eight blocks into a cube, at random. Is every face half
white?"). No size claim, no choice ruled out, no method named.

## Global rules
- **Full question card AND the 5-choice row on screen by ~8 s** (both appear at question L1 "Hi, I'm Vantee."; L4 then
  highlights each chip as it is read).
- Never show 4/35, a ✓ on the C chip, "8 good", "8/70" or 70 before sol1. 70 first appears in sol1-total L3; "8 good" in
  sol1-answer L1; 4/35 + ✓ on the C chip only at sol1-answer L3.
- Before try1 never show a GOOD arrangement (any cube with every face 2 white), the top/bottom layer split, a checkerboard,
  or edge pairs. The question figure uses the deliberately bad arrangement below (its front face shows 3 whites).
- Never show the variant's answer 1/7, 28 or "4 corner pairs" before variant-answer. variant/try2 show only the variant
  question (no choices).
- Shown == said: numbers per line listed below are the full set of NEW numbers for that line.
- Fractions as `\dfrac` (never `\tfrac`), KaTeX ≥ 56 px. No chained equations: `\dfrac{8}{70} = \dfrac{4}{35}` is fine,
  but write `8 × 7 × 6 × 5 = 1680` and `1680 ÷ 24 = 70` as separate rows if you show them (narration says neither 1680 nor
  24, so prefer the single row `\dfrac{8 × 7 × 6 × 5}{4 × 3 × 2 × 1} = 70`, with "= 70" added on L3).
- Answer reveals (sol1-answer L3, variant-answer L5): chime at the END of the line, the reveal number on its own line.
- Traps in error red `#ef4343`; good arrangements / correct counts in success `#21c45d`. White cubes = pure white with a
  dark outline (#333); black cubes = `#333333` (not true black) so the outline stays visible. Highlighted face = a thick
  `#0cc281` outline around its 4 squares.

## Shared visuals
### Cube figure (cabinet projection, `CubeFig`)
Small cube index (i, j, k): i = left 0 / right 1, j = front 0 / back 1, k = bottom 0 / top 1. Unit s = 150 px (scale as
needed). Front-face square of cube (i, j, k) has its lower-left corner at
`X = cx + i·s + j·s·0.5`, `Y = cy − k·s − j·s·0.5` (minus s for the top edge). Visible faces: front (j = 0), top (k = 1),
right (i = 1). Draw back-to-front (j = 1 first, then j = 0; k = 0 first) so overlaps are right. Cube (0,1,0) is hidden:
that's why the solution uses layer maps.
Not drawn to scale in any misleading way: there are no lengths in this problem, so no off-scale concern.

**Question figure arrangement** (bad on purpose, verified in verify.py): whites at (0,0,1), (1,0,1), (1,0,0), (1,1,1);
the rest black. Centered at cx ≈ 600, cy ≈ 640 in the question scene.

### Layer maps (`LayerMap`, the main solving view)
Two 2×2 grids seen from above, side by side: "TOP layer" (left, x ≈ 980–1240) and "BOTTOM layer" (right, x ≈ 1420–1680),
y ≈ 300–560, cells 130 px. In each grid the bottom row = front (j = 0), top row = back (j = 1), left column = i = 0. Label
"front" under each grid. A face of the big cube = top face: the whole TOP grid; bottom face: the whole BOTTOM grid;
front face: the bottom rows of both grids; back: the top rows; left: the left columns of both; right: the right columns.
To check a face, draw a green bracket/outline around those 4 cells across both grids and show its white count (e.g. "2").
Keep a small CubeFig (s ≈ 80) top-left of the stage showing the same arrangement.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: CubeFig, big, center; the eight cubes "snap" in one by one (quick, done by ~2 s) into the question-figure
arrangement, then a "?" pulses over the faces. Beside it a small tray: 4 white + 4 black cube icons emptying as they snap.
"half white?" pill on "half white". Numbers: 8 (the 8 blocks).

### question, 4 lines
Cube moves left (cx ≈ 420, s ≈ 120); prompt card on the right + choice row (A–E, `\dfrac`) underneath, both in on L1.
- L2: highlight "2 by 2 by 2" and "4 white and 4 black". Numbers: 2, 4.
- L3: highlight "placed at random" and "each of the six faces … exactly 2 white squares". Numbers: 2.
- L4: chips pulse in turn as read: 1/35, 2/35, 4/35, 8/35, 12/35.

### asked, 2 lines
- L1: one corner cube (1,0,1) lights up; its 3 visible faces get dots on the front, top and right faces of the big cube;
  tag "3 faces". Numbers: 3.
- L2: the front face outlined; tag "4 squares → need 2 white + 2 black"; then a "× 6 faces" tag. Numbers: 6, 4, 2.

### try1 (pause, hold 5)
PauseCard / `<Countdown seconds={5}>`, the prompt card + choices visible.

### sol1-total (chapter "Solution 1: build it layer by layer"), 5 lines
- L1: 8 empty slots (a row of 8 small squares labelled by position) and 4 white cube icons above them. Numbers: 4, 8.
- L2: row `\dfrac{8 × 7 × 6 × 5}{4 × 3 × 2 × 1}`. Numbers: 8, 7, 6, 5, 4, 3, 2, 1.
- L3: append `= 70` and a tag "all equally likely". Numbers: 70.
- L4: the CubeFig splits: the top layer lifts up ~60 px (exploded), then morphs into the two LayerMaps. Numbers: 4.
- L5: the whole TOP grid outlined green ("top face = top layer") with tag "2 white"; then the BOTTOM grid likewise.
  Numbers: 2.

### sol1-side, 4 lines
Layer maps on stage; the small CubeFig mirrors whatever the maps show.
- L1: two tags: "side by side" (example cells) and "diagonal" (example cells), then the side-by-side tag stays and the
  4 top edges flash in turn (front pair, right pair, back pair, left pair) with a counter "4 ways". Numbers: 2, 4.
- L2: TOP grid: front pair white. Front face bracket (bottom rows of both grids) → shows "2"; the two front cells of the
  BOTTOM grid turn black with a lock icon. Numbers: 2.
- L3: BOTTOM grid back pair turns white. Then the 6 faces get checked one after another quickly (bracket + "2" each,
  green ticks: top, bottom, front, back, left, right). Numbers: 6, 2.
- L4: a "×1 per edge" tag, then a green tally `4 good`. Numbers: 4.

### sol1-diag, 4 lines
- L1: reset; TOP grid shows one diagonal white, then the other (ghosted), tag "2 diagonals". Numbers: 2.
- L2: front face bracket: top front row has 1 white → "needs 1 below" in the bottom grid's front row; then the same arrow
  for back row, left column, right column of the BOTTOM grid. Numbers: 1 (spoken "one").
- L3: BOTTOM grid: "1 per row, 1 per column" → a diagonal. Numbers: 2, 1.
- L4: show both bottom diagonals as two small pairs of maps (same diagonal, other diagonal), each with a green tick; row
  `2 × 2 = 4`; tally `4 good`. Numbers: 2, 4.

### sol1-answer, 3 lines
- L1: row `4 + 4 = 8` good, out of 70. Numbers: 4, 8, 70.
- L2: `\dfrac{8}{70}` with "÷ 2" arrows on top and bottom. Numbers: 8, 70, 2. (No 4/35 yet.)
- L3: `\dfrac{8}{70} = \dfrac{4}{35}`, C chip turns green with ✓ (strong motion beat, chime at line end). Numbers: 4, 35.

### sol2 (chapter "Solution 2: spot the shapes"), 6 lines
Show good arrangements as CubeFigs (s ≈ 70) in a gallery of 8 slots.
- L1: 8 empty slots, two column headers fade in later. Numbers: 8, 2.
- L2: checkerboard CubeFig: whites at the corners with i + j + k even: (0,0,0), (1,1,0), (1,0,1), (0,1,1). A red "no!"
  flash between two touching cells is NOT needed; just the tag "no two whites touch face to face". No numbers.
- L3: second checkerboard (i + j + k odd). Counter "2". Numbers: 2.
- L4: edge-pair CubeFig: whites (0,0,0), (0,0,1) [front-left vertical edge] and (1,1,0), (1,1,1) [back-right edge];
  a dashed line through the center joins the two edges. Numbers: 2.
- L5: the 12 edges of the big cube flash, pairing up through the center (6 pairs), filling 6 slots one after another
  (step them, don't pop all at once). Rows `12 ÷ 2 = 6` then `2 + 6 = 8`. Numbers: 12, 6, 2, 8.
- L6: "When to use it" pill: "You can picture the shapes fast. Layers check you missed none." No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its chip (letter + fraction).
- L1 (A, 1/35): `\dfrac{1}{35} = \dfrac{2}{70}`; the 2 checkerboard minis, and the 6 edge-pair minis greyed with tag
  "left out". Numbers: 1, 35, 2, 70.
- L2–L3 (B, 2/35): `\dfrac{2}{35} = \dfrac{4}{70}`; the 4 side-by-side maps; L3 the 4 diagonal-case maps slide in green
  "+ 4". Numbers L2: 2, 35, 4, 70. L3: 4.
- L4–L5 (D, 8/35): `\dfrac{8}{35}` with "35 = half of 70" in red; L5 struck through, the `\dfrac{8}{70}` row in green
  ("all 70 different"). Numbers L4: 8, 35, 70. L5: 70.
- L6–L7 (E, 12/35): `\dfrac{12}{35} = \dfrac{24}{70}`, `8 × 3 = 24` with three face-pair icons (top/bottom,
  front/back, left/right); L7 the three groups of 8 collapse into the same 8 (overlap animation), strike the `8 × 3` row.
  Numbers L6: 12, 35, 24, 70, 3. L7: 8.

### variant (chapter "Your turn: two white cubes"), 2 lines
Variant card: CubeFig with all cubes grey "?" plus a tray of 2 white + 6 black icons. L1 numbers: 2, 6. L2: tag
"every face: exactly 1 white". Numbers: 1. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card, `<Countdown seconds={5}>`.

### variant-answer (chapter "Two white cubes: the answer"), 5 lines
- L1: `\dfrac{8 × 7}{2} = 28`. Numbers: 2, 8, 7, 28.
- L2: a white cube at (0,0,1) with its 3 faces tagged; row `3 + 3 = 6` = 6 faces, one white each. Numbers: 3, 6, 1.
- L3: second white at the opposite corner (1,1,0), a dashed line through the center; then the 4 space diagonals flash one
  by one, counter "4". Numbers: 4.
- L4: `\dfrac{4}{28}` (no simplification shown yet). Numbers: 4, 28.
- L5: `\dfrac{4}{28} = \dfrac{1}{7}`, green badge, chime at line end. Numbers: 1, 7.

### recap (chapter "Recap"), 3 lines
- L1: card "Probability = good ways ÷ all equally likely ways". No numbers.
- L2: two small icons: layer maps and a shape gallery. No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have fun stacking!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"All Six Balanced?"**. Figure: the big CubeFig with the question-figure
arrangement and a "?" on each visible face. Never 4/35, no choice row, no good arrangement.

## Title + thumb options (picked first)
1. **Every Face Half White? Random 2×2×2 Cube | AMC 8 Probability** (60) + "All Six Balanced?"
2. 4 White, 4 Black: Every Face Even? | AMC 8 Probability (54) + "Lucky Build?"
3. Random 2×2×2 Cube: 2 White on Every Face? | AMC 8 Probability (61, too long) + "Balanced?"
4. Shake a 2×2×2 Cube: All Faces Half White? | AMC 8 Probability (61, too long) + "What Are the Odds?"
5. Snap 8 Blocks: Every Face Half White? | AMC 8 Probability (58) + "Lucky Cube?" (repeats "Cube" from nowhere, weak)
Picked 1: it carries the exact condition and "2×2×2 cube" a parent would search; 2 uses the overused "number, number" opener.

## meta.json
Already written at `videos/2026-12-01-balanced-cube-faces/meta.json` (title, description without chapters,
pinned_comment, question_id, `"mp4": "pending"`). Add the chapter lines from tts.py to the description.
