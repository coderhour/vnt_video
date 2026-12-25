# Builder brief: 2026-12-25-pyramid-noon-shadow

Question `amc_practice_amc10_geometry_template:c5-132` (AMC 10, level 4)

> A solid regular tetrahedron with edge length \(4\) is held so that two opposite edges (edges with no common corner) are both level, one directly above the other. Sunlight shines straight down. What is the area of its shadow on the flat ground?

Choices: A 4, B 4√2, C 4√3, D 8, E 16. Answer **8, choice D** (index 3).
Core trick: seen from above, the two level edges are the equal, perpendicular DIAGONALS (length 4) of a square, so the area is 4·4/2 = 8.
Second way: the tetrahedron sits in a cube, and the shadow is one cube face with diagonal 4.
Variant (backwards): shadow area 18 → edge **6** (y·y/2 = 18).
`verify.py` asserts every number and prints the figure coordinates. Hook pattern: **trap-first** (shadow = one face, choice C).
Sign-off: `<SignOff text="Now go try the variant again without me!" />`.
Related, not duplicates: `2026-12-15-knife-between-edges` (slice of a tetrahedron), `2026-12-15-tetrahedron-in-a-box` (volume),
`2026-12-25-lamp-over-ball-shadow` (ball under a lamp). Space them apart when publishing.

Title: "Can You Find This Tetrahedron's Shadow? | AMC 10 Geometry" (57 chars). **Thumb hook: "Guess the Shape"**
Pairs considered (title hook → thumb hook):
1. Can You Find This Tetrahedron's Shadow? → Guess the Shape (chosen)
2. Tetrahedron in the Sun: How Big Is Its Shadow? → What Lands Below?
3. 4 Triangle Faces. What Shadow? → Sun Straight Up
4. It Looks Easy: One Solid, One Shadow → How Much Shade?
5. The Shadow Trap: Edge 4, Area? → Same as a Face?
1 beats 2: with the search words it fits in 60 characters, and the thumb adds a second question (the shape) that the title doesn't ask.

## Figures (stage above y ≈ 860 px; line numbers count from 0)
Solid, world units (x right, y away from the camera, z up): top edge from (−2, 0, 2√2) to (2, 0, 2√2); bottom edge from (0, −2, 0) to (0, 2, 0).
No corner letters anywhere (A–E are the choices). Name parts by colour: **top edge purple `#7b61ff`, bottom edge green `#0cc281`**, four slanted edges dark `#333333`.

- **Side view** (intro to try1, start of sol1, sol2-cube, thumb). `px()` in verify.py: yaw 25°, camera raised 22°, 95 px per unit. Pixels:
  top-left (388, 211), top-right (732, 151), bottom-near (640, 495), bottom-far (480, 365).
  Only the edge top-right–bottom-far is hidden: dash it. Front faces: top-left/top-right/bottom-near and top-left/bottom-near/bottom-far; shade them in two tints.
  Ground 2.2 units below the bottom edge; the point under the center is (560, 624). It is held in the air: draw no hands or strings.
  True ground shadow (ONLY from sol1-area on): (388, 654), (640, 688), (732, 594), (480, 559), in that order round the outline.
  Move or scale the whole figure together; never change its proportions.
- **Cube** (sol2), same view: bottom face (388, 460), (640, 495), (732, 400), (480, 365); top face (388, 211), (640, 245), (732, 151), (480, 116).
  Top diagonal (388, 211)–(732, 151), bottom diagonal (640, 495)–(480, 365): exactly the solid's two level edges.
- **View from above**, 150 px per unit, center (560, 470): top edge (260, 470)–(860, 470), bottom edge (560, 170)–(560, 770).
  It is a square standing on a corner. Keep it that way: the diagonals are the level edges. Equation panel from x ≈ 1000.

## Global rules (never show X before Y)
- **The shadow's outline is not drawn before sol1-area L0.** Before that it is a soft, edgeless blur round (560, 624) with a "?".
- No cross of two edges from above before sol1-cross L6 (corner dots appear one at a time, as listed). The word or shape "square" not before sol1-area L1. No cube before sol2-cube.
- 8 appears only as an un-highlighted choice before sol1-area L3.
- Before the pause, nothing may suggest the crossing: no center line between the edges, no 2√2 label.
- Variant: no square before variant-a L0, no 36 or 6 before L2, no 3√2 before L3.
- Every spoken number is on screen at that moment (KaTeX, `\dfrac`, ≥ 48 px).

## Scenes
1. **intro** (2 lines). Frame 0: side view, sun straight overhead with vertical parallel rays, blur on the ground. L0: the faces pulse in turn; one face's triangle floats
   down over the blur as a dashed red outline with "?". L1: a red cross stamps it, `4\sqrt3` in red beside it. The triangle then leaves.
2. **question** (5 lines). Full question card from the first frame (left or right half), side view beside it. L0: label 4 on the top edge. L1: top edge purple, bottom edge green, a small level mark on each.
   L2: rays move down, "area of the shadow = ?". L3: chips A 4, B 4√2, C 4√3, D 8, E 16, each lit as it is read. L4: name line, calm.
3. **asked** (3 lines). L0: a "4" on all six edges. L1: top and bottom edges glow, with tags "top edge" and "bottom edge". L2: blur pulses, "?".
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-above** (4 lines). L0: an eye icon rises to the sun's place; the camera tilts from the side view to straight down. Fade the solid out during the tilt (no edges crossing in transit).
   L1: rays and sight lines shown as the same vertical lines, small side inset. L2: from above, draw ONLY the top edge, purple, label 4.
   L3: draw the bottom edge alone in its own panel at the right, green, label 4, tag "where does it go?". Don't lay it over the top edge yet.
6. **sol1-cross** (7 lines). Side view small at the right, view from above at the left with the top edge only.
   L0: side view: bottom-near corner gets a green dot. L1: side view: its two slanted edges to the top edge's ends light up, "4" and "4".
   L2: side view: the same-height drop from both ends (two equal vertical dashed lines, marked with equal ticks, no numbers). From above: two equal faint segments, same tick mark, no number.
   L3: from above: dashed vertical line through the middle of the top edge, right-angle mark; dot lands at (560, 770).
   L4: second dot lands at (560, 170), with its own two equal faint segments. L5: the green edge joins the dots; a dashed line along the top edge shows it is the green edge's middle line; tick marks 2 and 2 on green.
   L6: both edges bold, 2 and 2 on each, one right-angle mark.
7. **sol1-area** (5 lines). L0: join the four ends, fill the shape dark; inset side view shows the true ground shadow. L1: `4` on both diagonals, tag "square".
   L2: purple edge splits it; the upper triangle lifts a little; base 4, height 2. L3: `\dfrac{4 \cdot 2}{2} = 4`, then `4 + 4 = 8`.
   L4: "Shadow area = 8", choice D green, chime at the END of the line.
8. **sol2-cube** (5 lines). L0: cube in the side view (hidden edges dashed), purple diagonal on the top face. L1: green diagonal on the bottom face, plus a faint ghost of the purple one to show it runs the other way.
   L2: the four slanted edges draw one by one, each on its lit side face. L3: tag "6 equal edges = 6 face diagonals". L4: cube fades to thin lines, solid shaded, tags "top edge", "bottom edge".
9. **sol2-solve** (6 lines). L0: look from above: cube face with the four corner dots; both level edges on it. L1: the face fills dark, `4` on one diagonal.
   L2: sides labelled x, right-angle mark, `x^2 + x^2 = 16` with a small `4^2 = 16`. L3: `2x^2 = 16`, `x^2 = 8`, "area = x² = 8", choice D again, chime at the END of the line.
   L4: chip "Need a height or volume? → Use the cube". L5: cube edge brackets glow, no numbers.
10. **traps** (7 lines), red cards:
    - C (L0–1): L0 one equilateral face, side 4, `\dfrac{\sqrt3}{4} \cdot 4^2 = 4\sqrt3`. L1: left, the solid sitting flat on a face, its shadow is exactly that face, ✓; right, ours with an edge at the bottom, ✗.
    - A, B (L2–4): L2 side view with cube, vertical bracket between the two edges, `x^2 = 8 \Rightarrow x = 2\sqrt2`.
      L3: `\dfrac{2\sqrt2 \cdot 2\sqrt2}{2} = 4` (A), then `\dfrac{4 \cdot 2\sqrt2}{2} = 4\sqrt2` (B). L4: tilt to the view from above; the bracket shrinks to a dot at the crossing.
    - E (L5–6): L5 `4 \cdot 4 = 16` on a square with side 4. L6: our square inside the view from above at the same scale: diagonal 4 lit, slanted edges = sides, `2\sqrt2 < 4`.
11. **variant-q** (2 lines): side view, no edge labels, blur with "area 18" on L1, "edge = ?". Same shape, so tag "not to scale".
12. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant visible.
13. **variant-a** (4 lines). L0: square from above, both diagonals labelled y. L1: `\dfrac{y \cdot y}{2} = 18`. L2: `y \cdot y = 36`, `y = 6`, chime at the END of the line.
    L3: red card: side of the square `3\sqrt2` (since `(3\sqrt2)^2 = 18`), diagonal = edge = 6.
14. **recap** (3 lines). L0: side view tilts to the view from above, corners land as dots, the square closes. L1: level edges light, tag "full length"; then slanted edges, tag "look shorter".
    L2: `<SignOff start={at(scene, 2, 0.1)} …/>`. The chapter must last ≥ 10 s: raise `hold` if the voice comes out short.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook **"Guess the Shape"** at 96 px, "Shape" in red. Figure: the side view, big, under a bright sun with vertical rays, label 4 on the top edge,
edgeless blur on the ground with a big "?". No shadow outline, no triangle, no square, no cube, no 8, no choices, no captions.
