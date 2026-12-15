# Builder brief: 2026-12-15-tetrahedron-in-a-box

Question `amc_practice_amc10_geometry_template:c2-017`: tetrahedron ABCD with AB = CD = 5, AC = BD = √34, AD = BC = √41. Volume?
Answer **B = 20** (box 3 × 4 × 5 = 60, minus 4 corner pyramids of 10). `verify.py` asserts everything below (incl. Cayley–Menger and Monte Carlo).
60 narration lines. Hook: **surprise** ("no right angle on any face, yet it fits perfectly inside a box"; verify.py checks every face is acute).
Sign-off: "See you at the next one!" → `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
App-first: `"mp4": "pending"` in meta.json. Do NOT render video.mp4 (user: no mp4 yet, vnt app only).

## The figure (use everywhere, one formula)
Box 5 wide (x, left→right), 3 deep (y, front→back), 4 tall (z, up). In narration: a = depth 3, b = height 4, c = width 5.
Oblique projection: `X = ox + 110x + 44y`, `Y = oy − 110z − 27.5y` (ox = 180, oy = 800 for a left-half figure; scale/shift freely, keep the formula).
- Box corners: (0,0,0)→(180,800) = **A**, (5,0,0)→(730,800), (0,3,0)→(312,717.5) HIDDEN (dash its 3 box edges), (5,3,0)→(862,717.5) = **C**,
  (0,0,4)→(180,360), (5,0,4)→(730,360) = **D**, (0,3,4)→(312,277.5) = **B**, (5,3,4)→(862,277.5).
- Tetrahedron edges (each a face diagonal): AB on the LEFT face (x=0), AC on the BOTTOM (z=0), AD on the FRONT (y=0);
  CD on the RIGHT face, BD on the TOP, BC on the BACK. Pairs: AB/CD = 5 (3×4 faces), AC/BD = √34 (3×5 faces), AD/BC = √41 (4×5 faces).
- On screen AD and BC cross at (572.6, 485.9), well away from all vertices. BC lies on the back face, so draw BC DASHED (behind).
- Equal-length pairs share a colour: 5 = primary #0cc281, √34 = secondary #7b61ff, √41 = amber/orange (e.g. #f59e0b). Labels ≥ 48 px, placed outside the
  edges' crossing. Projected lengths of equal edges look different (AB ≈ 539 px vs CD ≈ 380 px): that's perspective; labels carry the truth. Don't add tick marks implying a visual match.
- Cut-off corners (not tetra vertices): (5,0,0) front-bottom-right, (0,0,4) front-top-left, (5,3,4) back-top-right, (0,3,0) back-bottom-left (hidden).
  Each corner's 3 box edges go to 3 tetra vertices, lengths 5 (x), 3 (y), 4 (z), right angles.

## Global rules
- Line numbers in this brief are 0-based (as in `at(scene, i)`). Outside the choices row, never show "20", "60", "= 1/3" or the box sides 3, 4, 5 before their lines: box side numbers appear only from sol1-sides line 7 (a = 3) and line 8 (b = 4, c = 5).
  In sol1-box the box is drawn with NO dimensions. The box volume 60 first appears at sol1-corners line 0. 20 first at sol1-corners line 6.
- In intro/question/asked the box is NOT drawn (only the tetrahedron floating); intro line 1 may flash the box wireframe around it (no numbers).
- Equations live on a right panel (x ≥ 1000), one per row, `\dfrac` for fractions, longest row must end before x ≈ 1880. Stage above y ≈ 860.

## Scenes
- **intro** (figure from frame 0): the tetrahedron alone (box faint/absent), edges coloured, labels 5, √34, √41. Line 0: four faces flash one by one
  with a small red "no 90°" crossed-square chip. Line 1: the box wireframe draws itself around it (light grey), the four vertices "click" into four box corners (pop). No numbers on the box.
- **question**: question card on the right: `AB = CD = 5`, `AC = BD = \sqrt{34}`, `AD = BC = \sqrt{41}`, "Volume?" + choices A 10, B 20, C 30, D 40, E 60.
  Tetrahedron stays on the left (box hidden again). Line 1/2: highlight the named edge pairs in their colours as read. Line 4 = shared name line.
- **asked**: line 0: 4 faces tinted one at a time ("4 faces"), then 6 edges counted 1–6. Line 1: the 3 pairs pulse pair by pair; chip "opposite edges equal".
  Line 2: tetra interior fills lightly, chip "Volume = ?".
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-box**: line 0: try a dashed "height?" line from a vertex down to the opposite face, red "?" (no easy height). Line 1: plain box (no numbers);
  4 alternate corners get dots (A, B, C, D), the 4 other corners get small hollow circles. Line 2: draw the 6 diagonals one face at a time, each face tinted as its diagonal draws.
  Line 3: opposite faces pair up (left/right, bottom/top, front/back) with matching tint; their diagonals in the same colour. Line 4: a "3 pairs ✓" chip.
- **sol1-sides**: right panel rows, one per line:
  line 0 brace labels on the box: "a" along depth, "b" along height, "c" along width (letters only).
  line 1: left face tinted, AB highlighted: `a^2 + b^2 = 25`; line 2: bottom face, AC: `a^2 + c^2 = 34`; line 3: front face, AD: `b^2 + c^2 = 41`.
  line 4: a strip of squares `1, 4, 9, 16, 25, 36`; line 5: `25 = 9 + 16`, `34 = 9 + 25`; line 6: `41 = 16 + 25`; the squares 9, 16, 25 circled in the strip.
  line 7: circle `a^2` in rows 1 and 2 and the shared 9 → `a = 3`; line 8: `b = 4`, `c = 5` and ✓ next to each of the 3 rows; box labels become 3, 4, 5.
  line 9: small side panel: triangle with 3 sides "fixed shape", tetrahedron with 6 edges "fixed shape". line 10: the box's tetrahedron and the question's tetrahedron overlap exactly (✓).
- **sol1-corners**: line 0: `V_{box} = 3 \times 4 \times 5 = 60`. line 1: the four corner pieces (shaded red-ish, low opacity, ONE at a time) and slide outward slightly
  (exploded view) leaving the green tetrahedron in the middle; never let shapes overlap into a mesh. line 2: pick the corner (5,0,0) piece, move it to the right panel,
  show its 3 edges 5, 3, 4 meeting at the corner. line 3: right-angle marks at that corner (all three). line 4: re-orient it (drawn separately) standing on the 3–4 right triangle:
  `\text{base} = \dfrac12 \times 3 \times 4 = 6`. line 5: height 5 marked; `\dfrac13 \times 6 \times 5 = 10`. line 6: the 4 corners each tagged "10": `60 - 4 \times 10 = 20`.
  line 7: Answer badge **B 20**, chime at END of line.
- **sol2**: right panel rows: line 1: the three equations stacked, then their sum `2(a^2+b^2+c^2) = 25 + 34 + 41` (each of a², b², c² underlined twice in the stack).
  line 2: `= 100 \Rightarrow a^2+b^2+c^2 = 50`. line 3: `c^2 = 50 - 25 = 25`; line 4: `b^2 = 50 - 34 = 16`, `a^2 = 50 - 41 = 9`.
  line 5: `\text{corner} = \dfrac13 \cdot \dfrac12 \cdot abc = \dfrac16\,abc`; line 6: `1 - 4 \cdot \dfrac16 = \dfrac13` (box fraction bar: 6 sixths, 4 struck → 2 sixths = one third).
  line 7: `\dfrac13 \times 60 = 20`, Answer B chip again, chime at END. line 8: "when to pick it" card: "squares hard to spot / short on time".
- **traps** (one red card per choice, with its sum):
  A: `10` = one corner piece (show the corner alone); line 1: `\dfrac{3 \times 4 \times 5}{6} = 10`, "needs right angles at a corner" — show the corner piece's right-angle marks vs the tetra's vertex with a red ✗ (no 90°).
  E: `60` = whole box (box solid, "forgot the corners"). D: `60 - 2 \times 10 = 40`. C: `60 - 3 \times 10 = 30` and `\dfrac12 \times 60 = 30`.
  Last line: all four corners cut, `60 - 4 \times 10 = 20 = \dfrac13 \times 60` in green.
- **variant**: new question card `AB = CD = \sqrt{13}`, `AC = BD = \sqrt{20}`, `AD = BC = 5`, "Volume?". Draw the same-style tetrahedron (no box, no sides). **try2**: pause, `<Countdown seconds={5}>`.
- **variant-sol**: line 0: `13 + 20 + 25 = 58`, `\dfrac{58}{2} = 29`. line 1: `c^2 = 29 - 13 = 16`, `b^2 = 29 - 20 = 9`, `a^2 = 29 - 25 = 4`.
  line 2: box 2 deep × 3 tall × 4 wide (variant coordinates A(0,0,0), B(0,2,3), C(4,2,0), D(4,0,3), same projection formula), `2 \times 3 \times 4 = 24`.
  line 3: `\dfrac13 \times 24 = 8` → Answer badge **8**, chime at END.
- **recap**: key-idea card "Opposite edges equal → box with face diagonals → tetrahedron = box − 4 corners = ⅓ of the box". Line 2: `<SignOff … text="See you at the next one!" />`.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook (96 px): **"Only Edges Given!"** ("Edges" in red). Figure: the big tetrahedron (same projection), edges coloured and labelled 5, √34, √41 (≥ 60 px),
plus a faint dashed box outline around it hinting the trick. No box dimensions, no 20/60, no choices.

## meta (written)
Title: "Tetrahedron Volume With No Height? | AMC 10 Geometry" (52 chars; hook 34). Thumb "Only Edges Given!" shares no word with it.
Pairs considered: (1) "Tetrahedron Volume With No Height?" / "Only Edges Given!" ← chosen; (2) "Edges 5, √34, √41: What's the Volume?" / "No Height?";
(3) "Volume With No Right Angles? Box It!" / "Hidden Box?"; (4) "This Tetrahedron Hides in a Box" / "Volume = ?"; (5) "5, √34, √41: Tetrahedron Volume" / "Box It In?".
Chosen over (2) because "tetrahedron volume" (the exact search phrase) leads the title. Query test: "AMC 10 tetrahedron volume", "tetrahedron volume opposite edges equal",
"tetrahedron in a box": all key words in the title or description lines 1–3. Description has a "CHAPTERS" placeholder line for the builder.
