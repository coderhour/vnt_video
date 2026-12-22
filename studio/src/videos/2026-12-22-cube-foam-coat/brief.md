# Builder brief: 2026-12-22-cube-foam-coat

Question `amc_practice_amc10_geometry_template:c5-144` (AMC 10, level 4). Answer **E, 32 + 22π/3** (≈ 55.04):
cube 8 + six 2×2×1 slabs 24 + twelve quarter cylinders (r 1, length 2) = 3 cylinders = 6π + eight eighth-balls = one ball 4π/3.
Variant (4×2×1 box, within 1): **36 + 25π/3** (8 + 28 + 7π + 4π/3). `verify.py` (exact pieces + numeric grid volumes,
also of every stage of Solution 2) and `narration.json` (60 lines) are the contract. Hook pattern: real-world setup (as assigned).
Sign-off: "See you at the next one!" (`SignOff text="See you at the next one!"`). Title: "Every Point Within 1 of a Cube: Volume? | AMC 10 Geometry".
**Thumb hook: "Think It's 32?"** (32 in red).

Choices (KaTeX, `\dfrac`): A `8+\dfrac{22\pi}{3}`, B `32`, C `32+\dfrac{4\pi}{3}`, D `32+6\pi`, E `32+\dfrac{22\pi}{3}`.

## Global rules
- Never mark E / show `22π/3` as a total before `sol1-total` line 3 ("…pi parts make twenty-two pi over three"); the green
  answer reveal + chime goes at the END of `sol1-total` line 4. In Solution 2 never show the running total before `sol2-sum`.
- Thumb, intro, question, pause cards: no answer, no piece volumes.
- Colours, used consistently in every scene: cube = Vantee green `#0cc281` (solid, 0.85 opacity); face slabs = light blue
  `#5aa9ff`; edge quarter cylinders = purple `#7b61ff`; corner eighth-balls = orange `#ff9f1c`. Traps red `#ef4343`.
- "Coat" / "foam" = the whole solid minus the cube. Never draw the coat as a sharp 4×4×4 box (that's the trap); the only time
  a sharp-edged coat appears is the B trap card, in red, crossed.

## 3D drawing (one projection for the whole video)
Cube = [-1,1]³, solid = points within 1 → fits in [-2,2]³. Oblique-isometric projection, s = 95 px/unit, centre (640, 450):
`X = 640 + 95·0.866·(x − y)`, `Y = 450 + 95·(0.5·(x + y) − z)` (z up). Extent: X 311..969, Y 70..830 (stage stays above 860).
Draw the cube with hidden edges dashed. The coat outline = silhouette of the rounded cube: easiest as the convex hull of the
projected surface samples (sample the solid's boundary: for each sign pattern, slab faces at distance 1, quarter-cylinder arcs,
sphere caps; hull of the projected points). Draw the face/edge/corner pieces as separate translucent meshes only when
introduced, and keep at most ~3 translucent layers on screen at once (fade the earlier pieces to 0.25 when showing new ones).
Right panel x ≥ 1080 for equation rows (≥ 48 px math, one idea per row, end before x ≈ 1880).

## Scenes
- **intro** (L0–1): from frame 0, a green cube with a soft translucent rounded coat (the full solid's silhouette) and a small
  toy-block feel (letters/stripe on the cube optional). L0: coat grows outward from the cube surface (thickness tween 0→1;
  allowed: it's a story, not a counting state). L1: "?" next to "Volume" pill. No numbers.
- **question** (L0–3): full question card (prompt + all five choices A–E) by L1 (~8 s). L1: label one cube edge "2".
  L2: pick a point P outside the cube, draw a dashed segment of length 1 to its nearest cube point (label "≤ 1").
- **asked**: L0 highlight "edge length 2" and "at most 1 unit"; L1 two sample points: one inside the coat (green ✓), one
  farther out (red ✗, segment > 1); L2 goal pill "Volume = cube + coat".
- **try1**: pause card, `<Countdown seconds={5}>`, question + choices still visible.
- **sol1-faces**: L1 top face highlighted, point above it with a vertical dashed drop to the face. L2 blue slab 2×2×1 on top
  (labels 2, 2, 1). L3 all six slabs appear one by one (×6 counter, not all at once), row `6 × (2·2·1) = 24`.
- **sol1-edges**: L0 point beside the front vertical edge (x>1, y>1), dashed segment to the edge. L2 switch to the END-ON 2D
  view (looking down the z-axis): square [-1,1]² (green) with the two blue slab strips touching the corner at (1,1), and the
  quarter circle of radius 1 centred at (1,1) filling the square notch between them (purple); mark the 90° angle at (1,1).
  2D view: 1 unit = 110 px, centre (640, 450). Show the full rounded square here (all four strips + four quarter circles), but
  highlight only the one corner. L3 back to 3D: one purple quarter cylinder along that edge, labels "r = 1", "length 2".
- **sol1-edgesum**: L0 slide the quarter cylinder onto all 12 edges one by one (×12 counter, ghosts). L1 four quarters fly
  together into one full cylinder; three cylinders side by side. L2 row `π · 1² · 2 = 2π`. L3 row `3 × 2π = 6π`.
- **sol1-corners**: L0 point beyond a corner (x,y,z > 1), dashed segment to the corner. L1 orange eighth-ball at that corner,
  three square walls (the cube's corner) marked. L2 eight eighths fly together into one ball. L3 row `\dfrac{4}{3}\pi\cdot1^3=\dfrac{4\pi}{3}`.
- **sol1-total**: rows build: L0 `8 + 24`; L1 `= 32`; L2 `6\pi = \dfrac{18\pi}{3}`, `\dfrac{18\pi}{3}+\dfrac{4\pi}{3}=\dfrac{22\pi}{3}`;
  L3 `32+\dfrac{22\pi}{3}` boxed, choice E turns green, chime at line end. Figure: all pieces assembled in their colours.
- **sol2-idea**: L0 cube shrinks to a point. L1 orange ball r = 1, row `\dfrac{4\pi}{3}`. L2 three axis arrows x, y, z.
- **sol2-x**: L0 vertical cut plane through the ball's centre (perpendicular to x), halves slide apart 2 units along x.
  L1 the gap fills with a purple cylinder; its end face (disk) highlighted. L2 row `\pi \times 2 = 2\pi`.
  Result = capsule (cylinder length 2 + two half-balls).
- **sol2-y**: L0 cut the capsule lengthwise (plane perpendicular to y through the centre), pull apart 2 along y.
  L1 show the cut face flat in 2D: two half-disks r = 1 with a 2×2 square between them (a stadium, 4 wide × 2 tall).
  L2 row `(\pi + 4)\times 2 = 2\pi + 8`. Result = a flat pillow: 2 units thick in z, its top view a rounded square.
- **sol2-z**: L0 cut flat across the middle (plane perpendicular to z), pull apart 2 along z. L1 cut face in 2D = the rounded
  square: middle 2×2 square (green), four 2×1 strips (blue), four quarter circles (purple) (same 2D picture as sol1-edges L2).
  L2 row `(4 + 8 + \pi)\times 2 = 24 + 2\pi`. Result = the full coated cube (same silhouette as the intro).
- **sol2-sum**: L0 list: ball `4π/3`, gaps `2π`, `8 + 2π`, `24 + 2π`. L1 `8 + 24 = 32` (highlight the plain numbers).
  L2 `3 × 2π + 4π/3 = 22π/3`. L3 `32 + 22π/3` boxed, E green again (no second chime needed).
- **traps** (one card per choice, value + what's missing, red):
  A `8 + 22π/3 ≈ 31.0`: the cube + edges + corners, no slabs; show it under the line "cube + slabs = 32" (it's smaller: impossible).
  B `32` = cube + slabs only: draw the "plus-sign" shape (cube with six square slabs, sharp notches) in red; L2 a point in the
  notch beside an edge within 1 unit of the edge (dashed segment, ≤ 1) that this shape misses.
  C `32 + 4π/3`: missing the 6π edge cylinders. D `32 + 6π`: missing the ball 4π/3. (Each card: the sum written out, the
  missing piece shown greyed/crossed in its colour.)
- **var-q**: box 4×2×1 = [-2,2]×[-1,1]×[-0.5,0.5] in the same projection with s = 80 (the coat [-3,3]×[-2,2]×[-1.5,1.5] then spans
  X 294..986, Y 130..770), side labels 4, 2, 1. Question text on the right. No coat volume shown.
- **var-pause**: pause card, `<Countdown seconds={5}>`, box still visible.
- **var-sol**: L0 rows `4·2·1 = 8`, `2(8 + 4 + 2) = 28`. L1 `π(4 + 2 + 1) = 7π` (the three edge groups highlighted in turn).
  L2 `\dfrac{4\pi}{3}`. L3 `36 + \dfrac{25\pi}{3}` boxed (8 + 28 = 36; 7π = 21π/3, + 4π/3 = 25π/3 as a small side row).
- **recap**: L0 three icons in colour: slab (faces), quarter cylinder (edges), one ball (corners). L1 `<SignOff start={at(recap, 1, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook 96 px: "Think It's **32**?" (32 in red). Figure, big, right half: the green cube inside the translucent coat with the
rounded edges/corners visible (purple edges, orange corners faint), plus a faint dashed sharp 4×4×4 box outline around it in
red. No answer, no 22π/3, no choices.
