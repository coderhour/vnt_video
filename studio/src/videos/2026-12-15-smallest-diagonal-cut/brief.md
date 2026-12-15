# Builder brief: 2026-12-15-smallest-diagonal-cut

Question `amc_practice_amc10_mock_test_template:c1-941` (AMC 10, level 5). Answer **8√6 (choice B)**. Variant (edge 6) answer **18√6**.
App-first: meta.json has `"mp4": "pending"`; do NOT render video.mp4 (user: no mp4 yet, only for the vnt repo).
`verify.py` checks everything: brute force over every plane through AG (smallest 8√6, largest 16√2, always 4-sided),
the sliding point P = (4,0,t), area = AG × h, the down-the-diagonal regular hexagon, the rhombus, every trap value, the variant.
`narration.json` = 60 lines. Hook pattern: real-world setup (cheese cube, one straight cut). Sign-off: "Happy solving!".
Choices on screen (KaTeX, ≥ 48 px): A `16`, B `8\sqrt6`, C `12\sqrt3`, D `16\sqrt2`, E `16\sqrt3`.

Labels (bottom face ABCD, top EFGH, E above A): A(0,0,0) B(4,0,0) C(4,4,0) D(0,4,0) E(0,0,4) F(4,0,4) G(4,4,4) H(0,4,4).
x = right, y = back (depth), z = up. Space diagonal AG. Centre O(2,2,2). P on edge BF, Q on edge HD (P + Q = G).
Midpoint cut: P(4,0,2), Q(0,4,2) → rhombus APGQ, side √20, diagonals AG = 4√3, PQ = 4√2.
Colours: AG dashed amber (#f5a524-ish), cut face primary green #0cc281 (35% tint) while searching, trap cuts red #ef4343,
answer rhombus success #21c45d at the reveal, height h secondary purple #7b61ff.

## Global rules
- Never show 8√6 as a result, highlight choice B, or mark P at the MIDPOINT of BF before sol1-look line 5 ("The closest point…").
  The value 8√6 first appears as a result on sol1-h line 3; choice B lights up on sol1-h line 5.
- The sliding animation (sol1-slide) has NO area or h readout (a live number would pass through 8√6 / 12√3).
- The variant scene shows no rhombus and no 18√6 before `variant-ans`.
- The oblique cube is NOT true shape (the rhombus doesn't look like one there, AG ⊥ PQ doesn't look square). Never draw a
  right-angle mark on the oblique view; lengths and right angles go on the flat panels (hexagon view, top view, true-shape rhombus).
- Spoken decimals: none. On screen show the ≈ values: 16√2 ≈ 22.6, 8√6 ≈ 19.6, 12√3 ≈ 20.8, 16√3 ≈ 27.7.

## Figures
**Oblique cube (1920×1080, left stage)**: `S(x,y,z) = (200 + 100x + 55y, 820 − 35y − 100z)`.
A(200,820) B(600,820) C(820,680) D(420,680) E(200,420) F(600,420) G(820,280) H(420,280), O(510,550).
Hidden (dashed): AD, DC, DH. Midpoints: P = mid BF (600,620), Q = mid DH (420,480), mid CG (4,4,2) = (820,480).
Checked: AG's projection passes no vertex; P, O, Q collinear on screen (O is the midpoint of PQ and of AG).
Right panel for math rows: x 1000–1880, rows ≤ y 840.

**Down-the-diagonal view (sol1-look, traps D)**: true view from G toward A (z up on screen). Regular hexagon, centre (480,470), R = 330 px
(≈101 px per unit; R = 4√2/√3 units): F(194,305) E(480,140) H(766,305) D(766,635) C(480,800) B(194,635).
Spokes O→C, O→H, O→F solid (G's edges, near); O→B, O→D, O→E dashed (A's edges, hidden). Centre label "G (A behind)".
Edge BF = the vertical LEFT side x = 194; its midpoint P(194,470); Q = midpoint of DH (766,470). h = O→P, 286 px horizontal.
Flat-to-flat width (P to Q) = 572 px = 4√2.

**Top view (sol1-h, right panel)**: square 80 px/unit: A(1150,720) B(1470,720) C(1470,400) D(1150,400); O over (1310,560);
P is straight above B, so its top view is the corner B. Draw diagonal AC (4√2) and the half O→B (2√2) in purple.

**True-shape rhombus (sol2, recap; 60 px/unit)**: A(1150,400) G(1566,400) P(1358,230) Q(1358,570); centre (1358,400) with a
right-angle mark (true here). AG = 416 px = 4√3, PQ = 340 px = 4√2, sides 268 px = √20.

## Scenes
- **intro** (L0–1, ≤ 8 s): oblique cube from frame 0, light cheese-yellow fill (intro only), AG dashed amber, a translucent knife
  plane through AG turning a little around it (no numbers). L1: "?" over the cut face.
- **question** (L0–4): question card on the right (prompt verbatim), cube left with A, G labelled and AG drawn on L1.
  L2 underline "smallest possible area". L3 choice row A–E (each chip lights as spoken). L4 name line, no new visual.
- **asked** (L0–2): L0 AG pulses through the centre O. L1 hinge: the plane turns around AG, showing rectangle ABGH → a slanted
  parallelogram → rectangle AFGD (green tint, no numbers). L2 goal chip "smallest area?".
- **try1**: pause card, cube + choices visible, `<Countdown seconds={5}>`.
- **sol1-rect** (L0–3): L0 shade rectangle ABGH (green). L1 label it "ABGH". L2 AB = 4 on edge AB, BG = 4√2 on the bottom-right face
  diagonal B→G (mark it as a face diagonal of face BCGF). L3 row `4 \times 4\sqrt2 = 16\sqrt2 \approx 22.6`, keep it as a pill "rectangle: 16√2".
- **sol1-slide** (L0–7): L0 P slides up BF from B (t = 0) to t ≈ 1.2: P(600,700); Q slides down HD to (0,4,2.8) = (420,400);
  parallelogram APGQ green. Stop there, NOT at the midpoint. L1 Q highlighted. L2 PQ drawn, both diagonals meet at O with tick marks
  showing halves; label "parallelogram". L3 split along AG into two triangles (two tints). L4 height h from P to AG, dashed purple:
  foot of the perpendicular (1.733,1.733,1.733) → (469,586). L5 row `\text{Area} = AG \times h`. L6 row `AG = \sqrt{16+16+16} = 4\sqrt3`.
  L7 AG gets a lock ("fixed"); h circled with "make it small".
- **sol1-look** (L0–5, the aha, one strong motion beat): L0 transition to the down-the-diagonal view (rotate or crossfade, labels kept).
  L1 hexagon outline drawn, centre label "G (A behind)". L2 side BF highlighted. L3 h shown as a purple segment from O to P on side BF,
  with P sliding along the side (B → F → back to around t = 1.2), segment length changing visually, no number. L4 keep sliding.
  L5 P snaps to the side's midpoint (194,470), right-angle mark at P (true in this view), label "midpoint of BF".
- **sol1-h** (L0–5): L0 back to the oblique cube with P at mid BF (600,620), O(510,550), OP purple, "height 2" ticks on BF and on the
  vertical through O. L1 top view panel: square, O at its centre, P over corner B. L2 row `h = \tfrac12 \cdot 4\sqrt2 = 2\sqrt2`.
  L3 row `\text{Area} = 4\sqrt3 \times 2\sqrt2 = 8\sqrt6`. L4 row `8\sqrt6 \approx 19.6 < 22.6` (rectangle pill dims).
  L5 answer reveal: Answer badge "B  8√6", cut APGQ turns success green, chime at the END of the line.
- **sol2** (L0–8): L0 oblique cube, P = mid BF, Q = mid DH, rhombus APGQ outlined. L1 right triangle A–B–P on the front face (legs AB = 4,
  BP = 2), row `AP = \sqrt{4^2+2^2} = \sqrt{20}`. L2 right triangle P–(mid CG)–G on the right face (legs 4 and 2), row `PG = \sqrt{20}`.
  L3 all four sides ticked equal, true-shape rhombus appears on the right, label "rhombus". L4 row `\text{Area} = \tfrac12 d_1 d_2`.
  L5 AG = 4√3 on the rhombus. L6 PQ = 4√2 on the rhombus (in the cube: P and Q both at height 2). L7 row
  `\tfrac12 \cdot 4\sqrt3 \cdot 4\sqrt2 = 8\sqrt6` + check mark "same answer". L8 tip card "spot the rhombus → use its diagonals".
- **traps** (L0–6): a number line "every cut through AG" shaded from 19.6 (8√6) to 22.6 (16√2), the choices placed as they are
  discussed. L0 card A: face ABCD shaded red, AG drawn leaving it, `4 \times 4 = 16`, red ✗ "no diagonal". L1 card C: `12\sqrt3 \approx 20.8`.
  L2 it lands inside the shaded range, right of 19.6: "a real cut, but bigger". L3 card D: rectangle ABGH red, `4 \times 4\sqrt2 = 16\sqrt2`.
  L4 small hexagon view: P at the corner B (farthest from the centre), "biggest cut", 16√2 at the right end of the range.
  L5 card E: `4\sqrt3 \times 4 = 16\sqrt3 \approx 27.7`. L6 27.7 off the right end of the range, beyond 22.6, red ✗.
- **variant** (L0–1): oblique cube labelled edge 6, AG dashed, question text. No choices.
- **try2**: pause card `<Countdown seconds={5}>`, variant question visible.
- **variant-ans** (L0–2): L0 rhombus through the midpoints of BF and DH on the edge-6 cube. L1 diagonals `6\sqrt3` and `6\sqrt2` on a
  true-shape rhombus. L2 row `\tfrac12 \cdot 6\sqrt3 \cdot 6\sqrt2 = 18\sqrt6` + chime at line end.
- **recap** (L0–2): true-shape rhombus inside a faint cube, the two edge midpoints marked; L1 `\text{Area} = \tfrac12 d_1 d_2`.
  L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, 1280×720, `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px, right side x 680–1240): "Think It's 16√2?" with "16√2" in red (the rectangle trap, choice D).
Figure left, big: the oblique cube `S_t(x,y,z) = (140 + 75x + 40y, 640 − 25y − 75z)`: A(140,640) B(440,640) C(600,540) D(300,540)
E(140,340) F(440,340) G(600,240) H(300,240); hidden AD, DC, DH dashed; AG dashed amber; rectangle ABGH tinted red (the trap cut).
No rhombus, no midpoint, no 8√6, no choice row, no captions. Title and hook share no key word (title: smallest / slice / cube / diagonal).

## Title (meta.json)
Pairs considered: (1) "Smallest Slice Through a Cube's Diagonal | AMC 10 Geometry" + "Think It's 16√2?" (chosen);
(2) "Cube Diagonal Cut: How Small Can It Be? | AMC 10 Geometry" + "Not the Rectangle!"; (3) "Cut a Cube Corner to Corner…" (61+ chars);
(4) "Think the Smallest Cut Is a Rectangle? | AMC 10 Geometry" + "Turn the Knife"; (5) "Edge 4 Cube, One Diagonal Cut | AMC 10 3D Geometry" + "How Small?".
(1) beat (2): it holds the query words "smallest", "cube", "diagonal" in the first 40 chars, and its thumb hook is a concrete trap number.
Queries: "AMC 10 cube cross section problem", "smallest cross section through space diagonal of cube", "cube space diagonal plane area"
→ cube / diagonal / smallest in the title, cross-section / space diagonal / plane-cut words in description line 4.
