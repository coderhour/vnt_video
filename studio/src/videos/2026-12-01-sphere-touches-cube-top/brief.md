# Builder brief: 2026-12-01-sphere-touches-cube-top

Question `amc_practice_amc10_geometry_template:c3-003`: cube ABCDEFGH, edge 12 (bottom ABCD, top EFGH, AE/BF/CG/DH vertical). M = midpoint of BC,
N = midpoint of CD. A sphere passes through A, M, N and is tangent to the plane of the top face. Radius? Choices A 97/12 (correct, correct_index 0),
B 33/4, C 17/2, D 9, E 39/4. `verify.py` passes (sympy solves the full 3D system: unique sphere, centre (5, 5, 47/12), R = 97/12; variant R = 13).
The bank question has NO figure: draw the cube yourself (coordinates below).
60 narration lines, `caption_digits: true`. Hook pattern: **trap-first** (as assigned; the trap = 9, the "centre in the middle of the floor" sphere).
Sign-off: `<SignOff start={at(scene, 1, 0.1)} text="Keep exploring!" />` on L60.
Title: "Sphere Through 3 Cube Points: It's Not 9 | AMC 10 Geometry". **Thumb hook: "Where's the Center?"** (shares no word with the title).

Key teaching idea: every choice = (r² + 144)/24 with a different floor-circle r². The 3D step is the same for all; the trap is the floor circle.

## Figure 1: the 3D cube (oblique, screen px, y down)
screen = (700, 740) + x·(40, 0) + y·(22, −14) + z·(0, −40), with maths coords A=(0,0,0), B=(12,0,0), C=(12,12,0), D=(0,12,0), z up.
- A (700, 740), B (1180, 740), C (1444, 572), D (964, 572); E (700, 260), F (1180, 260), G (1444, 92), H (964, 92).
- Hidden edges (dashed): A–D, D–C, D–H. M = (1312, 656) on BC, N = (1204, 572) on CD (N sits on the back edge, dashed edge: still label it, label offset up-right).
- Q = floor point (5,5,0) → (1010, 670). Sphere centre P = (5,5,47/12) → (1010, 513.3). Tangent point T = (5,5,12) → (1010, 190) on the top face.
- Sphere: circle centre (1010, 513), radius 323 px (R ≈ 8.08 × 40), light purple fill ~12 % opacity, stroke #7b61ff. Lowest point y ≈ 837 (stays above 860).
  It really does poke out of the cube on the left, front and below (R > 6): that is correct, don't shrink it. Optional dashed "equator" ellipse for a 3D hint.
- Floor circle (where the sphere cuts the floor): centre Q, radius √50 ≈ 7.07 units; in this projection it is an ellipse — draw it by projecting
  points (5 + √50 cos θ, 5 + √50 sin θ, 0), not as a screen circle. Green #0cc281.
- Dots A, M, N in red-ish accent while asked; T marked with a small tick on the top face ("touches").
- Keep the right panel for KaTeX rows only when the 3D cube is shrunk (scale 0.7 about A and shift left) — otherwise the cube occupies x 700–1444.

## Figure 2: floor top view (maths coords y up; 2D square)
Square side 12 units at ~50 px/unit, e.g. A at screen (260, 790), B (860, 790), C (860, 190), D (260, 190) (screen y = 790 − 50·y).
- M (12,6) → (860, 490); N (6,12) → (560, 190); diagonal A–C dashed.
- Circle centre (5,5) → (510, 540), radius √50·50 ≈ 353.6 px. The circle crosses BC at y = 4 and y = 6 (=M), and CD at x = 4 and x = 6 (=N):
  it bulges just 0.07 units past the edges between those points. That is TRUE geometry: draw the whole circle, don't clip or fudge it.
- Face middle (6,6) → (560, 490) (trap D) sits close to (5,5): use distinct colours (red for (6,6), green for (5,5)).
- K = (9,9) → (710, 340), midpoint of MN; far end of the diameter on the diagonal (10,10) → (760, 290).
- Right panel x 1000–1880 for rows, ≥ 56 px, one idea per row, stage above y ≈ 860.

## Figure 3: vertical slice through P (2D, y up)
Horizontal line "floor" (z = 0) and "ceiling" (z = 12), ~30 px/unit so the big circle fits: centre P at height 47/12 ≈ 3.92, radius R ≈ 8.08;
the circle touches the ceiling at T and reaches down to z = 12 − 2R ≈ −4.17 (below the floor line). Floor chord: half-length √50 ≈ 7.07 each side of Q.
Example: floor at screen y = 560, Q (700, 560), P (700, 442.5), T (700, 200), circle radius 242.5, bottom (700, 685), floor chord ends (487.9, 560) and (912.1, 560).
Check: P to chord end = √(50 + 3.92²) = 8.08 ✓.

## Scenes
**intro** (L1, chapter "The question"): Figure 1 on screen at frame 0 with the sphere. A red chip "R = 9?"; on "It's wrong" a red strike. On "the cube's floor" the
floor face ABCD flashes (light fill). No correct value shown.
**question** (L2–9): full question card by ~8 s (prompt text left/top, Figure 1 right or scaled). L2 label A, B, C, D (bottom) + "12" on edge AB. L3 label E, F, G, H.
L4 dots + labels M on BC, N on CD (tick marks for the halves: 6 | 6). L5 dots A, M, N pulse; sphere fades in; T marked on top face. L6 Mark-sweep "radius".
L7–8 choice row: A `\dfrac{97}{12}` B `\dfrac{33}{4}` C `\dfrac{17}{2}` D `9` E `\dfrac{39}{4}`, each highlighted as read. L9 name line, no change.
**asked** (L10–11): L10 floor shaded "floor", top face shaded "ceiling", A/M/N dots on the floor, T on the ceiling. L11 radius P→T labelled R (purple).
**try1** (L12): pause card `hold 5`, `<Countdown seconds={5}>`, question + choices visible.

**sol1-slice** (chapter "Solution 1: floor circle, then 3D") L13–16: L13 small side-demo: a ball cut by a flat plane → the cut circle (green). L14 dashed vertical line from ball
centre to circle centre (right-angle mark). L15 back to Figure 1: the floor circle ellipse through A, M, N appears; Q and P joined by a dashed vertical. L16 two step chips
"1 floor circle" / "2 go up to 3D".
**sol1-floor** L17–24: switch to Figure 2 (top view). L17 labels A (0,0), B (12,0), D (0,12). L18 C (12,12), M (12,6), N (6,12). L19 diagonal AC dashed; M and N reflect onto
each other (a mirror flip animation across AC, arrow M↔N). L20 a dot slides along AC labelled (t, t) — STEP, don't sweep to 5 (no early answer); park it at an unlabelled spot.
L21 segment centre→A (green) + row `d_A^2=t^2+t^2`. L22 segment centre→M (purple) + row `d_M^2=(12-t)^2+(6-t)^2`.
L23 rows: `2t^2=(144-24t+t^2)+(36-12t+t^2)` → `0=180-36t` → `36t=180` (show the expanded middle row). L24 `t=5`, dot jumps to (5,5), row `r^2=25+25=50`, full green circle
through A, M, N.
**sol1-3d** L25–32: back to Figure 1. L25 P above Q, dashed vertical Q→P. L26 brackets: P→T labelled R, Q→P labelled `12-R`, total 12 (floor to ceiling).
L27 shade right triangle P–Q–A (right-angle mark at Q). L28 legs labelled `12-R` and `\sqrt{50}`, hypotenuse PA labelled R. Rows L29 `R^2=50+(12-R)^2`,
L30 `R^2=50+144-24R+R^2`, L31 `24R=194` (cancel R² with \cancel on BOTH sides), L32 `R=\dfrac{194}{24}=\dfrac{97}{12}` — answer reveal (strong motion beat),
choice A chip green, chime at END of L32.
**sol2-floor** (chapter "Solution 2: the chord trick, twice") L33–39: L33 title card "Crossing chords". L34 demo circle with two chords crossing at X, pieces a, b and c, d,
row `a\cdot b=c\cdot d`. L35 Figure 2: diagonal drawn as a diameter from A to (10,10) (end not labelled with coordinates). L36 chord MN, K (9,9) with right-angle mark.
L37 brackets: AK `9\sqrt2`, KM `3\sqrt2` (and KN `3\sqrt2`). L38 bracket K→far end labelled x; row `9\sqrt2\cdot x=(3\sqrt2)^2`. L39 rows `=18`, `x=\sqrt2`,
diameter `10\sqrt2`, `r=5\sqrt2`, `r^2=50` ✓.
**sol2-vertical** L40–45: Figure 3. L40 big circle radius R, centre P. L41 vertical diameter from T (ceiling, height 12) down, bracket "2R". L42 floor line crossing it at Q;
brackets "12" (Q→T) and `2R-12` (Q→bottom). L43 floor chord halves `\sqrt{50}` and `\sqrt{50}`; row `12(2R-12)=50`. L44 rows `2R-12=\dfrac{25}{6}`,
`2R=\dfrac{97}{6}`, `R=\dfrac{97}{12}` green + "same answer". L45 chip "symmetry → diameter → chords".
**traps** (chapter "Common traps") L46–52: L46 big row `R=\dfrac{r^2+144}{24}` with r² highlighted as the only input; a 5-row table r² → R:
50 → 97/12 ✓(green), 54 → 33/4, 60 → 17/2, 72 → 9, 90 → 39/4 (rows fill in as each trap is named; 50 row shown first).
- D (L47–48): Figure 2 small: red dot (6,6) at the face middle, segments to A labelled `\sqrt{72}` and to M labelled `6`; red ✗ "not equal". 72 → 9 row.
- C (L49–50): equilateral rule card `r^2=\dfrac{\text{side}^2}{3}=\dfrac{180}{3}=60` → 17/2; L50 triangle AMN with side labels AM `\sqrt{180}`, AN `\sqrt{180}`, MN `\sqrt{72}`, red "not equilateral".
- B (L51): AMN shaded, area `144-36-36-18=54` (square minus three corner triangles: ½·12·6, ½·12·6, ½·6·6), row r² = 54 → 33/4, red "area ≠ radius²".
- E (L52): `\dfrac{AM^2}{2}=\dfrac{180}{2}=90` → 39/4 (worded on screen as "what you'd get if…").
**variant** (chapter "Your turn: a variant") L53: new card, cube edge 16 (Figure 1 scaled, label "16"), dots A, C, M (M midpoint of BC), sphere touching the top.
**try2** L54 pause card hold 5, `<Countdown seconds={5}>`.
**variant-sol** L55–58: top view 16×16 (A (0,0), C (16,16), M (16,8)). L55 label C and M. L56 horizontal dashed line y = 12 (perpendicular bisector of CM, midpoint (16,12)),
centre dot at (4,12) appears on "four twelve"; segments to A, C, M. L57 row `r^2=4^2+12^2=16+144=160`. L58 row `16(2R-16)=160` → `2R-16=10` → `R=13` (green, chime at END).
Check: (4,12) is √160 from A, C (16,16) and M (16,8) — all three.
**recap** (chapter "Recap") L59: card "1. Floor circle first  2. One right triangle (or chords)". L60 SignOff.

## Thumb (`Thumb` on `ThumbFrame`, chip "AMC 10 Practice")
Hook "Where's the Center?" 96 px ("Center?" in purple). Figure: big Figure 1 cube with the purple sphere, dots A, M, N on the floor, and two candidate centre dots on the
floor: a red one at the face middle (6,6) with a red "?" and nothing at (5,5) — or just a "?" at the floor centre. No numbers, no radius, no choices.
