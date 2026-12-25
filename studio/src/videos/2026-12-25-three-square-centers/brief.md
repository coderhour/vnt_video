# Builder brief: 2026-12-25-three-square-centers

Question `amc_practice_amc10_geometry_template:c5-094` (AMC 10, level 4)

> Right triangle \(ABC\) has legs \(AC=8\) and \(BC=6\). A square is drawn outward on each of its three sides. What is the area of the triangle whose corners are the centers of the three squares?

Choices: A 24, B 36, C 48, D 49, E 50. Answer **49, choice D** (index 3).
Core trick: center of the square on a segment = midpoint, then half the length at a right angle; the triangle of the three centers of outward squares.
Variant: legs 10 and 6 → **64** (base and height both 8√2).
`verify.py` asserts every number below. Hook pattern: **trap-first** (24 = area of the given triangle).
Sign-off: `<SignOff text="You have got this!" />`.
No duplicate found (`2026-11-29-squares-hug-triangle` is a hexagon of outer corners on an equilateral triangle).

Title: "Join the Centers of 3 Squares | AMC 10 Geometry". **Thumb hook: "Think It's 24?"**
Pairs considered (title hook → thumb hook):
1. Join the Centers of 3 Squares → Think It's 24? (chosen)
2. 3 Squares on a Right Triangle: Find the Hidden Area → Join the Dots?
3. The Tilted Square's Center: Where Is It? → Not 24!
4. Squares on 6, 8, 10: Join Their Middles → Which Triangle?
5. Three Squares, One Purple Triangle → How Big?
1 beat 2 because it says the whole puzzle in 30 characters, and the thumb names the trap.

## Figures (maths coordinates, y up, same scale in x and y; stage above y ≈ 860 px)
**Main:** C(0,0), A(8,0), B(0,6).
- Square on AC: (0,0), (8,0), (8,−8), (0,−8), center **P(4,−4)**. Square on BC: (0,0), (0,6), (−6,6), (−6,0), center **Q(−3,3)**.
- Tilted square on AB: A(8,0), (14,8), (6,14), B(0,6), center **R(7,7)**, side 10. Midpoint of AB: M(4,3).
- Purple triangle: P, Q, R. Its side PQ passes exactly through C, and C–R is its height (right angle at C).
- Extents x −6…14, y −8…14. Suggested 33 px per unit with C at px (280, 585): top y = 123, bottom y = 849, right x = 742. Text and equations from x ≈ 860.
- Big square (solution 2): (0,0), (14,0), (14,14), (0,14). The three extra triangle copies: (8,0),(14,0),(14,8); (14,8),(14,14),(6,14); (6,14),(0,14),(0,6).
**Variant:** legs 10 (across) and 6 (up): A(10,0), B(0,6); tilted square (10,0), (16,10), (6,16), (0,6); centers (5,−5), (−3,3), (8,8); big square side 16.
Extents x −6…16, y −10…16: 28 px per unit, C at px (280, 560).
On the figure label A, B, C only. The voice never says P, Q, R, M or A, B, C as points: don't put P, Q, R, M on screen. Choice letters A–C also exist, so keep choices as chips well away from the figure.

Colours: given triangle green `#0cc281`, triangle of centers purple `#7b61ff`, squares thin grey with pale fills, tilted-square steps orange, traps `#ef4343`, correct `#21c45d`.

## Global rules (never show X before Y)
- 49 appears only as an un-highlighted choice chip before sol1-box L6. No "7 × 7 =" product before then (sol1-box L2 shows ½ · 7 · 7 = 24½, never 49).
- (7, 7) not before sol1-tilted L5. Until then the tilted center is an unlabelled dot, no grid numbers on the axes near it. No grid before sol1-easy.
- The fact that P, C, Q are in line, and the right angle at C with the purple height, are NOT marked before sol2-line L2 / L3.
- No 7√2 before sol2-area L2. In the traps 50 is only a trap value.
- The hypotenuse length 10 is not needed; don't label it. Variant: no 8√2, 16, (8, 8) or 64 before variant-a.
- Every spoken number is on screen at that moment (KaTeX, `\dfrac`, ≥ 48 px). Line numbers count from 0.

## Scenes
1. **intro** (1 line). From frame 0: full main figure (triangle, three squares, purple triangle drawn), labels 8 and 6. On "twenty-four": green triangle pulses, red "24?". On "different triangle": outline jumps to the purple triangle with "?".
2. **question** (5 lines). Full prompt card and figure from the first frame. L0: green triangle with right-angle mark, 8 and 6. L1: the three squares pulse one by one. L2: center dots pop, purple triangle draws, "area = ?". L3: chips A 24, B 36, C 48, D 49, E 50. L4: name line, calm.
3. **asked** (2 lines). L0: green tagged "given", purple tagged "area = ?". L1: tilted square highlighted, "?" on its center dot.
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-easy** (3 lines). L0: unit grid and axes fade in, `(0, 0)` at C. L1: square below lit, side 8, dashed step 4 right then 4 down, `(4, -4)`. L2: left square lit, side 6, step 3 left, 3 up, `(-3, 3)`.
6. **sol1-tilted** (6 lines). L0: dot at the middle of the slanted side, step 4 across, 3 up from C, `(4, 3)`. L1: orange step triangle from (4,3) to (0,6): 4 left, 3 up.
   L2: orange segment = half the side (ticks on both halves); a same-length dashed segment from (4,3) to the center, no coordinates. L3: right-angle mark; the step triangle rotates **clockwise 90°** about (4,3), away from the green triangle, and lands on (7,7).
   L4: ghost of the old step, new step labelled 3 right, 4 up. L5: rows `4 + 3 = 7`, `3 + 4 = 7`, label `(7, 7)`.
7. **sol1-box** (7 lines). Fade the squares; keep the purple triangle. L0: box (−3,−4) to (7,7), 10 and 11. L1: `10 × 11 = 110`; three corner triangles tint.
   L2: corner (−3,−4), (4,−4), (−3,3): `½ · 7 · 7 = 24½`. L3: corner (−3,7), (7,7), (−3,3): `½ · 10 · 4 = 20`. L4: corner (7,−4), (7,7), (4,−4): `½ · 3 · 11 = 16½`.
   L5: `24½ + 20 + 16½ = 61`. L6: `110 − 61 = 49`, choice D green, chime at the END of the line.
8. **sol2-wrap** (5 lines). L0: `49 = 7 × 7` with a "?", main figure back, no grid. L1: three copies of the green triangle place around the tilted square, one by one.
   L2: outer square outline, one side split 8 + 6 = 14. At one touching point show the two sharp angles + 90° making a straight edge. L3: the big picture (tilted square + four triangles only) rotates 180° about its center, landing on itself, ghost underneath. L4: center dot pulses, both squares' diagonals cross there.
9. **sol2-line** (4 lines). L0: three lines from C to the centers, drawn in this order: C–P, C–Q, then C–R (the voice says "the first two lines" and "the third line"). L1: extend each faintly to the far corner of its square to show it is half a diagonal; 45° marks: C–P with the leg 8, C–Q with the leg 6, C–R with the leg 8.
   L2: `45° + 90° + 45° = 180°`, arc from C–P through the triangle's corner to C–Q, then the two lines flash as one straight line. L3: angle from C–P to C–R: `45° + 45° = 90°`, right-angle mark, tag "height".
10. **sol2-area** (7 lines). L0: a small square, `diagonal = side × √2`. L1: `½ · 8√2 = 4√2` on C–P, `½ · 6√2 = 3√2` on C–Q. L2: `4√2 + 3√2 = 7√2` along the base. L3: `½ · 14√2 = 7√2` on C–R.
    L4: `7√2 · 7√2 = 49 · 2 = 98`, then `½ · 98 = 49`, chime at end of line. L5: chip "Right angle → lines match up". L6: a clearly not-right triangle with its three squares: the two lines at the corner bend (use angle about 60° there; no numbers); chip "No right angle → coordinates".
11. **traps** (5 lines), one red card per wrong choice with its picture:
    - A: green triangle, `½ · 8 · 6 = 24`. B: left square filled, `6 · 6 = 36`. C: 8 by 6 rectangle on the legs, `8 · 6 = 48`.
    - E (L3–4): L3 purple base and height 7√2, `7√2 ≈ 9.9`, "not 10". L4 `½ · 10 · 10 = 50` crossed out.
12. **variant-q** (1 line): variant figure with labels 10 and 6, "area = ?".
13. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant visible.
14. **variant-a** (5 lines). L0: `½ · 10√2 = 5√2`, `½ · 6√2 = 3√2`, `5√2 + 3√2 = 8√2`. L1: big square side `10 + 6 = 16`, `½ · 16√2 = 8√2`. L2: `8√2 · 8√2 = 128`, `½ · 128 = 64`, chime at end of line.
    L3: grid fades in, `(8, 8)`, box 11 by 13: `143 − 79 = 64` (corners 32 + 27½ + 19½). L4: slanted side pulses with "not needed".
15. **recap** (3 lines). L0: slanted side with its square, midpoint dot. L1: right-angle turn, half-length segment to the center, equal ticks. L2: `<SignOff start={at(scene, 2, 0.1)} …/>`. The chapter must last ≥ 10 s.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook **"Think It's 24?"** at 96 px, "24?" in red. Figure: main figure, big, thick strokes: green triangle with 8 and 6, three pale squares, center dots, bold purple triangle with "?" placed in its upper part (around (4, 4.5), clear of the slanted side). No 49, no (7, 7), no choices, no captions.
