# Builder brief: 2026-12-15-octahedron-level-slice

Question `amc_practice_amc10_geometry_template:c5-111` (AMC 10, level 5). Answer **13√3 (choice D)**. Variant (edge 8, ratio 3:1) answer **22√3**.
App-first: meta.json has `"mp4": "pending"`; do NOT render video.mp4 (user: no mp4 yet, only for the vnt repo).
No bank figure: the octahedron is drawn from the coordinates below.
`verify.py` checks everything: the brute-force cross-section (plane x+y+z = k against |x|+|y|+|z| ≤ 3√2), sides 4,2,4,2,4,2 and
120° corners, the hanging/standing faces in the "rest it on a face" picture, 16√3 − 3√3, the other extension (25√3 − 12√3),
the side-2 tile count by rows (5, 5, 3), every slice ≥ face area, every trap value, the variant (sides 6 and 2, 25√3 − 3√3, tile rows 7,7,5,3).
`narration.json` = 60 lines. Hook pattern: **surprise** (assigned) — "the level slice is a hexagon, bigger than the faces" (true: the
slice area is 9√3(1 + 2t − 2t²) ≥ 9√3 for every level between the faces; the hook is paid off on traps line 7). Sign-off: "See you at the next one!".
Related (not a duplicate): `2026-11-30-cube-diagonal-slice` also ends with "big equilateral triangle minus three corners", but on a cube
cut perpendicular to its diagonal with coordinates; this one is an octahedron, solved face by face with similar triangles.
Choices on screen (KaTeX, ≥ 48 px, `\dfrac` for E): A `4\sqrt3`, B `6\sqrt3`, C `9\sqrt3`, D `13\sqrt3`, E `\dfrac{27\sqrt3}{2}`.
Colours: hanging faces (edge on the top face, tip at the bottom) secondary purple #7b61ff tint; standing faces (edge on the bottom face,
tip at the top) amber (#f5a524-ish) tint; top face light green, bottom face grey; the slice primary green #0cc281 (35 % tint);
4-sides purple, 2-sides amber (they match the face they lie on); traps red #ef4343; answer success #21c45d.

## Global rules
- Never show 13√3 as a result, light choice D, or show the "16√3 − 3√3" row before sol1-area line 6 (the result appears on line 6,
  choice D lights up on that line, chime at the END of the line).
- Side lengths 4 and 2 appear first on sol1-cut lines 4 and 6 (not on the slice before that). No live area readout anywhere
  (a sliding slice must never show a number: it would pass through 9√3 / 13√3 / 27√3⁄2).
- The intro may show the slice as a hexagon (that IS the hook), but with no numbers, no side lengths.
- The variant shows no 6/2 sides, no big triangle and no 22√3 before `variant-ans`.
- The oblique octahedron is NOT true shape: the slice looks squashed there and its 120° corners do not look 120°. Never put a length
  label for the hexagon's sides, an angle mark or a tile grid on the oblique view; those go on the flat panels (face panel, true-shape hexagon).
- Top = the face the plane is CLOSER to (one third of the way down from the top). Keep that orientation everywhere.
- Spoken decimals: none. No ≈ values needed.

## Figures
**3D model** (verify.py, "rest it on a face"): bottom face B90, B210, B330 at height 0, top face T30, T150, T270 at height 2√6
(the number in each name is the corner's compass angle; the top triangle is turned 180°). Circumradius of a face 2√3, edge 6.
Hanging faces: (T30,T150,B90), (T150,T270,B210), (T270,T30,B330). Standing faces: (B90,B210,T150), (B210,B330,T270), (B330,B90,T30).
Lateral edges (the 6 the slice crosses): B90–T30, B90–T150, B210–T150, B210–T270, B330–T270, B330–T30.

**Oblique octahedron (main stage, 1920×1080, left half)**: view from the front, 28° above level, turned 12°, 64 px/unit:
T30(665,374) T150(289,411) T270(546,545) B90(454,618) B210(335,790) B330(711,752).
Hidden (dashed) edges: B90–B210, B90–B330, B90–T30, B90–T150 (B90 is the hidden back corner). All other 8 edges solid.
Visible faces: top, hanging (T150,T270,B210), hanging (T270,T30,B330), standing (B210,B330,T270). Checked: B90 is ≥ 30 px from every visible edge,
no two vertices coincide.
Slice 1/3 down from the top (on each lateral edge, 2/3 of the way from B to T), in order around:
on B90–T30 (594,455), on B90–T150 (344,480), on B210–T150 (305,537), on B210–T270 (476,627), on B330–T270 (601,614), on B330–T30 (680,500).
Its sides (305,537)–(476,627) [4, hanging face T150-T270-B210], (476,627)–(601,614) [2, standing B210-B330-T270],
(601,614)–(680,500) [4, hanging T270-T30-B330] are on visible faces: solid. The other three ((680,500)–(594,455) [2], (594,455)–(344,480) [4],
(344,480)–(305,537) [2]) are on hidden faces: dashed. Fill the whole hexagon translucent green.
Halfway slice (traps E, ½ of the way): (559,496) (372,515) (312,600) (441,667) (628,649) (688,563).
Variant slice (¼ of the way down, edge-8 octahedron drawn with the SAME coordinates, just relabelled 8): (612,435) (330,463) (301,506) (493,606) (587,597) (676,468).
Right panel for maths rows and flat panels: x 1000–1880, everything above y ≈ 840.

**Face panel (sol1-cut, right side, true shape, 50 px/unit)**: level guides dashed grey: "top level" y = 330, "bottom level" y = 590, cut level y = 417
(drawn across both faces: the same level on both).
Hanging face (purple): top edge (1150,330)–(1450,330), tip (1300,590). Cut (1200,417)–(1400,417), label "4". Small similar triangle below it
(1200,417),(1400,417),(1300,590) shaded, with a height bracket "2/3" beside it and "1/3" above the cut.
Standing face (amber): base (1500,590)–(1800,590), tip (1650,330). Cut (1600,417)–(1700,417), label "2". Small triangle on top (1600,417),(1700,417),(1650,330)
shaded, bracket "1/3".

**True-shape hexagon (sol1-hex, sol1-area, sol2, recap; 50 px/unit)**: big triangle (1240,760) (1640,760) apex (1440,414) (dashed until sol1-area).
Hexagon: (1340,760) → (1540,760) [4] → (1590,673) [2] → (1490,500) [4] → (1390,500) [2] → (1290,673) [4] → (1340,760) [2].
The three 4-sides (bottom, right, left) purple; the three 2-sides amber. Corner triangles (side 2): bottom-left (1240,760),(1340,760),(1290,673);
bottom-right (1540,760),(1640,760),(1590,673); top (1390,500),(1490,500),(1440,414).
Tile grid (sol2): side-2 tiles = 100 px triangles; rows 760–673 (5 tiles), 673–587 (5 tiles), 587–500 (3 tiles).
Variant hexagon (variant-ans, 40 px/unit): big triangle side 10 = 400 px, the same outer triangle (1240,760) (1640,760) (1440,414); corners side 2 = 80 px;
hexagon (1320,760) (1560,760) (1600,691) (1480,483) (1400,483) (1280,691).

## Scenes
- **intro** (L0–1, ≤ 8 s): oblique octahedron from frame 0 (faces lightly tinted). L0: a translucent level plane sweeps down from the top
  face and stops 1/3 of the way down; the hexagon slice fills green. L1: "hexagon!" tag next to the slice; a faint copy of the top face
  appears beside it for size (no numbers). Hold the figure (no SFX).
- **question** (L0–6): question card on the right (prompt verbatim), octahedron left. L0 label one edge "6" (T150–T270, near the middle,
  outside the solid). L1 top and bottom faces outlined (top green, bottom grey), "parallel" tag. L2 the slice plane at 1/3 down, with
  distance brackets on the left side: "d" from the top level, "2d" from the bottom level. L3 underline "area of the cross-section".
  L4–5 choice row A–E (chips light as spoken; L4 A–C, L5 D–E). L6 name line, no new visual.
- **asked** (L0–2): L0 tag "8 faces, all equilateral, edge 6"; faces flash one at a time (quick). L1 bottom face shaded grey "rests here",
  top face green "turned the other way" (small top-view inset at (1450,300): the two triangles overlapping as a six-point star).
  L2 the height bracket split in 3 equal parts, the slice on the first mark: "1/3 down". Goal chip "area = ?".
- **try1**: pause card, octahedron + choices visible, `<Countdown seconds={5}>`.
- **sol1-faces** (L0–3): L0 the six slanted faces pulse in turn. L1 the 3 hanging faces tint purple (only T150-T270-B210 and T270-T30-B330 are visible;
  the hidden one T30-T150-B90 gets a dashed purple outline). L2 the 3 standing faces tint amber (visible: B210-B330-T270; hidden B90-B210-T150 and
  B330-B90-T30 dashed amber outlines). L3 a small ring of 6 chips "down, up, down, up, down, up" in purple/amber.
- **sol1-cut** (L0–6): L0 face panel appears (both faces with the top/bottom level guides). L1 cut level line y = 417 across both, "1/3 down".
  L2 on the hanging face the cut (1200–1400) draws, its top edge highlighted, "∥" marks on both. L3 small triangle below it shaded, bracket "2/3".
  L4 row `\tfrac23 \times 6 = 4`, cut labelled 4. L5 standing face cut (1600–1700) draws, bracket "1/3" from the tip. L6 small top triangle shaded,
  row `\tfrac13 \times 6 = 2`, cut labelled 2.
- **sol1-hex** (L0–2): L0 the slice on the oblique view gets its sides coloured purple/amber in turn (still no numbers on the oblique view);
  the true-shape hexagon builds on the right side by side, labels 4, 2, 4, 2, 4, 2. L1 small inset: the top triangle (green) and bottom triangle
  (grey, turned) with matching ∥ marks on their 3 pairs of parallel edges. L2 each hexagon side gets the matching ∥ mark; all six corners get
  "120°" arcs.
- **sol1-area** (L0–6): L0 the three 4-sides extend (dashed → solid) until they meet. L1 big triangle outlined; three corner triangles shaded amber,
  each labelled 2 on all sides (60° at each). L2 bottom side bracket "2 + 4 + 2 = 8". L3 row `\text{Area} = \dfrac{\sqrt3}{4}s^2`.
  L4 row `\dfrac{\sqrt3}{4}\cdot 64 = 16\sqrt3`. L5 row `\dfrac{\sqrt3}{4}\cdot 4 = \sqrt3` (each corner). L6 row
  `16\sqrt3 - 3\sqrt3 = 13\sqrt3`, corners fade out, hexagon turns success green, Answer badge "D  13√3", chime at the END of the line.
- **sol2** (L0–5): L0 hexagon alone, all side labels 4/2 pulse "multiples of 2". L1 tile grid draws (side-2 triangles, 100 px). L2 one tile highlighted,
  row `\dfrac{\sqrt3}{4}\cdot 4 = \sqrt3`. L3 rows light up and count: "5", "5", "3" beside each row, then "= 13". L4 row `13 \times \sqrt3 = 13\sqrt3`
  + check "same answer". L5 tip card "sides share a unit → count tiles".
- **traps** (L0–7): left: the oblique octahedron; right: trap cards. L0 card C: top face shaded red, `\dfrac{\sqrt3}{4}\cdot 36 = 9\sqrt3`.
  L1 the slice moves up onto the top face (it becomes the triangle), red ✗ "at a face, not 1/3 down", then back. L2 card E: halfway slice
  (coordinates above) in red, `\dfrac{27\sqrt3}{2}`. L3 true-shape regular hexagon side 3 on the card, `6 \times \dfrac{\sqrt3}{4}\cdot 9 = \dfrac{27\sqrt3}{2}`,
  red ✗ "halfway, not 1/3". L4 card B: regular hexagon side 2, `6 \times \sqrt3 = 6\sqrt3`, with our hexagon beside it (sides 4 highlighted), ✗.
  L5 card A: big triangle 8 with corners of side 4 cut (leaves a small triangle), `16\sqrt3 - 3 \cdot 4\sqrt3 = 4\sqrt3`, ✗ "corners have side 2".
  L6 a horizontal strip "level slices": left end "face 9√3", middle "halfway 27√3/2", right end "face 9√3", the area bar never below 9√3.
  L7 A (4√3) and B (6√3) chips drop below the 9√3 line in red; D (13√3) sits above it in green: "13√3 > 9√3".
- **variant** (L0–2): oblique octahedron relabelled edge 8, two faces outlined, the plane drawn 1/4 down with brackets "d" and "3d". Question text.
  No choices.
- **try2**: pause card `<Countdown seconds={5}>`, variant question visible.
- **variant-ans** (L0–4): L0 height bracket in 4 parts, slice on the first mark "1/4 from the closer face". L1 row `\tfrac34 \times 8 = 6` (purple).
  L2 row `\tfrac14 \times 8 = 2` (amber). L3 true-shape variant hexagon (6,2,6,2,6,2), big triangle "2 + 6 + 2 = 10". L4 row
  `25\sqrt3 - 3\sqrt3 = 22\sqrt3`, chime at line end.
- **recap** (L0–2): L0 a hanging face with its level cut and the small similar triangle (from the face panel). L1 the true-shape hexagon inside its
  big triangle, corners shaded. L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, 1280×720, `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px, right side x 640–1240): **"Think It's 9√3?"** with "9√3" in red (choice C, "the slice is still a triangle").
Figure left, big: the oblique octahedron at 58 px/unit, `cy` shifted so it fits: T30(479,296) T150(139,330) T270(372,451) B90(288,518)
B210(181,673) B330(521,639); hidden edges dashed as on the main stage; edge label "6"; the slice 1/3 down, translucent green:
(416,370) (189,393) (153,444) (308,525) (422,514) (493,410); a red "?" on it. No side lengths, no 13√3, no choice row, no captions.
Title and hook share no key word (title: Octahedron / Cross-Section / Triangle).

## Title (meta.json)
Pairs considered: (1) "Octahedron Cross-Section: Not a Triangle! | AMC 10 Geometry" + "Think It's 9√3?" (chosen);
(2) "Slice an Octahedron, Get a Hexagon | AMC 10 Geometry" + "Area = ?"; (3) "Cut an Octahedron One Third Down | AMC 10 Geometry" + "Not Halfway!";
(4) "Think It's 27√3/2? Octahedron Slice | AMC 10 Geometry" + "Bigger Than a Face?"; (5) "Octahedron Slice, Twice as Far | AMC 10 3D Geometry" + "Hexagon Area?".
(1) beat (2): it carries the exact search words "octahedron cross-section" in the first 41 chars and the surprise ("not a triangle") as the hook,
and its thumb names the matching trap number (the face area) without repeating a word.
Queries: "AMC 10 octahedron cross section", "octahedron slice parallel to face area", "regular octahedron hexagon cross section"
→ octahedron / cross-section in the title, "parallel", "hexagon", "regular octahedron" in description lines 1 and 4.
