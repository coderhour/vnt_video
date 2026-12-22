# Builder brief: 2026-12-21-cube-center-twelve-rivals

Question `amc_practice_amc10_mock_test_template:c2-115` (AMC 10, level 5). Answer **C, 1/4** (verify.py asserts it).
Hook pattern: **surprise** (the winning region is a rhombic dodecahedron: 12 rhombus faces, one per rival). Sign-off: "See you at the next one!" (`SignOff text="See you at the next one!"`).
59 lines. Line numbers below are 0-based within each scene (`at(scene, i, t)`).

Title: "A Cube's Center vs 12 Edge Midpoints | AMC 10 Probability" (57 chars). **Thumb hook: "Winning Zone = ?"**
Pairs considered: (1) "12 Rivals vs the Center of a Cube | AMC 10 Probability" / "Who Wins?"; (2) "Closer to the Center Than 12 Midpoints? | AMC 10 Probability" / "Winning Zone?";
(3) chosen; (4) "A Cube's Center Fights 12 Rivals | AMC 10 3D Probability" / "Gem Inside?"; (5) "Random Point in a Cube: Nearest the Center? | AMC 10 Geometry" / "12 vs 1".
Chosen beats (2) because (2) nearly repeats the title of 2026-12-14-closer-to-center ("Closer to the Center Than 5 Points?") and (3) carries the search words "cube", "edge midpoints", "probability".

## Coordinates and projection (use everywhere in 3D)
Cube = [-1,1]^3 (side 2, volume 8), center O = (0,0,0). x = right, y = depth (+y = back), z = up.
Oblique projection: `sx = cx + S*(x + 0.5*y)`, `sy = cy - S*(z + 0.35*y)`, S ≈ 210–230 px, e.g. cx=620, cy=440 (cube spans ~x 300–950, y 120–760).
verify.py checks that with this projection no two of {12 midpoints, 8 corners, 6 face centers, O} land closer than 0.3 units on screen.
Hidden corner = (-1, +1, -1) (back-bottom-left): its 3 edges dashed.
- 12 edge midpoints (rivals, red #ef4343 dots): permutations of (±1, ±1, 0). Groups of 4:
  - standing (vertical) edges: (±1, ±1, 0) -> up-down tube |x|+|y|<1
  - front-to-back edges: (±1, 0, ±1) -> front-to-back tube |x|+|z|<1
  - side-to-side edges: (0, ±1, ±1) -> side-to-side tube |y|+|z|<1
- O: green #0cc281 dot, label "O". One chosen rival M = (1, -1, 0) (front-right standing edge, easiest to see).
- Little cube: [-1/2, 1/2]^3 (purple #7b61ff). Its corners (±1/2, ±1/2, ±1/2) lie ON the walls (ties).
- 6 tips (pyramid apexes) = face centers (±1,0,0), (0,±1,0), (0,0,±1).
- Gem (rhombic dodecahedron) = convex hull of the 8 little-cube corners + 6 tips; 14 vertices, 12 rhombus faces;
  e.g. the face on plane x+y=1 is (1,0,0), (1/2,1/2,1/2), (0,1,0), (1/2,1/2,-1/2).

2D "views" (flat squares, 2x2, ~140–160 px per unit, drawn as a panel to the right of the 3D cube, x ≤ 1880):
- **Top view** (looking down): square [-1,1]^2 with axes x right, y up-on-screen. Standing-edge midpoints appear at the 4 CORNERS (±1,±1).
  Halfway lines: x+y=1 etc. through the side middles (1,0),(0,1),(-1,0),(0,-1) -> diamond |x|+|y|<1. Little cube = square [-1/2,1/2]^2 with corners on the diamond edges.
  Show ONLY the 4 standing-edge midpoints here (the other 8 project onto the side middles = the diamond's tips; drawing them there would confuse). Side middles = small hollow dots.
- Front view (x right, z up): front-to-back midpoints at the corners; same diamond. Side view (y right, z up): side-to-side midpoints at the corners.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Frame 0: 3D cube, O green, 12 red midpoint dots (all there from frame 0).
L0 "Twelve rivals": dots pulse once in sequence. L1: a translucent green gem (rhombic dodecahedron) grows from O; flash one rhombus face outline. No numbers.
**question**: cube left (gem gone), question card right: "A point is chosen at random inside a cube. What is the probability that it is closer to the center of the cube than to every one of the midpoints of the cube's 12 edges?" Up by ~8 s.
L2: choices row (A) 1/8 (B) 1/6 (C) 1/4 (D) 1/3 (E) 1/2, `\dfrac`, ≥ 48 px. No highlight.
**name**: "Hi, I'm Vantee." (shared clip). Keep the cube + card.
**asked**: L0 dashed grey segments O -> each midpoint draw in (12 short "races"). L1 goal chip: "share of the cube where O is closest to everything".
**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-wall** (chapter "Solution 1: halfway walls").
L0 label side "2" on one bottom edge and a chip "Volume = 2 × 2 × 2 = 8". L1 highlight M = (1,-1,0) (bigger red, label "M"), dim other rivals. L2 segment O–M, its midpoint (1/2,-1/2,0) marked, a translucent vertical wall through it perpendicular to OM (plane x−y=1, clipped to the cube: a vertical rectangle from (1,0,±1) to (0,-1,±1)). Shade O's side faint green. L3 small "same height" tick marks: O and M both at z=0 (a horizontal dashed line at z=0 through both), the wall's vertical edges emphasised.
**sol1-top**. L0 camera "looks down": transition to the TOP VIEW panel (keep a small 3D cube thumbnail at left with the 4 standing edges highlighted). L1 four red dots at the corners of the 2x2 square, O at center, side labelled "2".
L2 draw ONE halfway line, for M's corner (1,-1) (bottom-right in this view = front-right in 3D, same M as before): from (1,0) to (0,-1); mark the two side middles. L3 show both distances "1" (O to (1,0), and (1,0) to corner M (1,-1)) as labelled segments. L4 the other 3 lines draw -> green diamond shaded "O wins". L5 back in 3D: the diamond extruded up and down = vertical square tube (diamond cross-section, vertices at (±1,0,z),(0,±1,z)), translucent green.
**sol1-tubes**. L0 the front-to-back tube and the side-to-side tube appear (each a different tint, light), small front/side view insets with their 4 rivals at the corners. L1 the three-way overlap = the gem, solid green; tubes fade.
**sol1-cube**. L0 purple little cube [-1/2,1/2]^3 inside the gem, label "half as wide" / side "1". L1 top-view inset: little square with its corners touching the diamond edges (ring each corner); same in front/side insets. L2 chip "1 × 1 × 1 = 1".
**sol1-pyramid**. L0 highlight the little cube's right face (x=1/2). L1 a slice square at x = 1/2 + t sweeps right, shrinking (side 1−2t), clipped by the two tubes (up-down tube and front-to-back tube; show their walls briefly). L2 the square shrinks to the point (1,0,0) on the big cube's right face (mark it "face center"). L3 the swept volume becomes a solid purple-outlined pyramid; then the 5 other pyramids pop in one at a time (not all at once) on the other faces. L4 corner zone check: a point with x>1/2 and y>1/2 flashes red at the wall (tiny "x + y > 1" label on the top-view inset).
**sol1-volume**. L0 one pyramid isolated: base 1×1, height 1/2 labelled. L1 KaTeX `\dfrac13 \times 1 \times \dfrac12 = \dfrac16`. L2 `6 \times \dfrac16 = 1`. L3 `1 + 1 = 2` (gem). L4 `\dfrac{2}{8} = \dfrac14`, choice C highlights green, chime at END of line, Answer badge.
**sol2** (chapter "Solution 2: fold the pyramids in"). L1 the little cube splits into 6 pyramids from its center (explode slightly). L2 one inner pyramid beside one outer pyramid, both labelled base 1×1, height 1/2, "same!". L3 animate the 6 outer pyramids flipping inward to fill a second little cube (shown beside the first). L4 "2 little cubes" vs the big cube cut into 8 little cubes (2×2×2 grid), 2 of them green: `\dfrac28 = \dfrac14`. L5 chip "Pyramid tips meet at a cube's center -> fold them in".
**traps** (chapter "Common traps"). One red trap card per choice, each with its sum:
- A: `\dfrac18` = little cube only: `\dfrac{1}{8}` (shows the bare purple cube, pyramids crossed out).
- B (L1–L3): octahedron joining the 6 tips (vertices (±1,0,0),(0,±1,0),(0,0,±1)) drawn in red. L2: middle square has vertices (±1,0,0),(0,±1,0), area 2; `2 \times \dfrac13 \times 2 \times 1 = \dfrac43`. L3: `\dfrac{4/3}{8} = \dfrac16`, ring a little-cube corner (1/2,1/2,1/2) poking OUTSIDE the octahedron (1/2+1/2+1/2 = 3/2 > 1).
- D (L4–L6): keep only the 8 front-to-back and side-to-side rivals (standing-edge rivals greyed). Overlap of 2 tubes = double pyramid with 2×2 square base at z=0 (corners (±1,±1,0)) and tips (0,0,±1). L5 `2 \times \dfrac13 \times 4 \times 1 = \dfrac83`. L6 `\dfrac{8/3}{8} = \dfrac13`, then the third (up-down) tube slices it down to the gem.
- E (L7): the 8 corners as red rivals instead; card "racing the corners, not the edge midpoints: 1/2". (verify.py: that region has volume 4.) Keep it a one-line card.
**variant** (chapter "Your turn: a variant"). Cube with only the 4 top-face edge midpoints (1,0,1), (-1,0,1), (0,1,1), (0,-1,1) in red (other 8 removed). L1 question text on screen. Choices not needed.
**try2**: pause card `<Countdown seconds={5}>`, `hold: 5`.
**variant-sol**. L0 FRONT VIEW (x right, z up, square [-1,1]^2): rivals (±1,0,1) at the TOP corners; the other two (0,±1,1) project onto the top middle: draw them faded/hollow there with no label. L1 halfway lines x+z=1 from (1,0) to (0,1) and −x+z=1 from (−1,0) to (0,1): a roof peaking at the top middle; region below shaded green. L2 side view: same roof; then 3D: bottom half box (z from −1 to 0) green, chip "2 × 2 × 1 = 4". L3 the top pyramid: base 2×2 at z=0, apex (0,0,1); `\dfrac13 \times 4 \times 1 = \dfrac43`. L4 `4 + \dfrac43 = \dfrac{16}{3}`, `\dfrac{16/3}{8} = \dfrac23`, chime at end.
**recap** (chapter "Recap"). L0 card: "Closer to A than to B = your side of the halfway wall" with a tiny O–M–wall sketch. L1 three icons: walls -> cubes + pyramids -> compare volumes. L2 `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Global rules
- Never show 1/4, 2/8, "gem volume 2", or highlight choice C before sol1-volume L3/L4 (2 first appears on L3, 1/4 on L4). The intro gem has no numbers.
- Never show 16/3 or 2/3 before variant-sol L4.
- Pyramids appear one at a time (slide/ghost style), never 6 at once on the first build.
- The slice in sol1-pyramid only ever shows valid slices (square side 1−2t, t from 0 to 1/2), never overshoots.
- Every spoken number is on screen: 2, 8, 1, 1/2, 1/3, 1/6, 6, 4/3, 8/3, 16/3, 4, 2/3.
- Spoken "one over four" -> on screen `\dfrac14`; all fractions `\dfrac`, ≥ 48 px.
- Translucent shapes: at most 2 overlapping tints at a time (fade the tubes once the gem is solid).

## Thumb (`<slug>-thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook "Winning Zone = ?" at 96 px (the "?" in red #ef4343). Figure: the big 3D cube (same projection, large, right 60% of the frame), green O at the center,
12 red edge-midpoint dots, thin dashed lines from O to 3–4 front midpoints. No gem, no little cube, no numbers, no choices. Check at scale 0.25.
