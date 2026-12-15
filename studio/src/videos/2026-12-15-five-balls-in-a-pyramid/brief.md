# Builder brief: 2026-12-15-five-balls-in-a-pyramid

Question `amc_practice_amc10_geometry_template:c2-020` (AMC 10, level 5): regular tetrahedron, edge 12; an inside ball touches all 4 faces;
at each corner a smaller ball touches the big ball and the 3 faces there. Total volume of the 5 balls?
Answer **C = 12√6π** (correct_index 2). h = 4√6, big r = √6 (= h/4), corner radius √6/2, big ball 8√6π, each corner ball √6π.
`verify.py` asserts every number below (exact sympy chain + 3D numeric corner-ball search + Monte Carlo fill fraction + traps + variant).
59 lines. Hook pattern: **real-world setup** (glassmaker). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />` (line 3 of recap, 0-based index 2).
App-first: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4 (user: no mp4 yet, vnt app only).
Title: "Five Balls in a Tetrahedron: Total Volume? | AMC 10 Geometry". **Thumb hook: "Each Corner ¼?"** ("¼?" in red #ef4343).

## Global rules
- Lines below are 1-based within each scene.
- Never show the answer **12√6π** (or "12" next to √6π, or a highlighted choice C) before `sol1-volume` L6. The choice row in `question` L6 is the only exception.
- Never show **√6/2** (corner radius) before `sol1-cut` L6. Never show **r = √6** before `sol1-radius` L5 (keep "r" as a letter until then).
- Never show the variant answer **6√3π** before `variant-answer` L6; r = √3 not before `variant-answer` L3.
- Thumb never shows 12√6π or any radius value.
- Every number spoken is on screen at that moment (ball-volume formula V = ⁴⁄₃πr³ on screen in `asked` L2).
- Captions use digits (`caption_digits: true`).
- Colours: big ball primary #0cc281 (fill ~25% opacity, solid outline), corner balls secondary #7b61ff (same style), the sheet/cut plane amber #f59e0b,
  traps #ef4343, correct #21c45d. Tetra edges #333, hidden edges dashed.

## Figure A: the 3D view (orthographic, one formula everywhere)
Coordinates (units): A(0,0,0), B(12,0,0), C(6,6√3,0), D(6,2√3,4√6); big center O(6,2√3,√6), R = √6; corner center = midpoint of the vertex and O, radius √6/2.
Projection (yaw −15°, pitch 12°, 55 px/unit, base centroid → (520,770)): `proj_figure.py` in this folder (run it for the numbers); resulting pixels for a left-half figure:
- A (152, 790), B (789, 826), C (619, 694) [BACK vertex], D (520, 243).
- Edges CA, CB, CD are HIDDEN (C sits inside the A-B-D silhouette): draw them dashed. AB, AD, BD solid.
- Big ball: circle centre (520, 638), radius 135 px. Corner balls (radius 67 px): A (336, 714), B (655, 732), C (569, 666) (behind the big ball:
  draw it first, mostly hidden, or at low opacity), D (520, 441).
- Draw order back-to-front: corner C, big ball, corner A/B/D. Spheres project to exact circles (orthographic).
- The D ball and big ball circles overlap by ~4 px in projection (pitch); that's fine, but put the yellow "touch" dot at the
  real touch point T = top of big ball: (520, 506) — on the line between the two centres.
- Edge midpoints (where the sheet at height 2√6 cuts AD, BD, CD): (336, 517), (655, 535), (569, 468). The sheet = triangle through these 3 points
  (amber, ~30% fill); the cut-off top tetrahedron = D + these 3 points.
Shift/scale freely, but keep the formula (all pieces from the same 3D coords).

## Figure B: the side slice (2D, through the top corner D, corner A and the midpoint M of BC)
Units: A(0,0), M(6√3,0), foot H(4√3,0), D(4√3,4√6); big centre O(4√3,√6), R=√6; top of big ball T(4√3,2√6);
sheet line y = 2√6 from (2√3,2√6) on AD to (5√3,2√6) on MD; corner-D centre Q(4√3, 2.5√6), radius √6/2; corner-A centre (2√3, √6/2), radius √6/2.
Pixels at 50 px/unit, A at (1080,800), y up: A (1080,800), M (1600,800), H (1426,800), D (1426,310), O (1426,678), R = 122 px,
T (1426,555), sheet ends (1253,555)–(1513,555), Q (1426,494), corner balls r = 61 px, corner-A centre (1253,739).
**Truthfulness note:** in this slice the circles touch line AM (bottom face) and line MD (face BCD), but NOT line AD (AD is an edge;
the faces through it lean out of the slice). Big circle is 3√2 ≈ 4.24 units from AD (visible gap). Do NOT nudge circles to touch AD.
Label it "side slice" small. AH = 4√3, AD = 12, DH = h: this is the right triangle of `sol1-height` L5–L6 (right-angle mark at H).

## Scenes
- **intro** (Figure A from frame 0, balls fading in: big ball on L1 "five glass balls", 4 corner balls pop one by one on L2 "four little ones";
  no numbers). Title-ish text "How much glass?" on L2.
- **question**: full question card on the left (text ≥ 48 px), Figure A on the right (scale ~0.8). L2 highlight "edge 12" and label one edge 12.
  L3 big ball glows. L4 corner balls glow; at the D corner flash the 3 faces meeting at D. L5 "total volume of the five balls" underline.
  L6 choice row (KaTeX, \dfrac not needed): A 8√6π · B 9√6π · C 12√6π · D 16√6π · E 40√6π (no highlight).
- **asked**: L1 two chips "big radius R = ?" (green) and "corner radius = ?" (purple). L2 formula V = ⁴⁄₃πr³ and "× 5 balls" note:
  show "total = big + 4 × corner".
- **try1**: pause card, `<Countdown seconds={5}>`, question + figure visible.
- **sol1-height**: L2 top view of the bottom triangle ABC (2D equilateral, side 12) with D's foot H at the centre; draw DA, DB, DC equal (tick marks)
  as a hint in Figure A. L3 split the triangle in half: 30-60-90 with hypotenuse 12, short leg 6, median 6√3 (label). L4 H at 2/3 along
  the median from A: "4√3" on AH, "2√3" on HM. L5 switch to Figure B's right triangle A-H-D: AD = 12 (hyp), AH = 4√3, DH = h, right-angle mark at H.
  L6 rows: h² = 144 − 48 = 96 → h = √96 = 4√6 (show √96 = √16·√6 as the in-between row).
- **sol1-radius**: Figure A. L1 draw segments O→A, O→B, O→C, O→D (dashed for the hidden one O→C). L2 shade the front pyramid O-ABD
  (base = face ABD), then briefly the other 3 in turn (one at a time, ghosts). L3 radius from O to the touch point on face ABD
  (= centroid of face ABD, projected at (487, 620), on the front of the big ball) with a right-angle mark; label "r".
  L4 equation row: 4 · ⅓·F·r = ⅓·F·h (F = face area; show "F" label on the shaded face). L5 strike ⅓ and F (strike every
  cancelled term on BOTH sides) → 4r = h → r = 4√6 / 4 = √6 (green badge "R = √6").
- **sol1-cut**: Figure A + Figure B side by side. L1 the amber sheet appears touching the top of the big ball (point T), parallel to the base.
  L2 Figure B: bracket "2r = 2√6" from base to T and "4√6" for the full height; "half!". L3 the cut-off top tetrahedron outlined
  (thick purple) in Figure A; show "× ½" next to it (same shape, half as tall). L4 the corner-D ball appears inside the little tetra
  (Figure A and B). L5 the touch point T glows on both balls in Figure B (Q, T, O on one vertical line). L6 badge "corner r = √6/2".
- **sol1-volume**: right-panel rows. L1 V_big = ⁴⁄₃π(√6)³. L2 (√6)³ = 6√6, ⁴⁄₃ · 6 = 8 → V_big = 8√6π. L3 a ball halving: a big ball
  scales down to a half-size ball (show "×½ every direction"). L4 (½)³ = ⅛ → V_corner = 8√6π ÷ 8 = √6π. L5 4 × √6π = 4√6π.
  L6 total 8√6π + 4√6π = 12√6π; answer badge (Answer component, chime at end of line), choice C turns green.
- **sol2**: Figure B only, the vertical center line D–H emphasized. L1 walk a dot down from D. L2 brackets "r" (H to O) and "4r" (H to D).
  L3 bracket "3r" (D to O). L4 the corner-D ball, radius x, bracket "3x" (D to Q) — optionally a ghost zoom showing the
  corner is the same shape at any size (small tetra inside big). L5 bracket "r + x" (Q to O). L6 rows: 3r − 3x = r + x → 2r = 4x → x = r/2.
  L7 "4 × ⅛ = ½" → "5 balls = 1½ big balls" (= 1½ × 8√6π = 12√6π; after the reveal, so showing it is fine).
  L8 tip card "balls on one line → add distances along it".
- **traps** (one red card per line, each with its sum): L1 A: 8√6π = big ball only (big ball lit, corners greyed). L2 B: 8√6π + √6π = 9√6π (one corner lit).
  L3 D: 8√6π + 4 × (¼ · 8√6π) = 8√6π + 8√6π = 16√6π. L4 correction card: (½)³ = ⅛, not (½)² = ¼. L5 E: 5 × 8√6π = 40√6π (all 5 balls drawn big, crossed).
- **variant**: card "edge = 6√2, same five balls, total volume?" + small Figure A. L2 question underline.
- **try2**: pause card, `<Countdown seconds={5}>`.
- **variant-answer** rows: L1 median = 6√2 · √3/2 = 3√6; ⅔ of it = 2√6; (2√6)² = 24. L2 h² = (6√2)² − 24 = 72 − 24 = 48 → h = 4√3.
  L3 R = 4√3 / 4 = √3. L4 V_big = ⁴⁄₃π(√3)³ = ⁴⁄₃π · 3√3 = 4√3π. L5 4 corner balls = ½ of that = 2√3π. L6 total 4√3π + 2√3π = 6√3π (green badge).
- **recap**: L1 card "inside ball: r = ¼ × height" with Figure B. L2 "a sheet on top cuts a ½-size copy → corner ball r/2". L3 SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: **"Each Corner ¼?"** with "¼?" in red. Figure: Figure A big and centred-right (tetra with the green big ball
and 4 purple corner balls, glassy). No numbers other than the hook, no answer, no choices. Hook shares no word with the title.
