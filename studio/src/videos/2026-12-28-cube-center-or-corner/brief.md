# Build brief: 2026-12-28-cube-center-or-corner

Question `amc_practice_amc10_geometry_template:c5-077` (AMC 10, level 5). Answer **C = 1/2** (index 2). Variant (center vs the 6 face centers) answer **1/8**.
Parent: `2026-11-30-eight-corner-cuts` (edge 6, cuts 4 from the corner, volume 404/3). Reuse its 3D cube, octahedron, tips and `sol2-*` scenes.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px (`\dfrac`),
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A point is chosen at random inside a cube. What is the probability that the point is closer to the center of the cube than to every one of the cube's \(8\) corners?"
Choices: A \(\frac16\), B \(\frac38\), C \(\frac12\), D \(\frac{9}{16}\), E \(\frac23\).

## What differs from the parent
- Nothing is cut in the question: the cuts come from "equally far from the center and a corner", so `sol1-cut` is new.
- Edge **4**, center (2,2,2), cuts x+y+z = **3**; diamond tips **3** from the center, **1** past each face; diamond **36**, tips 6 x 2/3 = **4**, kept **32** of 64.
- The parent's solution 1 (subtract corners, add back overlaps) is NOT used. The parent's solution 2 is solution 1 here. Solution 2 (eight small cubes) is new.
- All choices, traps and the variant are new. Leftovers to grep for: 404, 392, 416, 136, 500, 256, "edge 6", "four units", "volume left", overlap labels.

## The 3D figure
Cube [0,4]^3, corner (0,0,0) = front-left-bottom, x right along the front, y back, z up. Parent's rotation, rescaled to 96 px per unit:
`q = Rx(22deg) · Rz(-35deg) · (x,y,z)`; `screenX = 520 + 96*q[0]`, `screenY = 740 - 96*q[2]` (`screen()` in verify.py asserts that named points don't overlap).
- Corners: (0,0,0)→(520,740), (4,0,0)→(835,823), (0,4,0)→(740,622), (4,4,0)→(1055,705), (0,0,4)→(520,384), (4,0,4)→(835,466), (0,4,4)→(740,266), (4,4,4)→(1055,349). Center (2,2,2)→(787,544).
- Visible faces: front y=0, right x=4, top z=4. Hidden edges dashed, faces lightly translucent. Equation rows at x > 1150.
- Cut at corner (0,0,0): triangle (3,0,0),(0,3,0),(0,0,3). It passes through (1,1,1), halfway to the center.
- Diamond tips: (-1,2,2)→(551,482), (5,2,2)→(1023,606), (2,-1,2)→(622,633), (2,5,2)→(953,456), (2,2,-1)→(787,811), (2,2,5)→(787,277).
- Kept solid (cube AND diamond): 24 vertices, one coordinate 0 or 4, one 2, one 1 or 3; 6 tilted squares (diagonals 2) + 8 hexagons.
- Small cube of corner (0,0,0): [0,2]^3. Its cut is the hexagon through the six orders of (0,1,2), centered on (1,1,1): (0,1,2),(0,2,1),(1,2,0),(2,1,0),(2,0,1),(1,0,2) in order.

## Not on screen too early
- No edge length, coordinates, cut, diamond or small cubes before sol1-cut (intro, question, asked and try1 show the plain cube, center, corners and one point).
- The figure's random point must not suggest a winner by proportion: use (1.2,0.6,2.4) for the fly. The center is nearer (about 1.66 vs 2.09 to (0,0,4)), but show no lengths and no "wins" mark.
- 32 not before sol1-trim L5, 64 not before L6, 1/2 or a tick on C not before the end of L7 (after the pause; hold `\dfrac{32}{64} = ?`).
- The word "half" and any 50/50 split picture not before sol2-flip L2. The inner cube of the variant not before variant-answer L2, 1/8 not before the end of L3.

## Scenes
- **intro** (cube from frame 0, drawn as a room): L0 the fly lands at (1.2,0.6,2.4). Dashed lines to the center (green) and to the corner (0,0,4) (red), no lengths. L1 the 8 corners pulse red, the center green.
- **question**: full question card on the right by ~8 s, cube left. L0 the fly becomes a plain dot. L1 dashed lines from the dot to the center and to all 8 corners. L2-L3 choice row A-E as read, neutral colour. L4 name line.
- **asked**: L0 "center must beat all 8 corners"; one corner flashes and an example dot at (0.5,0.5,0.5) turns grey, "out". L1 `P = \dfrac{\text{volume where the center wins}}{\text{volume of the cube}}`.
- **try1**: pause card with question, choices and plain cube.
- **sol1-cut**: L0 edge label "4". L1 label (0,0,0) and (2,2,2), axes x, y, z. L2 a point (x,y,z) with two dashed lines; rows `\text{corner: } x^2+y^2+z^2` and `\text{center: } (x-2)^2+(y-2)^2+(z-2)^2`. L3 `(x-2)^2 = x^2-4x+4`.
  L4 `\text{center: } x^2+y^2+z^2-4(x+y+z)+12`, with a small `4+4+4=12`. L5 `4(x+y+z) > 12`, then `x+y+z > 3`. L6 the cut triangle draws, brackets "3" on the three edges at (0,0,0), row `x+y+z = 3`.
- **sol1-diamond** (parent's sol2-diamond): L0 the other 7 cuts step in, counter x8. L1 the planes extend into the octahedron. L2 cube + octahedron, common part shaded green. L3 dot at (2,2,2), arrow along -x.
  L4 `x+2+2=3 \Rightarrow x=-1`, bracket "1" from the face to the tip. L5 bracket "3" center to tip (`2+1=3`); split the diamond along the square (-1,2,2),(2,-1,2),(5,2,2),(2,5,2).
- **sol1-trim** (parent's sol2-trim): L0 that square, diagonals "6", `\dfrac{6\cdot6}{2}=18`. L1 `2\cdot\dfrac13\cdot18\cdot3=36`. L2 the six tips turn red, stepped, x6; one bracket "1".
  L3 the pyramid with its tip: heights "3" and "1", diagonals "6" and "2" (same shape, one third the size). L4 `\dfrac{2\cdot2}{2}=2`, `\dfrac13\cdot2\cdot1=\dfrac23`. L5 `6\cdot\dfrac23=4`, `36-4=32`. L6 `4\cdot4\cdot4=64`.
  L7 `\dfrac{32}{64}=\dfrac12`, green badge C.
- **sol2-split**: L0 the 1/2 with a "why?" pill. L1 three cuts through the center, the eight 2 x 2 x 2 cubes pull apart slightly. L2 zoom on [0,2]^3: center (2,2,2) green, corner (0,0,0) red, at opposite ends.
  L3 a dot inside, the other 7 corners grey out. L4 three arrows from the dot, one per direction (x, y, z), each toward the corner's side. L5 "center vs this corner".
- **sol2-flip**: L0 the middle (1,1,1); a dot (0.5,1,0.25) goes straight through it to (1.5,1,1.75), equal ticks on both halves of the segment. L1 the small cube's outline stays, the green and red ends swap.
  L2 the hexagon cut splits the small cube, green part = red part, `\dfrac12` each; then all 8. L3 side pill "matching pieces: solve one".
- **traps** (red cards; strike the wrong idea, not a true equation): L0 D, diamond with red tips, `\dfrac{36}{64}=\dfrac{9}{16}`. L1 B, a tip priced as `2\cdot1` with the `\dfrac13` missing. L2 `6\cdot2=12`, `36-12=24`, `\dfrac{24}{64}=\dfrac38`.
  L3 A, octahedron with tips at the face centers (0,2,2),(4,2,2),(2,0,2),(2,4,2),(2,2,0),(2,2,4). L4 `2\cdot\dfrac13\cdot8\cdot2=\dfrac{32}{3}`, over 64 `=\dfrac16`.
  L5 E, a small cube with "corner's share 1/3" struck, `1-\dfrac13=\dfrac23`, note "it wins 1/2".
- **variant**: L0 the plain cube with its center. L1 the six face centers as red dots. **try2**: the same with the variant question card.
- **variant-answer**: L0 edge "4", bracket "2" from (2,2,2) to (4,2,2). L1 the plane x = 3, bracket "1". L2 all six planes, the cube [1,3]^3 in green, `1+1=2`. L3 `2^3=8`, `\dfrac{8}{64}=\dfrac18`.
- **recap**: L0 two points, a flat cut through the middle at a right angle. L1 the eight small cubes, one lit, then all. L2 `<SignOff text="Happy solving!" />`.

## Traps in one line each
A 1/6: diamond with tips at the face centers · B 3/8: tips without the 1/3 · D 9/16: tips not cut off · E 2/3: corner given 1/3 of its small cube.

## Thumb
Chip "AMC 10 Practice", hook **"Where's the Fly?"** ("Fly?" red). Figure: the cube room, green center, red corners, the fly with dashed lines to the center and one corner. No cut, no diamond, no small cubes, no fraction.

## As built (Composition.tsx)
- Camera `CAM0` k=96 as above; `CAMA` (k=48, cube under the question strip) for asked / pauses; `ZOOM` (k=116, ox 300) for solution 2 (the small cube stays inside the dim big cube, no zoom-in).
- Intro shows the question panel (card + choices) from line 1; question card + choices stay visible in question; asked and pauses use a top strip (card, one row of choices) with the small cube below and the ring on the right.
- sol1-cut shows the triangle cut and its three "3" brackets only at L6; the line-4 narration was shortened ("minus four times the sum, plus twelve").
- sol1-trim reveals 1/2 and the C badge at the end of L7 (after "The answer is C"); `32/64 = ?` is held until then.
- Traps: 2x2 grid of red cards (B, D / E, A), each with a struck choice pill; variant-answer ends with `1/8` + green badge at the end of L3.
- In this projection the plane x+y+z=3 is almost edge-on, so the cut and the hexagon read as slivers; the brackets and labels carry the meaning.

## Changed in review
The intro has one line (question card up at "nearer"). The figure sits 80 px higher: screenY = 660 - 96*q[2], so every y listed above is 80 less. Traps: D and A left, B and E right.
