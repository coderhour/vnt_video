# Build brief: 2026-11-30-twisted-cube-rectangles

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c2-038` (difficulty 5). Answer **288** (choice D,
index 3). Variant (3×3×2 block, 18 dots) answer **96**. App-first: `meta.json` has `"mp4": "pending"` (description has a
`CHAPTERS` placeholder line: replace it with the tts.py chapter list).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860. 3D cube figure in the left half, insets and rows on a
right panel (x 980-1880). Numbers/labels >= 48 px.

Bank prompt (verbatim on the question card): "The \(27\) points \((x,y,z)\) with each of \(x\), \(y\), \(z\) equal to \(0\), \(1\)
or \(2\) are marked. How many rectangles, including squares, have all four vertices among the marked points? The sides do not
have to be parallel to an axis." Choices A-E: 54, 81, 234, 288, 342.

Hook pattern: **trap-first** (assigned; fits: 81 = only the axis-parallel rectangles is the bank's most tempting wrong choice).
Sign-off "Keep exploring!" -> `<SignOff start={at(recap, 2, 0.1)} text="Keep exploring!" />`.
Title "Rectangles in a 3×3×3 Grid? It's Not 81 | AMC 10 Geometry"; **thumb hook "Spot the Twisted Ones"** (no shared words).

Only one complete kid-level solution is used (sort by sides, 3 groups = 3 chapters). The second method considered (count by the
rectangle's centre: equal diagonals sharing a midpoint) needs 7 centre types and does not fit in 7 minutes.

## The 3D dot cube (one projection everywhere, checked in verify.py: min dot gap 82 px, nothing overlaps)
`proj(x, y, z) = (160 + 170x + 75y, 800 - 45y - 170z)`; x = left->right, y = depth (goes back, up-right), z = up.
Dots r = 11 px, `#333` at 70 % (back dots y=2 a bit lighter for depth). Draw the 12 big-cube edges thin grey (`#bbb`), and the
grid lines faint (`#e4e4e4`), so "straight = along a grid line" is visible. Corners: (0,0,0) (160,800), (2,0,0) (500,800),
(2,2,0) (650,710), (0,2,0) (310,710), (0,0,2) (160,460), (2,2,2) (650,370).
Optional: a very slow yaw wobble (+-6 deg) during g3 only, to help depth; if used, keep it a true 3D rotation of the same points
and stop it while a rectangle is being counted. Never tween a rectangle's corners between dots (step dot to dot).

Example rectangles (all checked rectangles in verify.py), screen coords from proj:
- G1 "front wall": (0,0,0) (2,0,0) (2,0,1) (0,0,1) -> (160,800) (500,800) (500,630) (160,630). Green `#0cc281`.
- G2 "knight slice": (0,0,0) (0,2,1) (2,2,1) (2,0,0) -> (160,800) (310,540) (650,540) (500,800). Purple `#7b61ff`.
- G3 tilted square (climb 0): (1,0,0) (2,1,0) (1,2,0) (0,1,0) -> (330,800) (575,755) (480,710) (235,755).
- G3 climb one: (0,1,0) (1,2,0) (2,1,1) (1,0,1) -> (235,755) (480,710) (575,585) (330,630).
- G3 climb two: (0,1,0) (1,2,0) (2,1,2) (1,0,2) -> (235,755) (480,710) (575,415) (330,460).
G3 colour: orange-ish accent is not in the palette -> use secondary purple fill 20 % with a bold purple outline, and mark the flat
short-diagonal side (0,1,0)-(1,2,0) in green on every G3 example. 3D rectangles project as parallelograms: that's expected; put a
small right-angle mark (drawn in 3D, i.e. projected) at one corner of every example so the kid reads "rectangle".

Right-panel inset: a top-view 3×3 dot grid ("a layer"), dots at (1180 + 130a, 260 + 130b), a,b in {0,1,2} (y down on screen),
dot r 12. Rows/cards below it from y ~ 600, or to its right (x >= 1500).

## Global rules
- Never show 288 before `total` L1 (only the choice row). Never show 45 / 162 before their own lines. 243 only in traps L6.
- Pre-pause scenes show only the cube and at most the intro rectangles; no group labels, no counts.
- Variant: never show 96, 36, 54, 6 before variant-answer; variant / try2 show the 3×3×2 block only.

## Scenes
**intro** (chapter "The question"): cube of dots on the left from frame 0. L1: the G1 front-wall rectangle drawn (green) with a red
tag "81?" at about (720, 300) on the right of the cube, struck through in red at "It's wrong". L2: the G2 knight-slice rectangle
appears ("lean", purple), then the G3 climb-one rectangle ("twist") replaces it. Rectangles fade by the end of L2.

**question**: question card (prompt in KaTeX + choice row A-E) on the right panel by L1 (~8 s). L1 pulse the three coordinate axes
as short arrows outside the cube with labels x (right, label at ~(540, 850)), y (back, along the left-bottom edge (160,800)->(310,710),
label at ~(205, 715), left of that edge), z (up, label at ~(120, 440)), and tags "0 1 2" along the x edge under the dots (x = 160, 330, 500 at y 845).
L2 pulse all 27 dots. L3 flash the G3 climb-one rectangle with "not parallel to an axis" tag. L4/L5 pulse choices as read.
L6 ("Hi, I'm Vantee.") nothing new.

**asked**: L1 tag "3 × 3 × 3 = 27 dots". L2 the G2 and G3 climb-one rectangles flash in turn with a tag "tilted ones count".

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question card + cube visible.

**sort** (chapter "Sort by the sides"): L1 card on the right with three empty slots "Group 1 / Group 2 / Group 3".
L2 highlight one grid line (e.g. the edge (0,0,0)-(2,0,0)) in green: "straight = along a grid line"; then a slanted segment
(0,0,0)-(0,2,1) in red-dashed: "slanted". L3 slots fill with labels: "2 straight sides", "1 straight side", "0 straight sides",
each with a tiny icon (G1 front wall, G2 knight slice, G3 climb one).

**g1** (chapter "Group 1: both sides straight"): L1 G1 front-wall rectangle on the cube; then the whole front layer (y = 0) lights up.
L2 the 9 layers flash one family at a time: 3 floor-type layers (z = 0,1,2), 3 front-type (y = 0,1,2), 3 side-type (x = 0,1,2);
counter "3 ways × 3 layers". L3 right-panel inset 3×3 grid: two of three columns highlighted + two of three rows -> one rectangle;
slide ONE rectangle through its 9 spots (step, ghosts, ×n counter to 9). Row `\binom{3}{2}\times\binom{3}{2} = 3 \times 3 = 9`
(or "3 × 3 = 9"). L4 row `3 \times 3 \times 9 = 81`, Group 1 slot shows 81.

**g2** (chapter "Group 2: one straight side"): L1 G2 knight-slice rectangle; its straight sides (0,0,0)-(2,0,0) and
(0,2,1)-(2,2,1) green, labelled "left to right". L2 right-angle mark at (0,0,0) (projected); the slanted side (0,0,0)-(0,2,1)
pulses. L3 the slice x = 0 (9 dots) lights up; the inset shows that slice as a 3×3 grid (columns = y, rows = z) with the segment
(0,0)-(2,1) drawn: a knight move. L4 inset: "how many slanted?". L5 rows `\binom{9}{2} = 36` pairs, `36 - 18 = 18`; on the inset
flash the 18 row/column pairs as straight grey lines (3 rows × 3 + 3 columns × 3), then the 18 slanted ones in purple, step by step
or in 3 batches by type: 8 short diagonals, 8 knight moves, 2 corner-to-corner (batch labels; these types are reused in g3-count L2).
L6 on the cube copy the slanted segment from slice x = 0 to x = 2 (and show the 3 slice pairs {0,1},{0,2},{1,2} in turn, counter
×3). L7 three arrows for the straight direction (x, y, z), counter ×3. L8 row `18 \times 3 \times 3 = 162`, Group 2 slot = 162.

**g3-flat** (chapter "Group 3: the twisted ones"): L1 G3 climb-one rectangle on the cube; label "no straight side".
L2 its bounding box (dashed) = 2 × 2 × 1 drawn around it, with tags on each box edge; card `|step_1| + |step_2| \le 2` in each
direction, stated in words: "each direction: side 1 + side 2 ≤ 2 steps".
L3 card "both sides slant all 3 ways?". L4 inset: a small unit cube with two of its long diagonals from one corner region:
demo from verify.py: A = (0,1,1), u = (1,1,1), v = (1,-1,-1): on the big cube A (235,585), A+u (480,370), A+v (330,800),
A+u+v (575,585). Draw the two sides only (dashed red) and the would-be diagonal A -> A+u+v. Tags "√3" on each side.
L5 row `3 + 3 = 6` ("Pythagoras: diagonal² = 6"). L6 row: step sum `(1,1,1)+(1,-1,-1) = (2,0,0)` with entries marked "0 or 2",
then `\text{diagonal}^2 \in \{0, 4, 8, 12\}` -> "multiple of 4 ≠ 6", red cross on the would-be rectangle.
L7 clear it; the G3 climb-one rectangle again, its flat side (0,1,0)-(1,2,0) green; the floor layer z = 0 tints lightly: "floor".

**g3-count**: L1 inset top view (floor 3×3): the flat side as a short diagonal; the other side's shadow drawn (dashed) at a right
angle to it, with a right-angle mark. On the cube, drop the shadow of the side (1,2,0)->(2,1,1) to the floor: (1,2,0)->(2,1,0).
L2 inset: a knight-move side (0,0)-(1,2) with its perpendicular shadow (2,-1) sticking out of the grid (red, "3 steps!");
then a corner-to-corner side (0,0)-(2,2) with its perpendicular (1,-1) needing 3 columns (red). Red crosses.
L3 back to the short diagonal (green) of one little square; tag "short diagonal".
L4 the other side: shadow = the other diagonal direction (dashed), plus a vertical arrow "climb 0 / 1 / 2".
L5 climb 0: G3 tilted square on the cube floor (one per 3×3 layer, also on the inset as the diamond (1,0)(2,1)(1,2)(0,1));
row `9 \times 1 = 9`.
L6 climb 1: G3 climb-one rectangle with its 2×2×1 slab box (z 0..1) dashed; then flash the 6 slabs (2 per direction × 3).
L7 inset: four corner squares of the floor; bottom side in the NW-type corner square, top side (drawn lighter) in the opposite
corner square. Step through the 4 corner choices (counter ×4). Make clear each choice forces the diagonal and the top.
L8 row `6 \times 4 = 24`.
L9 climb 2: G3 climb-two rectangle (spans the whole cube); three "up" arrows (x, y, z), row `3 \times 4 = 12`.
L10 row `9 + 24 + 12 = 45`, Group 3 slot = 45.

**total**: the three slots in a row: 81 + 162 + 45 = 288; boxed 288 in green, choice D ticks; chime at END of L1.

**traps** (chapter "Common traps"): a red trap card per choice on the right, cube on the left.
L1 card B "81": Group 1 slot pulses; "only straight ones".
L2 card A "54": "only squares". L3 working `36 + 9 + 9 = 54`: on the cube show one small 1×1 square (e.g. (0,0,0)(1,0,0)(1,0,1)(0,0,1)),
one 2×2 square (front face), one tilted square (G3 climb-0 diamond) with tags "36", "9", "9".
L4 card C "234": `288 - 54 = 234`, then a green note "squares count!".
L5 card E "342": `288 + 54 = 342` "squares twice".
L6 grey card (not a choice): `81 + 162 = 243` "forgot Group 3" with a struck-out G3 icon.

**variant** (chapter "Your turn: a 3 by 3 by 2 block"): the 3×3×2 block (z in {0,1}) with the same proj; dots at proj(x,y,z), z ≤ 1
(y range 540-800). Card "3 × 3 × 2 = 18 dots. How many rectangles?".

**try2** (pause, hold 5): `<Countdown seconds={5}>`, block + card visible.

**variant-answer** (chapter "Variant: the answer"): L1 rows `2 \times 9 = 18` (floor layers z = 0, 1) and `6 \times 3 = 18` (walls:
x = 0,1,2 and y = 0,1,2, each a 3 by 2 grid holding 3 rectangles), `18 + 18 = 36`.
L2 a slanted floor segment copied to the top layer; row `18 \times 1 = 18`.
L3 a wall (3 by 2 dots) inset with its 6 slanted segments; row `6 \times 3 \times 2 = 36`, then `18 + 36 = 54`.
L4 two floor diamonds + the 4 climb-one ones in the single slab; row `2 + 4 = 6`.
L5 row `36 + 54 + 6 = 96` boxed; chime at END of L5.

**recap** (chapter "Recap"): L1 key card with the three groups and their icons ("both straight / one straight / none -> count each").
L2 G3 icon with its short diagonal side in green: "every twisted one has a short diagonal side". L3 SignOff "Keep exploring!".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook **"Spot the Twisted Ones"** at 96 px ("Twisted" in purple `#7b61ff`). Figure: the 3×3×3 dot cube, big,
on the right half, with ONE twisted rectangle (G3 climb-two: (0,1,0) (1,2,0) (2,1,2) (1,0,2)) filled purple 25 % with a bold outline,
and its right-angle mark. No count, no 288, no choice row, no captions.
