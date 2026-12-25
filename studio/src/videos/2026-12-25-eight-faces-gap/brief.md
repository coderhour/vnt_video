# Builder brief: 2026-12-25-eight-faces-gap

Question id: `amc_practice_amc10_mock_test_template:c1-943` (AMC 10, level 4). Answer **3√6 (choice C)**. Variant (tip to tip 6) answer **2√3**.
Prompt: A solid has eight faces, each an equilateral triangle with side 9. It is made of two square pyramids joined at their square bases. What is the distance between two opposite faces of this solid?
Core trick: regular octahedron, split it into 8 pyramids from the center: V = 8 · (1/3) · face · d, and the gap is 2d.

App-first: meta.json has `"mp4": "pending"`; do NOT render video.mp4.
No bank figure: everything is drawn from the coordinates below (`python3 verify.py --figs` prints them again, hidden edges included).
`verify.py` builds the solid from the statement alone and measures the distance between parallel face planes; it also checks every
number spoken, both solutions, each trap story, the hook and the variant. `narration.json` = 60 lines.
Hook pattern: **surprise** (assigned): the same solid is far shorter lying on a face than standing on a tip. Sign-off: "See you at the next one!".
Related, not duplicates: `2026-12-15-octahedron-level-slice` (area of a slice; its Composition.tsx has a reusable oblique octahedron),
`2026-12-25-ball-in-equal-edge-pyramid` (pyramid with 5 faces, inscribed ball; also splits from a center).
Choices (KaTeX, ≥ 48 px): A `3\sqrt3`, B `6`, C `3\sqrt6`, D `6\sqrt2`, E `9\sqrt2`.
Colours: the chosen pair of opposite faces green #0cc281 (near) and purple #7b61ff (far); d and the gap amber; slice rhombus light blue; traps red #ef4343; answer #21c45d.

## Global rules
- Never show 3√6, "gap = 7.35", or light choice C before sol1-solve line 7. In the choice row all five choices look the same.
- 3√6⁄2 first appears on sol1-solve line 5. d has only the letter "d" before that.
- The intro shows NO numbers: no 9√2, no ratio, only a "?" on the lying height.
- 9√2 (tip to tip) appears first in the choice row, and as a length only from sol1-height line 2 (as the square's diagonal).
- The variant shows no 3√2, 18, 36 or 2√3 before `variant-ans`.
- The oblique views are not true shape. Never put a right-angle mark there without the flat helper panel beside it, and never let the
  viewer compare lengths on them. The two intro views use an 8° camera, so their heights are true to 1 %.
- Hidden edges are always dashed. The far face U-R-Bt is hidden: tint it lightly with a dashed purple outline.
- Spoken decimals: none. No ≈ values on screen. Line numbers in this brief start at 1 (`at(scene, i, t)` counts from 0).

## Figures (1920×1080, y down)
Corner names (never shown on screen): T top tip, Bt bottom tip, base square P-Q-R-U in order, O center.
M = middle of edge PQ, N = middle of edge RU. Near face T-P-Q with center F; its opposite face Bt-R-U with center G. F, O, G are on one line.

**Stage (main view, left half, 46 px/unit)**: T(480,202) Bt(480,758) P(566,567) Q(760,454) R(394,393) U(200,506) O(480,480)
M(663,510) N(297,450) F(602,407) G(358,553). Hidden (dashed) edges: R–T, R–Q, R–U, R–Bt. The other 8 are solid.
Slice rhombus T-M-Bt-N: sides T–M and M–Bt lie on visible faces (solid); Bt–N and N–T are at the back (dashed). Segment F–O–G is inside the solid (dashed amber).

**Intro, standing (left)**: T(560,180) Bt(560,760) P(646,509) Q(840,458) R(474,431) U(280,482); hidden R–T, R–Q, R–U, R–Bt.
**Intro, lying (right, resting on the far face)**: T(1105,437) Bt(1555,749) P(1513,447) Q(1372,393) R(1147,739) U(1288,793), top-face center (1330,426),
bottom-face center (1330,760); hidden Bt–Q, Bt–R, Q–R. Ground line y = 760 under both (soft, behind the solids).
Dashed level lines: y = 180 (standing height), y = 426 (lying height). Both solids are the same size (46 px/unit).

**Right panel** for maths rows and flat helpers: x 1000–1880, everything above y ≈ 840.
**Flat base square (sol1-height)**: true shape, 30 px/unit: (1050,190) (1320,190) (1320,460) (1050,460), center (1185,325), diagonal (1050,460)–(1320,190).
**Flat right triangle (sol1-height)**: right angle at O'(1480,460), floor corner (1671,460), tip (1480,269); legs 191 px each, 30 px/unit, hypotenuse "9".
**Flat rhombus (sol2, true shape, 50 px/unit)**: T(480,152) M(705,470) Bt(480,788) N(255,470), center (480,470). Opposite sides T–M and Bt–N.
Gap segment, perpendicular to both: (630,364)–(330,576), right-angle marks at both ends.

## Scenes
- **intro** (L1–2, ≤ 8 s): standing solid from frame 0. L1: it is joined by the lying copy at right, which drops 20 px onto the ground line on "lay it flat"
  (cross-fade between the two poses; do not morph corner by corner). L2: the level line y = 180 runs across, then y = 426; bracket with "?" from y = 426 to 760 at x ≈ 1620.
- **question** (L1–6): question card at right (prompt verbatim), stage solid left. L1 one edge labelled "9" (edge P–Q or U–P, label outside); faces flash. L2 the base square P-Q-R-U
  tints, upper and lower pyramids separate by about 30 px and rejoin. L3 near face green, far face purple; "distance = ?" underlined. L4–5 choices A–E appear as spoken
  (L4: A, B, C; L5: D, E). L6 name line, no new visual.
- **asked** (L1–3): L1 "9" on all visible edges in turn, tag "regular octahedron". L2 lines from T, P, Q through O to Bt, R, U (each corner goes to its opposite corner),
  far face lights, "∥" tag. L3 amber dashed segment F–G with "gap = ?"; small lying solid inset at right with the same height bracket.
- **try1**: pause card, solid + choices visible, `<Countdown seconds={5}>`.
- **sol1-height** (L1–6): L1 upper pyramid tinted, dashed upright O–T with "height ?". L2 flat square, sides 9, diagonal draws: `9\sqrt2`. L3 half the diagonal
  highlighted: `\dfrac{9\sqrt2}{2}`. L4 the triangle O–P–T lights on the stage and the flat right triangle appears: hypotenuse 9, floor leg `\dfrac{9\sqrt2}{2}`, right angle at the center.
  L5 rows `9^2 = 81`, `\left(\dfrac{9\sqrt2}{2}\right)^2 = \dfrac{162}{4} = \dfrac{81}{2}`. L6 row `81 - \dfrac{81}{2} = \dfrac{81}{2}`, upright leg labelled `\dfrac{9\sqrt2}{2}`.
- **sol1-volume** (L1–2): L1 `\dfrac13 \cdot 81 \cdot \dfrac{9\sqrt2}{2} = \dfrac{243\sqrt2}{2}` with the upper pyramid tinted. L2 lower pyramid tints, `V = 243\sqrt2` boxed; the box stays through sol1-solve.
- **sol1-split** (L1–4): L1 six dashed segments O→corners. L2 the pyramid O-T-P-Q slides out along the line O→F by about 90 px, tag "× 8". L3 amber height from O
  to F, label "d", right-angle mark at F. L4 the face area row `\text{face} = \dfrac{\sqrt3}{4}\cdot 81 = \dfrac{81\sqrt3}{4}`.
- **sol1-solve** (L1–7): right-panel rows, box V = 243√2 at the top. L1 `8 \cdot \dfrac13 \cdot \text{face} \cdot d = V`.
  L2 `\dfrac83 \cdot \dfrac{81\sqrt3}{4} = 54\sqrt3`. L3 `54\sqrt3\,d = 243\sqrt2`. L4 `d = \dfrac{243\sqrt2}{54\sqrt3} = \dfrac{9\sqrt2}{2\sqrt3}` with side note `243 \div 54 = \tfrac92`.
  L5 `\dfrac{9\sqrt2}{2\sqrt3}\cdot\dfrac{\sqrt3}{\sqrt3} = \dfrac{9\sqrt6}{6} = \dfrac{3\sqrt6}{2}`. L6 stage: F–O labelled d, then O–G labelled d. L7 `2d = 3\sqrt6`, badge "C  3√6",
  one strong beat, chime at the END of the line. Clear old rows as needed; at most 4 rows at once.
- **sol2-slice** (L1–5): stage view. L1 M and N dots on the edges P–Q and R–U, then the rhombus T-M-Bt-N fills blue. L2 the rhombus turns to the flat true-shape figure (cross-fade, solid shrinks
  to a small inset at right); N–M labelled 9, T–Bt labelled `9\sqrt2`; dashed. A thin note "9 across = a side of the square". L3 side T–M highlighted in the inset face and on the flat rhombus,
  `\dfrac{9\sqrt3}{2}`. L4 the inset shows edges P–Q and R–U with right-angle marks to N–M and to T–M. L5 sides T–M green and Bt–N purple, amber gap segment with
  right-angle marks, "gap".
- **sol2-area** (L1–4): flat rhombus left, rows right. L1 `\dfrac12 \cdot 9 \cdot 9\sqrt2 = \dfrac{81\sqrt2}{2}`. L2 `\dfrac{9\sqrt3}{2}\cdot \text{gap} = \dfrac{81\sqrt2}{2}` (base side and gap pulse).
  L3 `\text{gap} = \dfrac{9\sqrt2}{\sqrt3} = \dfrac{9\sqrt6}{3} = 3\sqrt6`, check "same answer", chime at line end. L4 tip card "true length in one flat slice".
- **traps** (L1–8): stage left, trap cards right. L1 card E `9\sqrt2`: red T–Bt segment, ✗ "tip to tip". L2 card A `3\sqrt3`: red segment F–P in the near face, on the card
  `\tfrac23 \cdot \dfrac{9\sqrt3}{2} = 3\sqrt3`. L3 ✗ "stays inside one face". L4 card B `6`: red dots at the centers of faces T-P-Q (602,407) and Bt-U-P (415,610), which share only corner P,
  joined by a red dashed segment labelled 6. L5 the shared corner P pulses; then the true pair (green/purple) with "no shared corner". L6 card D `6\sqrt2`: `\tfrac23 \cdot 9\sqrt2 = 6\sqrt2`, ✗.
  L7 `9\sqrt2 \div \sqrt3 = 3\sqrt6` in green under it. L8 card "half way" `\dfrac{3\sqrt6}{2}`: segment F–O in red, O pulses, then the second half O–G in green.
- **variant** (L1–3): stage solid without the 9s; L2 T–Bt bracket at the left (x ≈ 130) "6"; L3 opposite faces tinted, "gap = ?". No choices.
- **try2**: pause card `<Countdown seconds={5}>`, variant question visible.
- **variant-ans** (L1–5): L1 O to T and O to P labelled 3, row `3^2 + 3^2 = 18`, `\text{edge} = \sqrt{18} = 3\sqrt2`. L2 `(3\sqrt2)^2 = 18`, `V = 2\cdot\dfrac13\cdot 18\cdot 3 = 36`.
  L3 `\dfrac{\sqrt3}{4}\cdot 18 = \dfrac{9\sqrt3}{2}`. L4 `\dfrac83\cdot\dfrac{9\sqrt3}{2} = 12\sqrt3`, `12\sqrt3\,d = 36`, `d = \dfrac{36}{12\sqrt3} = \dfrac{3}{\sqrt3} = \sqrt3`.
  L5 `2d = 2\sqrt3`, chime at line end.
- **recap** (L1–3): L1 the solid with its center lines, one pyramid out, "V = pyramids × ⅓ × face × d". L2 F–O–G drawn d + d. L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, 1280×720, `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px, left column, two lines): **"Think It's / 9√2?"** with "9√2" in red (choice E, tip to tip).
Figure (right side, an SVG with viewBox `60 170 600 510`, own coordinates, 48 px/unit): the lying solid: T(96,274) Bt(564,576) P(521,293) Q(373,194) R(139,557) U(287,656),
top-face center (330,254), bottom-face center (330,596);
hidden Bt–Q, Bt–R, Q–R dashed; top face green, amber height bracket at x ≈ 600 from y = 254 to y = 596 with "?". No 3√6, no choice row, no captions.

## Title (meta.json)
Pairs considered: (1) "How Tall Is an Octahedron Lying Down? | AMC 10 Geometry" + "Think It's 9√2?" (chosen);
(2) "Eight Triangles, One Gap | AMC 10 Geometry Problem" + "Not Tip to Tip!"; (3) "Octahedron: Face to Face Distance | AMC 10 Geometry" + "Not 9√2!";
(4) "Tip It Over and It Shrinks! | AMC 10 3D Geometry" + "How Tall Now?"; (5) "Split a Solid Into 8 Pyramids | AMC 10 Geometry" + "Where's the Gap?".
(1) beat (3): it asks a picture-able question in 37 characters and still carries the search word "octahedron"; its thumb names the trap without repeating a title word.
Queries: "AMC 10 octahedron problem", "distance between opposite faces of an octahedron", "octahedron volume edge 9"
→ octahedron in the title, "opposite faces" in description line 1, "volume" in line 4.
