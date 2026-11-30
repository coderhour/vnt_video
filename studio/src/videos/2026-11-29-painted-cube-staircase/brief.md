# Build brief: 2026-11-29-painted-cube-staircase

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-921` (difficulty 5). Answer **11** (choice D, index 3).
Variant (columns 1, 2, 3, 4, 5, still 3 wide, bottom painted) answer **16**.
`narration.json` (50 lines) and `verify.py` (`python3 verify.py` passes) are the contract: don't change maths or meaning (reword
only for TTS, and list every reworded line). `caption_digits` is on, plus a `captions` map for lines whose lone "one"/"zero" must
show as digits. Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080
frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A staircase is glued together from unit cubes. Seen from the side it has columns of
\(1\), \(2\), \(3\) and \(4\) cubes, and it is \(3\) cubes wide. It is dipped in paint, so every outside face, including the bottom,
is painted. Then it is taken apart. How many cubes have paint on exactly two faces?"
Choices (letters fixed): A 3, B 8, C 9, D 11, E 12.

Hook pattern: **real-world setup with a person** ("Noah dips a cube staircase in paint. How many cubes get exactly two painted
faces?"). No size claim, no method named (no "slice"/"layer" before the pause), no choice ruled out.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s**: both appear at the start of `question` L1 ("Hi, I'm Vantee.",
  ~5 s), the figure stays visible beside them.
- Never show 11, a ✓ on D, or a running total that reaches 11 before `sol1-total` L2. A slice tally may show "3" after
  `sol1-middle` L11, "4" after `sol1-outer` L4/L5; "3 + 4 + 4" lands on `sol1-total` L1, "= 11" on L2.
- Never show the variant's 16, "4 in the middle" or "6 each" before `variant-answer`. The variant and try2 cards show only the
  variant question and its figure (no choices, no counts).
- Pre-pause scenes (intro, question, asked, try1) never show per-cube counts, colour cubes by paint count, split the staircase
  into slices, or show a side-view map. The paint dip is fine.
- Shown == said: each line's numbers are the full set of NEW numbers on screen in that line (listed per line below).
- Colours: paint = Vantee purple `#7b61ff` tint on painted faces; unpainted/glued = greys (top `#f2f2f2`, front `#d9d9d9`,
  side `#bfbfbf`); cubes with exactly two painted faces = success green `#21c45d` (highlight only from the pause onward);
  red `#ef4343` ONLY on trap cards.
- Numbers and labels ≥ 48 px. Captions use digits.
- Answer reveals (`sol1-total` L2, `variant-answer` L5): chime at the END of the line, one strong motion beat.

## Directions (narration words must match the screen)
- The stairs climb **left → right**: column 1 (1 cube) on the far left, column 4 (4 cubes, "the tall column") on the far right.
- "Front" slice = the one facing the camera; "back" = the far one; "middle" between. Depth recedes **up-left**.
- In the side view (2-D map) "left/right/top/bottom" are screen left/right/up/down. "Row" = height level (row 1 = bottom).

## The figure
Cube coordinates: x = column 0..3 (heights 1, 2, 3, 4), y = slice 0..2 (0 = front, 2 = back), z = row 0..3.
Oblique projection of lattice point (x, y, z), unit u:
`P(x, y, z) = (X0 + u·x − 0.5·u·y,  Y0 − u·z − 0.4·u·y)`. Full-stage figure: u = 110, X0 ≈ 720, Y0 ≈ 760 (spans 605 × 572 px);
next to a panel u ≈ 80.
Visible faces in this view: every **front** face of the y = 0 slice (the staircase profile), the **top** of each column (treads,
across all 3 slices) and the **left** faces (column 1's left wall, and each riser: the left face of column x+1 for row x+1).
Right faces, the back slice's back faces and the bottom are hidden. Draw back-to-front: y = 2 → 0, within a slice x = 3 → 0,
z ascending (or just draw the visible faces).
- Hidden paint (bottom, back): show it once with the dip animation (the whole staircase lowers into a purple paint tray and comes
  out with a purple rim on the bottom edges) plus a small tag "bottom: painted too".
- No lengths are labelled anywhere: the figure is counted, not measured, so there is no scale/ruler issue. Draw the cubes true
  (equal cubes). Exactly one dimension set: heights 1–4, width 3 (variant: heights 1–5).

**Side view map** (the main teaching tool, Solutions 1 and 2): the 10-square staircase profile, cell 110 px, centred around
x ≈ 1300, bottom at y ≈ 800, columns left → right heights 1, 2, 3, 4. Each square gets a number written in it as it's said.
Open sides are shown as thick purple edges on that square (paint), glued sides as thin grey lines.
Open-side values (x, row): (1,1)=3; (2,1)=1; (3,1)=1; (4,1)=2; (2,2)=2; (3,2)=0; (4,2)=1; (3,3)=2; (4,3)=1; (4,4)=3
(columns and rows 1-based here; verified in verify.py `OPEN`).

Exploded slices: the three slices pull apart along the depth axis (front slides down-right ~0.8u, back up-left ~0.8u), each
labelled "front", "middle", "back", each "10 cubes".

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the grey staircase, big, centre stage. A small "Noah" name tag/brush icon. On "dips", the staircase lowers into a
purple paint tray and rises painted (all visible faces purple tint). A tag "exactly 2 faces?" floats over it on "How many cubes". Numbers: 2.
No choices yet (they come at the start of `question`).

### question, 4 lines
Figure moves left (u ≈ 80, X0 ≈ 380). Right side: the full prompt card (KaTeX for numbers) and below it the A–E choice row
(A 3, B 8, C 9, D 11, E 12) — both appear on L1.
- L1 "Hi, I'm Vantee.": card + choices appear. Numbers: (the card's own 1, 2, 3, 4, 3 and choices; nothing else).
- L2: highlight "columns of 1, 2, 3 and 4 cubes"; on the figure, small labels 1, 2, 3, 4 above each column. Numbers: 8 (in "AMC 8"), 1, 2, 3, 4.
- L3: highlight "3 cubes wide" + a depth bracket "3" along the receding edge; highlight "including the bottom" + the bottom rim
  flashes purple. Numbers: 3.
- L4: highlight "exactly two faces"; the choice chips pulse in order as read. Numbers: 2, 3, 8, 9, 11, 12.

### asked, 2 lines
Right panel "What we know".
- L1: row `1 + 2 + 3 + 4 = 10`, then `10 × 3 = 30 cubes`. Numbers: 1, 2, 3, 4, 10, 3, 30.
- L2: one big single cube icon: one face with a neighbour cube glued on (grey, "glued: no paint"), one face open (purple,
  "open: painted"). Goal chip "exactly 2 painted faces". Numbers: 2.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + figure + choices visible, calm.

### sol1-slices (chapter "Solution 1: slice by slice"), 2 lines
- L1: the staircase splits into its three slices (exploded view, labels "front", "middle", "back"); a bread-knife swish. Numbers: 3.
- L2: a "10 cubes" tag on each slice; a "twins" link (=) between front and back. Numbers: 10.

### sol1-middle, 11 lines
Middle slice highlighted in the exploded view (front and back dim), then the side-view map appears on the right as the middle
slice's face-on view. A one-cube inset shows front and back faces greyed ("glued").
- L1: arrows from the front and back slices into the middle one. No numbers.
- L2: inset cube: front/back faces grey with "clean", left/right/top/bottom outlined. No numbers.
- L3: side-view map appears (empty squares); legend "thick purple edge = open = paint". No numbers.
- L4: square (1,1): thick left, top, bottom edges; write **3**. Numbers: 3.
- L5: squares (2,1), (3,1): thick bottom edge only; write **1** in each. Numbers: 2 (two cubes), 1.
- L6: square (4,1): thick right + bottom; write **2**, square turns green. Numbers: 2.
- L7: square (2,2): thick left + top; **2**, green. Then (3,2): no thick edge; **0**. Numbers: 2, 0.
- L8: square (4,2): thick right; **1**. Numbers: 1.
- L9: square (3,3): thick left + top; **2**, green. Then (4,3): thick right; **1**. Numbers: 2, 1.
- L10: square (4,4): thick left, top, right; **3**. Numbers: 3.
- L11: the three green squares pulse; tally chip "middle: 3". Numbers: 3, 2.

### sol1-outer, 5 lines
Front slice highlighted in the exploded view. The map stays; a second label row under it: "front slice = map + 1".
- L1: inset cube: back face grey "glued", front face purple "open". No numbers.
- L2: label "+1 (front face)" next to the map. Numbers: 1.
- L3: the goal "2 = 1 + 1"; every square with **1** glows. Numbers: 2, 1.
- L4: the four 1-squares (2,1), (3,1), (4,2), (4,3) turn green with a small "+1 → 2" each; on the front slice of the 3-D
  figure the same four cubes turn green. Tally chip "front: 4". Numbers: 2 (middle two), 2, 4.
- L5: the back slice's same four cubes turn green (mirror), tally "back: 4". Numbers: 4.
(Middle-slice greens: (4,1), (2,2), (3,3) on the map, i.e. cubes x=3 z=0, x=1 z=1, x=2 z=2 in slice y=1.)

### sol1-total, 2 lines
- L1: row `3 + 4 + 4` built from the three tally chips (they fly in). Numbers: 3, 4, 4.
- L2: `= 11`; choice D chip turns green with ✓; the 11 green cubes pulse on the 3-D figure (exploded). Chime at line end. Numbers: 11.

### sol2 (chapter "Solution 2: count the glue"), 6 lines
Map again, but the squares now show **neighbour counts** (side-view neighbours) instead of open sides.
- L1: one cube icon with its 6 faces; row `6 − 2 = 4 glued`. Numbers: 6, 2, 4.
- L2: middle cube: front + back glued (2), row `2 + 2 = 4` ("needs 2 side-view neighbours"). Numbers: 2.
- L3: front/back cube: one depth neighbour, row `1 + 3 = 4` ("needs 3"). Numbers: 3.
- L4: write neighbour counts in all 10 squares at once in a quick sweep: (1,1)=1, (2,1)=3, (3,1)=3, (4,1)=2, (2,2)=2, (3,2)=4,
  (4,2)=3, (3,3)=2, (4,3)=3, (4,4)=1. Circle the three 2s (green) then the four 3s (purple). Numbers: 3, 2, 4, 3 (+ the map values).
- L5: row `3 + 4 + 4 = 11`. Numbers: 3, 4, 11.
- L6: "When to use it" pill: "matching slices → one side view does all the work". No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its choice letter and value; voiced card full opacity, others dimmed.
- L1 (A 3): middle slice alone highlighted; front/back slices fade in with a "forgot these!" tag. Numbers: 3.
- L2 (B 8): `4 + 4 = 8`, middle slice faded with a "skipped!" tag. Numbers: 8, 2, 4.
- L3 (C 9): "if the bottom stayed dry" card: the paint tray drains, the bottom rim goes grey, a counter shows 9; then the
  rim turns purple again and the 9 is struck (it's a trap count). Numbers: 9.
- L4 (E 12): `11 + 1 = 12`, the top cube of the middle slice (map square (4,4)) marked "2?" in red. Numbers: 12, 2.
- L5: square (4,4) shows thick left, top, right edges and its **3**; "3, not 2". Numbers: 3, 2.

### variant (chapter "Your turn: five columns"), 2 lines
New grey staircase heights 1–5, 3 wide (u ≈ 95 so it fits), centre. L1: column labels 1–5 and depth bracket 3. L2: dip in paint
(bottom rim too), question chip "exactly 2 painted faces?". Numbers L1: 1, 2, 3, 4, 5, 3. L2: 2.

### try2 (pause, hold 5)
PauseCard over the variant figure. Countdown 5.

### variant-answer (chapter "Five columns: the answer"), 5 lines
Side-view map of the 15-square profile (cell 90 px).
- L1: tops of columns 2, 3, 4 get thick left + top edges and **2**, green. Numbers: 2, 3, 4, 3.
- L2: bottom of column 5 (right + bottom) **2**, green; tally "middle: 4". Numbers: 4.
- L3: the 1-squares: bottom row columns 2–4 and column 5 rows 2–4; write **1** in each, green with "+1"; tally "6 each".
  Numbers: 1, 3, 6.
- L4: row `4 + 6 + 6`. Numbers: 4, 6, 6.
- L5: `= 16` big green badge, chime at line end. Numbers: 16.

### recap (chapter "Recap"), 3 lines
- L1: card "Slice the shape. Mark each cube's open sides on one side view." No numbers.
- L2: card "Middle cubes: the map's count. Outer cubes: +1 (front or back face)." Numbers: 1.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy painting!" />`.

## Titles (5 title + thumb pairs)
1. `Painted Staircase: How Many 2-Face Cubes? | AMC 8 Geometry` (58) + thumb **"Just Two Sides?"** ← picked
2. `Cube Staircase in Paint: Exactly 2 Faces? | AMC 8 Geometry` (58) + "Dip It, Split It"
3. `Dip a Staircase in Paint: 2-Face Cubes? | AMC 8 Geometry` (56) + "Count the Paint"
4. `Painted Cube Staircase: Who Gets 2 Faces? | AMC 8 Geometry` (58) + "Bottom Too!"
5. `30-Cube Staircase, Dipped: 2 Faces Painted? | AMC 8 Geometry` (60) + "Pull It Apart?"
Pick 1: "painted" + "staircase" + "cubes" are the searched words ("AMC 8 painted cubes", "painted staircase cubes problem"), and
the hook asks the exact question; 2 reads flatter and drops "painted". Thumb 4 would point at the 9 trap.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Just Two Sides?"**. Figure: the painted 3-D staircase (purple tint), big, with a single
cube pulled out of it, floating, two faces painted and "?" on it. Never 11, no counts, no choice row, no slice map.

## meta.json
Written at `videos/2026-11-29-painted-cube-staircase/meta.json` (builder adds chapters to the description).

## Orchestrator override
Thumb hook = "Pull It Apart?" (not "Just Two Sides?", which repeats the title).
