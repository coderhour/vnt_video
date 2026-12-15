# Build brief: 2026-12-14-tilted-square-overlap

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-396` (difficulty 5). Answer **9** (choice A,
index 0). Variant (8×8 square, tilted square (4,4), (9,6), (7,11), (2,9)) answer **16**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides for coordinates and mixed numbers (3¾, 2¼, 1⅛, 11¼).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Near-twin (by wording): `2026-10-30-nested-circles-ring-zh` is only the same broad topic (nested shapes, area); keep visuals
different. Related in spirit: `2026-11-15-sat-rotated-squares` (two concentric squares, one turned 45°): different problem and
method, but keep our look distinct (grid paper, not a stone floor).

Bank prompt (verbatim on the question card): "On a grid of unit squares, a \(6\) by \(6\) square has corners \((0, 0)\) and
\((6, 6)\). A tilted square has corners \((3, 3)\), \((7, 4)\), \((6, 8)\) and \((2, 7)\). What is the area of the shaded
region inside both squares?"
Choices (in this order): A 9, B 10, C 12, D 15, E 17.

Hook pattern: **real-world setup** (one story line with Beto, then the question). It makes no size claim, names no method
(no "center", "quarter", "rotate") and rules out no choice.

## Global rules
- Full question card AND the A–E choice row must be on screen by ~8 s (show them from question L1 "Hi, I'm Vantee.", before
  they are read; highlight parts as they are read).
- Never show 9 as an answer, a ✓ on chip A, "area 9", "36 ÷ 4", "quarter", the center dot label "center", or any crossing point
  (6, 3¾) / (2¼, 6) before the pause ends. The crossing points first appear in sol1-cross L4 and L6; "11¼" first in sol1-area L2;
  "9" as the result only on sol1-area L6.
- Pre-pause: no labelled lengths, no box, no triangles, no helper lines from (3,3). Only the grid, the two squares, the shading,
  the corner coordinate labels.
- Never show the variant's answer 16, "64 ÷ 4", or its shading area before variant-answer L4. The variant + try2 cards show only
  the variant question and figure (no choices, the bank has none for it).
- Shown == said: numbers on screen per line = numbers spoken on that line (plus the persistent figure labels).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, use `\dfrac` for fractions in equations (never `\tfrac`), longest row ends before
  x ≈ 1880. One equation per row, never chained (write `3¾ × 3 = 11¼` as its own row, then `11¼ − 2¼ = 9` as another).
- Answer reveals (sol1-area L6, variant-answer L4): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.
- Colours: big 6×6 square outline text dark `#333333` (3 px); tilted square outline secondary `#7b61ff` (4 px); shading = primary
  `#0cc281` at ~35% opacity; helper lines dashed grey; thin triangles in the solutions: the "lost" one red-tinted `#ef4343` 35%,
  the "gained" one violet-tinted.

## Figure (main), maths plane, y up
Grid 0..8 in x and y, unit squares, light grey lines. Pixel map: `px = 160 + 90·x`, `py = 820 − 90·y` (figure occupies
x 160–880, y 100–820; right panel x 960–1880 for text/equations).
- Big square: (0,0), (6,0), (6,6), (0,6).
- Tilted square: (3,3), (7,4), (6,8), (2,7).
- Shaded overlap (exact): (3,3), (6, 15/4), (6,6), (9/4, 6).
- Corner labels (48 px, outside the shapes): "(0, 0)" near (0,0) bottom-left, "(6, 6)": (6,6) is
  inside the tilted square, so put its label to the right of x=6 at y≈5.6 with a short leader; tilted labels "(3, 3)" below-left of
  (3,3), "(7, 4)" right, "(6, 8)" top, "(2, 7)" left. Check none overlap.
- Scale: the grid IS the problem data, so it must be exact (not off-scale). That's fine: nothing else is labelled before the pause.
  (verify.py notes: 6 squares are fully shaded, 12 are touched, 9 are at least half shaded; counting is an honest estimate.)
- Check: no accidental alignments. The tilted sides have slopes 1/4 and −4; nothing else on the figure is parallel to them.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the full main figure (both squares, shading) big on the left. A small "Beto's grid paper" tag top-left. The tilted
square gently drops/tilts in over the first ~0.8 s (start already visible at frame 0, faded 60% → 100%; never animate through a
different position with a different overlap, so just fade/scale, don't rotate). On "What area do they share?" the shading pulses
once. Numbers on screen: none besides the grid.

### question, 4 lines
Figure shrinks a bit to the left (keep the pixel map scaled ×0.85 around (160, 820) if needed); question card on the right
with the verbatim prompt and the A–E choice row (KaTeX chips) from L1.
- L2: highlight "6 by 6 square" + its corners in the card; flash the big square outline and its labels (0, 0), (6, 6).
- L3: highlight the tilted square's corners in the card; dot each corner on the figure in turn (3,3) → (7,4) → (6,8) → (2,7).
- L4: highlight "shaded region inside both squares"; pulse the shading; underline each chip as its value is read.

### asked, 2 lines
- L1: shading pulses; label "inside both" in a pill next to it (no number).
- L2: put small orange rings on the two places where the tilted sides cross the big square's right and top edges (at (6, 3¾)
  and (2¼, 6)) with NO coordinates, plus a "between grid lines!" pill. Rings only, no labels, no numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure + question card + choice row still visible, calm.

### sol1-cross (chapter "Solution 1: find the crossings"), 6 lines
Figure full size on the left (pixel map above); right panel = step rows.
- L1: highlight the two tilted sides from (3,3): to (7,4) and to (2,7).
- L2: on side (3,3)→(7,4), draw a step arrow: 4 across (to (7,3)), 1 up. Labels "4" and "1". Row: "4 across, 1 up".
- L3: draw a vertical dashed line on x = 6 (the right edge); bracket 3 along the across arrow (3 to 6); row "3 of 4 → \dfrac{3}{4}
  of the way"; then a small "\dfrac{3}{4} up" label. Numbers: 3, 3/4.
- L4: dot at (6, 3¾), label "(6, 3¾)" right of x=6. Row "(6, 3¾)".
- L5: on side (3,3)→(2,7), step arrow 1 left, 4 up; dashed horizontal line y = 6 (top edge); bracket 3 up. Row "1 left, 4 up",
  "3 of 4 → \dfrac{3}{4}". Numbers: 1, 4, 3, 3/4.
- L6: dot at (2¼, 6), label "(2¼, 6)" above y=6. Row "(2¼, 6)".

### sol1-area, 6 lines
- L1: draw the dashed box around the shading: (2¼,3), (6,3), (6,6), (2¼,6). Width label "3¾" below, height label "3" right.
- L2: row "3¾ × 3 = 11¼" (write mixed numbers as text or `3\dfrac{3}{4}`). Numbers: 3¾, 3, 11¼.
- L3: tint the two unshaded triangles in the box: bottom (3,3), (6,3), (6,3¾) and left (2¼,3), (3,3), (2¼,6). Leg labels
  "3" and "¾" on each (bottom: 3 along y=3, ¾ along x=6; left: ¾ along y=3, 3 along x=2¼).
- L4: row "\dfrac{1}{2} × 3 × \dfrac{3}{4} = 1⅛" then row "1⅛ + 1⅛ = 2¼". Numbers: 1/2, 3, 3/4, 1⅛, 2¼.
- L5: row "11¼ − 2¼ = ?" (no result yet). Triangles fade out of the box.
- L6: "= 9" lands, shading flashes success green, chip A gets ✓ (strong motion beat). Chime at end of line.

### sol2 (chapter "Solution 2: swap a triangle"), 7 lines
Clean figure (squares + shading).
- L1: dot at (3,3) with label "center"; small ticks showing it is 3 from each side of the big square (labels "3").
- L2: draw solid helper lines (3,3)→(6,3) and (3,3)→(3,6).
- L3: tint the 3×3 quarter (3,3)–(6,6) lightly; row "3 × 3 = 9"; a mini inset of the big square cut into 4 quarters (no numbers
  besides 3, 9).
- L4: red-tint the lost triangle (3,3), (6,3), (6,3¾) (it is inside the quarter, outside the shading) and violet-tint the gained
  triangle (3,3), (3,6), (2¼,6) (inside the shading, outside the quarter). Labels "lose" / "gain".
- L5: animate the gained triangle rotating 90° CLOCKWISE about (3,3): (3,6) → (6,3), (2¼,6) → (6,3¾). It lands exactly on the
  lost triangle. Strong motion beat. (Rotation of a copy, the shading stays put.)
- L6: right-angle marks at (3,3) on BOTH the helper lines and the tilted sides (show the whole tilted right angle turning with
  the triangle, ghosted, as a hint). Row "gain = loss → 9".
- L7: pill "Square corner on the center + covers the far corner"; ring the far corner (6,6) inside the tilted square.

### traps (chapter "Common traps"), 8 lines
Trap cards on the right, error red; figure on the left reacts.
- L1–L2: card "E · 17": figure highlights the WHOLE tilted square; row "4² + 1² = 17"; tint the outside parts red on L2
  ("hangs outside").
- L3–L4: card "C · 12": outline every grid square the shading touches (12 squares, thin red outline, one by one or in a quick
  sweep), counter "12"; on L4 zoom/pulse a sliver square, the square (2,3)–(3,4), only 1/8 shaded (verify.py: 6 partial squares hold 1/8, 3/8, 5/8, 7/8, 5/8, 3/8).
- L5–L6: card "B · 10": box with only the bottom triangle cut; row "11¼ − 1⅛ = 10⅛"; then "≈ 10" in red and the left triangle
  flashes "still there". Numbers: 10, 11¼, 1⅛, 10⅛.
- L7–L8: card "D · 15": bracket the tilted square's full width x = 2..7 ("5") and the height y = 3..6 ("3"); row "5 × 3 = 15";
  L8: the strip part right of x = 6 tints red ("past the edge").

### variant (chapter "Your turn: an eight by eight square"), 3 lines
New figure, grid 0..9 in x, 0..11 in y: `px = 140 + 64·x`, `py = 800 − 64·y` (top y=11 → 96).
- Big square (0,0), (8,0), (8,8), (0,8). Tilted square (4,4), (9,6), (7,11), (2,9). Shade the overlap (4,4), (8, 28/5), (8,8),
  (12/5, 8), but put NO crossing coordinates on it.
- L1: draw big square + labels (0, 0), (8, 8). L2: tilted square + corner labels (4, 4), (9, 6), (7, 11), (2, 9). L3: shading
  pulses; question card on the right with the prompt text only.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant figure + question visible.

### variant-answer, 4 lines
- L1: dot "(4, 4) center"; right-angle mark at (4,4) on the tilted sides.
- L2: ring (8,8), show it inside the tilted square; draw helper lines (4,4)→(8,4) and (4,4)→(4,8), tint the 4×4 quarter.
- L3: row "\dfrac{1}{4} × 64 = ?" (no result).
- L4: "= 16" lands in success green. Chime at end of line.

### recap (chapter "Recap"), 4 lines
- L1: mini main figure with box + two cut triangles; row "box − triangles".
- L2: mini figure with the quarter swap; row "corner on center → \dfrac{1}{4}".
- L3: "9 ✓" badge, small confetti.
- L4: `<SignOff start={at(scene, 3, 0.1)} text="Pin a corner to the center. Happy tilting!" />`
  (sign-off line spoken: "Grab grid paper, pin a big square's corner to the center, and turn it. Happy tilting!").

## Title + thumb-hook pairs (picked: #1)
1. "Two Squares, One Tilted: Overlap Area? | AMC 8 Geometry" + thumb "How Much Shaded?"
2. "Tilted Square on a 6×6 Grid: Shared Area? | AMC 8 Geometry" + thumb "Inside Both?"
3. "Square Over Square: What Area Overlaps? | AMC 8 Geometry" + thumb "Find the Shaded Part"
4. "Beto's Tilted Square: How Much Overlaps? | AMC 8 Geometry" + thumb "Inside Both Squares?"
5. "Where Two Squares Overlap: Find the Area | AMC 8 Geometry" + thumb "One Is Tilted!"
#1 beats #2: "Two Squares, One Tilted" reads as a picture in 4 words and carries the search words "squares", "tilted",
"overlap area"; #2's "6×6 Grid" is less of a hook.
Query test: "AMC 8 overlapping squares area", "tilted square overlap area", "area inside both squares grid": key words
(squares, tilted, overlap, area, AMC 8, geometry) are in the title / description line 1.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 8 Practice". Hook "How Much Shaded?" at 96 px (dark text, "Shaded?" in primary green). The main figure big on the
right half: grid, the big square, the violet tilted square, the green shading, no coordinates, no numbers, no answer.
