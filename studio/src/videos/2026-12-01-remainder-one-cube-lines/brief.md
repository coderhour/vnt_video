# Builder brief: 2026-12-01-remainder-one-cube-lines

Question `amc_practice_amc10_mock_test_template:c2-140`, answer **15 (choice C)**. 60 lines. Hook pattern: trap-first (trap = 12).
`verify.py` asserts everything below (run it; don't change maths or meaning in narration.json).
Title: "21 Dots in a Cube: How Many Lines? | AMC 10 Counting". **Thumb hook: "Think It's 12?"** ("12" in red #ef4343).

## Shared figures

**F1. 3D block (oblique projection, NOT isometric: isometric collapses the (1,1,1) direction to a point).**
Point (x,y,z), x,y,z in 0..3 -> `px = X0 + 130x + 115y`, `py = Y0 - 130z - 70y` (x right, y into depth up-right, z up).
Stage-left placement X0 = 200, Y0 = 780 -> spans x 200..935, y 180..780 (above the caption zone). For full-width scenes X0 = 590.
- Faint cube frame (edges of [0,3]^3) + the 43 unmarked grid points as tiny grey dots, r <= 6 (some unmarked pairs are only 32 px apart).
- 21 marked dots r = 14, coloured by floor (sum): sum 1 = purple #7b61ff (3 dots), sum 4 = green #0cc281 (12 dots), sum 7 = amber #f59e0b (6 dots).
- Projection checked: marked dots >= 70 px apart. Some non-collinear triples land within ~7 px of a straight line on screen, so NEVER
  let the eye judge lines: only draw the real lines listed below as explicit strokes.
- Axis labels x, y, z at the frame ends (48 px).

**F2. A floor laid flat (triangular dot pattern).** Dot (x,y,z) on floor s -> `X = Fx + d*(y + z/2)`, `Y = Fy - d*0.866*z` (x = s - y - z is implied).
This is a similarity of the real tilted plane, so the triangle is equilateral and rows are true. d = 120 for floor 4.
Rows with x fixed are the lines y + z = s - x (parallel to the right-hand edge); y fixed = lines leaning one way; z fixed = horizontal rows.
Label dots with coordinates only when narration says them (>= 48 px labels, put them outside the dot).

## Scenes

**intro** (line 0): F1 full on screen from frame 0, all 21 dots coloured neutral green (floors not revealed yet). Big red "12?" card fades in
on "tempting answer is twelve", crossed with a red strike on "It's wrong". No lines drawn.

**question**: F1 shrinks to the left; right panel question card (KaTeX): "Points \((x,y,z)\), each of \(x,y,z \in \{0,1,2,3\}\)", "\(x+y+z\) leaves remainder 1 when divided by 3",
"21 marked points. How many lines pass through at least 3 of them?" Show each part on the line that reads it (l2, l3, l4). Choice row
A 9 / B 12 / C 15 / D 18 / E 21 on l5-l6. "AMC 10-style" chip on l1 ("Today's AMC 10-style puzzle..."). Card complete by ~8 s.

**asked**: l0: label "4 × 4 × 4 = 64 grid points, 21 marked". l1: draw ONE example real line, e.g. the row (0,1,3),(0,2,2),(0,3,1) and ONE slanted
example (1,0,0)-(2,1,1)-(3,2,2) as dashed grey strokes with a "3+ dots" tag. (Both real lines; do not count them on screen.)

**try1** (pause): question card + choices stay; `<Countdown seconds={5}>`.

**sol1-floors**
- l0: sum labels pop above each dot (sum value, small) OR a running "x + y + z" chip.
- l1: number line 0..9 with 1, 4, 7 circled (remainder 1), others greyed.
- l2: recolour dots by floor (purple/green/amber) and draw each floor as a translucent tilted triangle in F1 (sum 4 plane clipped to the cube is a hexagon-ish shape; just shade the convex hull of each floor's dots). Label "floor 1", "floor 4", "floor 7".
- l3: tally "3 + 12 + 6 = 21".
- l4: two mini icons: a line lying in a sheet (tick "flat"), a line piercing parallel sheets once each (tick "crosses").

**sol1-floor4** (F2, floor 4, centred right; Fx = 820, Fy = 760, d = 120)
- l0: the 15-dot triangle (y,z >= 0, y+z <= 4) appears.
- l1: the 3 corners (y,z) = (0,0), (4,0), (0,4), i.e. (4,0,0), (0,4,0), (0,0,4), turn into red dashed ghosts labelled with coordinates, then fade: "a coordinate of 4: outside".
- l2: 12 green dots remain.
- l3: rows with x fixed light up one at a time with counts: x = 0 -> 3 dots ((0,1,3),(0,2,2),(0,3,1)), x = 1 -> 4, x = 2 -> 3, x = 3 -> 2. Count badges "3, 4, 3, 2".
- l4: the three rows with >= 3 dots (x = 0, 1, 2) stay as solid green strokes, x = 3 row greys out; then the y-fixed and z-fixed families draw in (3 each). Row: "3 × 3 = 9".
  The 9 floor-4 lines: x=0: (0,1,3)(0,2,2)(0,3,1); x=1: (1,0,3)..(1,3,0); x=2: (2,0,2)(2,1,1)(2,2,0); same for y and z.

**sol1-slant** (same F2)
- l0: a dashed red slanted stroke from (2,1,1) in direction (1,1,-2) -> (3,2,-1) (off the floor). Show hop arrow labelled "(1, 1, −2)".
- l1: "changes add to 0: 1 + 1 − 2 = 0", "one change is at least 2" (highlight the −2).
- l2: "two hops: z changes by 4", "but 0 ≤ z ≤ 3" with a red ✗.

**sol1-small**
- l0-l1: F2 for floor 7 (Fx = 620, Fy = 760, d = 120; dots have y,z in 1..3, y+z >= 4: a 6-dot triangle pointing down). Rows x = 1, 2, 3 hold 1, 2, 3 dots; the x = 3 row (3,1,3),(3,2,2),(3,3,1) is a line, and the same in the other two directions = the 3 sides of the triangle. Tally "3 lines".
- l2: floor 1 tiny triangle (1,0,0),(0,1,0),(0,0,1): no three in a row: "0 lines".
- Keep a running tally panel: "floor 4: 9 · floor 7: 3 · floor 1: 0".

**sol1-cross** (back to F1, floors coloured)
- l0: "crossing line: one dot per floor".
- l1: points A (floor 1), B (floor 4), C (floor 7) and hop arrows A->B, B->C each labelled "sum +3".
- l2: "each coordinate: 0 to 3, change ≤ 3 in total -> ≤ 1 per hop".
- l3: "+1 +1 +1 = 3": hop (1,1,1) boxed.
- l4: draw the line (1,0,0) -> (2,1,1) -> (3,2,2), coordinates labelled as they are spoken.
- l5: the other two: (0,1,0)-(1,2,1)-(2,3,2) and (0,0,1)-(1,1,2)-(2,2,3). Badge "3 crossing lines" (purple-green-amber gradient strokes).

**sol1-total** (1 line): "9 + 3 + 0 + 3 = 15" row, then answer badge "15, choice C" with chime at the END of the line (never show 15 before "fifteen").

**sol2-hops**
- l1: a line through grid points with the smallest hop marked.
- l2: "3 dots → ≥ 2 hops, block width 3".
- l3: "each coordinate of a hop: −1, 0 or +1".
- l4: "sum change 1 or 2 → 3 hops between marked dots → 6 hops > 3" red ✗.
- l5: "sum change 0 or 3 → 4 directions".

**sol2-layers**
- l0: direction chips: "(1, −1, 0)", "(1, 0, −1)", "(0, 1, −1)", "(1, 1, 1)".
- l1-l2: four 4×4 grids side by side, labelled z = 0, 1, 2, 3 (each grid spacing 60 px, x right, y UP). Marked dots: x + y ≡ 1 − z (mod 3).
  Highlight the one anti-diagonal (direction (1,−1,0)) with >= 3 dots in each: z=0: x+y = 4 (3 dots); z=1: x+y = 3 (4 dots); z=2: x+y = 2 (3 dots); z=3: x+y = 4 (3 dots). Badge "4 lines".
- l3: "4 × 3 = 12", then "+ 3 along (1, 1, 1)".
- l4: "= 15" (already revealed, fine).

**traps** (four red trap cards, one per line)
- A 9: "floor 4 only: 9" (forgot floor 7's 3).
- B 12: "9 + 3 = 12" (no crossing lines).
- D 18: "9 + 3 + 3 × 2 = 18" (crossing lines counted from both ends).
- E 21: "21 = number of dots" ✗ "a guess, not a count".

**variant**: card "Same block; mark points with x + y + z leaving remainder 0. How many lines pass through at least 3 marked points?" F1 with the 22 remainder-0 dots (sums 0, 3, 6, 9).
**try2** (pause): `<Countdown seconds={5}>`.
**variant-answer**
- l0: number line 0..9 with 0, 3, 6, 9 circled; floor sizes 1, 10, 10, 1.
- l1: F2 floor 3: full 10-dot triangle (rows 4, 3, 2, 1); rows of 4 and 3 highlighted in each direction: "2 × 3 = 6".
- l2: floor 6 mirror triangle "6"; floors 0 and 9 single dots.
- l3: F1: the long diagonal (0,0,0)-(1,1,1)-(2,2,2)-(3,3,3) through 4 floors.
- l4: "6 + 6 + 1 = 13" answer badge with chime at end.

**recap**: l0: "Sort by sum → floors, count rows in each". l1: "Crossing lines: hop forced (1, 1, 1)". l2: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Think It's 12?" (96 px, "12" red). Figure: F1 big (right 60%), 21 dots coloured by floor, ONE crossing line
(1,0,0)-(2,1,1)-(3,2,2) drawn glowing with a "?" next to it. No count, no answer, no choices.
