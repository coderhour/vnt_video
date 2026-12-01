# Builder brief: 2026-11-30-eight-corner-cuts

Question `amc_practice_amc10_mixed_template:c2-056` (AMC 10, level 5). Answer **C = 404/3**. Variant answer **256**.
Hook pattern: trap-first (392/3). Sign-off: `<SignOff text="Now go try the variant again without me!" />` on recap line 2.
Thumb hook: **"Think It's 392/3?"** (392/3 in red, set as a stacked fraction or "392/3"). Title: "Slice 8 Corners Off a Cube: Volume Left? | AMC 10 Geometry".
60 lines. `verify.py` asserts everything below (grid brute force, both methods, traps, variant, the 24 vertices of the kept solid).

## The 3D figure (used in almost every scene)

Cube [0,6]^3, corner (0,0,0) = front-left-bottom, x to the right along the front, y going back, z up.
Projection (checked: no two of the 8 cube corners, 24 cut points or 24 solid vertices land within 0.43 units of each other;
an isometric view along (1,1,1) is NOT OK, it puts corner (6,6,6) on top of (0,0,0)):

```
yaw = -35 deg about z, then pitch = 22 deg about x:
q = Rx(22deg) · Rz(-35deg) · (x, y, z);  X = q[0], Y = q[2]
screenX = 520 + 64*X,  screenY = 740 - 64*Y     (fits the octahedron tips too, stays above y 860)
```
Projected cube corners (X, Y): (0,0,0)→(0,0), (6,0,0)→(4.91,-1.29), (0,6,0)→(3.44,1.84), (6,6,0)→(8.36,0.55),
(0,0,6)→(0,5.56), (6,0,6)→(4.91,4.27), (0,6,6)→(3.44,7.40), (6,6,6)→(8.36,6.12). Centre (3,3,3)→(4.18,3.06).
Visible faces: front y=0, right x=6, top z=6. Draw hidden edges dashed; keep faces lightly translucent so the
bottom-face triangles in sol1 can be seen. Use the right half (x > 1150) for equation rows (KaTeX ≥ 48 px, `\dfrac`).

Cut points: at each corner, the 3 points 4 along its edges (at corner (6,0,0): (2,0,0),(6,4,0),(6,0,4) etc.).
Corner piece at (0,0,0) = tetrahedron (0,0,0),(4,0,0),(0,4,0),(0,0,4). Cut triangle (4,0,0),(0,4,0),(0,0,4).
Kept solid = 6 tilted squares (one per face, centred on the face centre, diagonals 4) + 8 hexagons. Its 24 vertices:
one coordinate 0 or 6, one coordinate 3, the third 1 or 5 (e.g. face x=0: (0,1,3),(0,3,1),(0,5,3),(0,3,5)).
Overlap on the front-bottom edge (0,0,0)–(6,0,0): tetrahedron (2,0,0),(4,0,0),(3,1,0),(3,0,1).

## Scenes

**intro** (figure from frame 0): the cube, then the 8 corner pyramids lift away slightly outward (exploded, each in a
soft secondary colour). L0: red trap chip "392/3 ?" on the right. L1: chip strikes through; pulse the 12 edges (one red
glint on the front-bottom edge where two pieces will overlap; do not show the overlap volume or 404/3).

**question**: full question card on the right by ~8 s, cube on the left. L0: label edge "6" on the front-bottom edge.
L1: at corner (0,0,0) mark the 3 dots (4,0,0),(0,4,0),(0,0,4) with "4" brackets along the 3 edges. L2: draw the cut
triangle through them, shade the corner tetrahedron, slide it out. L3: the other 7 cuts appear one by one (step, not all
at once). L4–L5: choice row A–E as `\dfrac{136}{3}`, `\dfrac{392}{3}`, `\dfrac{404}{3}`, `\dfrac{416}{3}`, `\dfrac{500}{3}`
(neutral colour, no highlight). L6: name line.

**asked**: L0 "6 × 6 × 6" under the cube. L1: highlight one "4" bracket and the goal pill "Volume left = ?".

**try1**: pause card, `<Countdown seconds={5}>`, cube with cuts and the choices still visible.

**sol1-corner**: zoom onto corner (0,0,0), axes x, y, z labelled. L1: label the 3 points (4,0,0), (0,4,0), (0,0,4).
L2: row `x+y+z=4`, then `x+y+z\le 4` with the piece shaded. L3: shade the base triangle on the bottom face (legs 4 and 4,
right-angle mark at the corner), row `\tfrac12\cdot4\cdot4=8` (use \dfrac). L4: draw the height 4 along the z edge, row
`V=\dfrac13\cdot\text{base}\cdot\text{height}`. L5: `\dfrac13\cdot8\cdot4=\dfrac{32}{3}`, then `8\cdot\dfrac{32}{3}=\dfrac{256}{3}`.

**sol1-overlap**: back to the whole cube, then zoom the front-bottom edge (0,0,0)–(6,0,0). L0: from each end a "4"
bracket (left piece green-ish, right piece purple). L1: brackets overlap; row `4+4=8>6`. L2: highlight the stretch 2→4
on the edge (ticks at 0, 2, 3, 4, 6). L3: at x=3 show the reach "1" sideways (dot (3,1,0) on the bottom face and (3,0,1)
on the front face); row `4-3=1`. L4: shade the overlap tetrahedron (2,0,0),(4,0,0),(3,1,0),(3,0,1) in red-orange;
draw its base triangle (2,0,0),(4,0,0),(3,1,0): base "2", height "1", row `\dfrac12\cdot2\cdot1=1`. L5: height "1" from
(3,0,0) up to (3,0,1); row `\dfrac13\cdot1\cdot1=\dfrac13`.

**sol1-total**: L0: the overlap glint appears on each of the 12 edges in turn (stepped, with a ×12 counter). L1: highlight
corners (0,0,0) and (6,6,0) (across the bottom face); draw the walk along the edges 6 + 6 = "12", vs "4 + 4 = 8". L2: three
corners (0,0,0), (6,0,0), (0,6,0): the pair (6,0,0)/(0,6,0) is across a face, so a red "never meet" link. L3: row
`-\dfrac{256}{3}+12\cdot\dfrac13`. L4: `216=\dfrac{648}{3}`. L5: `\dfrac{648-256+12}{3}`. L6: `=\dfrac{404}{3}` green
answer badge "C", chime at END of line 6.

**sol2-diamond**: fade the cube to an outline. L0–L1: extend the 8 cut planes into the octahedron with tips
(-2,3,3),(8,3,3),(3,-2,3),(3,8,3),(3,3,-2),(3,3,8) (projected: (0.08,4.13),(8.27,1.98),(1.31,1.52),(7.05,4.59),
(4.18,-1.58),(4.18,7.69)). L2: cube + octahedron together; their common part (the kept solid, 24 vertices above) shaded.
L3: dot at the centre (3,3,3), arrow toward the face x=0 (along -x, y=z=3). L4: row `x+3+3=4\Rightarrow x=-2`, the tip
(-2,3,3) poking 2 out of that face, bracket "2". L5: bracket "5" centre→tip; show the octahedron as 2 square pyramids
(split along the middle square through the 4 tips (−2,3,3),(3,−2,3),(8,3,3),(3,8,3)).

**sol2-trim**: L0: the middle square with diagonals 10 and 10, row `\dfrac{10\cdot10}{2}=50`. L1:
`2\cdot\dfrac13\cdot50\cdot5=\dfrac{500}{3}`. L2: the 6 tips outside the cube turn red (step them, ×6 counter).
L3: one tip: square on the face, diagonals 4 (the tilted square on face x=0), height 2; row `\dfrac{4\cdot4}{2}=8`.
L4: `\dfrac13\cdot8\cdot2=\dfrac{16}{3}`, `6\cdot\dfrac{16}{3}=32`. L5: `\dfrac{500}{3}-\dfrac{96}{3}=\dfrac{404}{3}` green.
L6: small side pill "messy overlaps → one big shape, then trim".

**traps** (red trap cards, each with its sum):
- L0 B: `216-\dfrac{256}{3}=\dfrac{392}{3}` ("forgot the overlaps").
- L1 D: `\dfrac{392}{3}+2\cdot12\cdot\dfrac13=\dfrac{416}{3}` ("added back twice").
- L2 A: a 4×4 SQUARE-based pyramid sketch, `\dfrac13\cdot16\cdot4=\dfrac{64}{3}`. L3: `216-8\cdot\dfrac{64}{3}=\dfrac{648-512}{3}=\dfrac{136}{3}`.
- L4 E: the octahedron alone with its 6 red tips still on, card `\dfrac{500}{3}` ("forgot the cube's faces").

**variant**: new cube, edge "8", cuts "6" from each corner (same projection, scale 64·6/8 = 48 px/unit).
**try2**: pause card `<Countdown seconds={5}>`, the variant figure visible.
**variant-answer**: L0 `\dfrac12\cdot6\cdot6=18`, `\dfrac13\cdot18\cdot6=36`, `8\cdot36=288`. L1: edge ticks 0, 2, 4, 6, 8;
`6+6=12`, overlap 2→6 ("4"). L2: overlap tetrahedron (2,0,0),(6,0,0),(4,2,0),(4,0,2): base area 4, height 2,
`\dfrac13\cdot4\cdot2=\dfrac83`, `12\cdot\dfrac83=32`. L3: `288-32=256` (removed). L4: `8^3=512`, `512-256=256` green, chime at end.

**recap**: L0 rule card "Subtract the pieces, add back each overlap once." L1 "First: which pieces can meet?" with the
cube and the 12 edge overlaps glowing. L2: `<SignOff text="Now go try the variant again without me!" />`.

## Thumb (`Thumb` export, `ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook "Think It's 392/3?" at 96 px, "392/3" in red (#ef4343). Figure: the big cube (same
projection) with its 8 corner pyramids pulled slightly outward, and one red overlap sliver glowing on the front-bottom
edge. No 404/3, no choice row, no captions.
