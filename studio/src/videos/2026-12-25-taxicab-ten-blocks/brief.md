# Builder brief: 2026-12-25-taxicab-ten-blocks

Question `amc_practice_amc10_geometry_template:c5-123` (AMC 10, level 4).
Prompt: The taxicab distance between points (a,b) and (c,d) is |a−c|+|b−d|. Let A=(0,0) and B=(4,2). What is the area of the region of points P whose taxicab distances to A and to B add up to at most 10?
Core trick: the sum of the two taxicab distances is constant on the rectangle with corners A and B, and each unit outside costs 2.
Choices (fixed order): A 24, B 32, **C 40 (correct)**, D 48, E 50.
Variant: A=(1,1), B=(4,3), total at most 11 → **54**.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **trap-first** (as assigned).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "Taxicab Distance to 2 Points: What Area? | AMC 10 Geometry" (bare puzzle). **Thumb hook: "Where Can P Go?"**
Pairs considered: (1) the chosen one; (2) "Two Taxi Rides, 10 Blocks: What Area? | AMC 10 Geometry" + "Where can P go?"; (3) "40 or 50? A Taxicab Area Puzzle | AMC 10 Geometry" + "Tilted square?"; (4) "It Looks Like a Diamond: Taxicab Area | AMC 10 Geometry" + "Is it, though?"; (5) "The Taxicab Trap: How Big Is the Region? | AMC 10 Geometry" + "10 blocks, max".
(1) beat (2) because "taxicab distance" is the exact phrase people search, and "rides" suggests a route rather than a set of points.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: A and everything measured to A purple `#7b61ff`; B and everything measured to B blue (theme.ts); P orange (not the error red). Rectangle AB green `#0cc281`; strips light green; corner triangles yellow/amber. Same colours for the same pieces in Solution 1, traps and the variant.
- **Never show the octagon, its slanted edges, or any corner triangle before `sol1-corners[3]`.** No helper rectangle before `sol1-inside[1]`.
- **Never highlight choice C or write "= 40" before `sol1-corners[5]`.** 40 is only a choice chip before that.
- The intro may show the tilted square (the trap). It must never look like the right region again: red dashed outline whenever it is on screen.
- Variant: no rectangle, strips or 54 before `variant-a`.
- Taxicab routes are right-angled paths along the grid, never straight diagonals. Draw them with a small gap where the A route and the B route would overlap.
- The region is filled (all real points), not only grid dots. Never imply lattice points only.
- Maths ≥ 48 px, `\dfrac`, panel rows end before x ≈ 1880, stage above y ≈ 860. KaTeX in JS strings needs doubled backslashes.

## Coordinate frames (maths y up; screen X = ox + U·x, Y = oy − U·y)
- **Main** (question, asked, sol1, sol2): U = 90, origin (380, 560), show x −3…7, y −3…5. Spans X 110–1010, Y 110–830. A (380, 560), B (740, 380). Right panel from X ≈ 1100.
- **Trap frame** (intro and traps): U = 66, origin (380, 520), show x −3…7, y −4…6. Spans X 182–842, Y 124–784.
- **Variant**: U = 80, origin (340, 640), show x −3…8, y −2…6. Spans X 100–980, Y 160–800.
- Light grid lines each unit, axes darker, ticks labelled. If the chapter pill covers the top left, move the whole frame, never stretch one axis.

## Pieces (maths coordinates)
- Rectangle: (0,0) (4,0) (4,2) (0,2), area 8.
- Strips: top x 0…4, y 2…4 (8); bottom x 0…4, y −2…0 (8); left x −2…0, y 0…2 (4); right x 4…6, y 0…2 (4).
- Corner triangles (area 2 each): (4,2)(6,2)(4,4); (0,2)(−2,2)(0,4); (0,0)(−2,0)(0,−2); (4,0)(6,0)(4,−2).
- Region (octagon): (0,−2) (4,−2) (6,0) (6,2) (4,4) (0,4) (−2,2) (−2,0). All eight corners have a total of 10.
- Box: x −2…6, y −2…4 (8 × 6 = 48).
- Trap square: (7,1) (2,6) (−3,1) (2,−4), centre (2,1), area 50. The left and right corners have a total of 12, the top and bottom ones 14 (all over 10).

## Scenes
**intro** (≤ 8 s, trap frame). Frame 0: grid, A, B and the red dashed tilted square, "area 50?" inside. On the right: "to A + to B ≤ 10". Line 1: red strike through "50"; the four corners of the tilted square pulse. No totals yet.

**question** (main frame, tilted square gone): full question card on the right from the scene's first frame, with the prompt text and |a−c| + |b−d|.
- line 0: a neutral example route: "across + up or down" beside |a−c| + |b−d|.
- line 1: A (0, 0) and B (4, 2) pulse with labels. Line 2: "(P to A) + (P to B) ≤ 10" highlighted. Line 3: "area = ?" underlined.
- line 4: chips A–E light in turn. Line 5 (name line): nothing new.

**asked**: P at (5, 1).
- line 0: purple route from P to A: 5 across, 1 down; "5 + 1 = 6".
- line 1: blue route from P to B: 1 across (left), 1 up; "1 + 1 = 2".
- line 2: "6 + 2 = 8 ≤ 10 ✓"; P gets a green tick; "area of ALL such points = ?".

**try1** (pause): `<Countdown seconds={5}>`, question, figure and choices visible.

**sol1-inside** (chapter):
- line 1: rectangle draws itself, sides labelled 4 and 2, "area 8" inside.
- line 2: P appears at (2.5, 1.5); route A → P (right 2.5, up 1.5), then P → B (right 1.5, up 0.5).
- line 3: across parts slide to the bottom side "4 across", up parts to the right side "2 up"; "4 + 2 = 6".
- line 4: P glides around the rectangle, inside and along the sides, with a live readout "total = 6" that never changes.

**sol1-step**:
- line 0: P sits on the right side at (4, 1), readout "total 6", then steps to (5, 1).
- line 1: "+1 to A", "+1 to B" in their colours; "6 + 2 = 8" (same spot as in `asked`).
- line 2: four arrows, one out of each side, each tagged "+2".
- line 3: P at (4.5, 1): "half a step: +1", total 7.
- line 4: panel "10 − 6 = 4 spare", then "4 ÷ 2 = 2 steps".

**sol1-strips**: a running sum builds on the right.
- line 0: top strip grows up from the rectangle, "4 × 2 = 8". Line 1: bottom strip, "8 + 8 = 16".
- line 2: left and right strips, "2 × 2 = 4" each, "4 + 4 = 8".
- line 3: "8 + 16 + 8 = 32"; the four empty corners get a pulsing "?".

**sol1-corners** (the aha beat):
- line 0: zoom towards B's corner; P moves right then up from B.
- line 1: "right + up ≤ 2".
- line 2: dots land on (6, 2), (5, 3), (4, 4) on the words, each with "total 10".
- line 3: a slanted line joins the three dots, then the triangle fills. Outside the line stays empty.
- line 4: "2 × 2 / 2 = 2" (`\dfrac{2 \times 2}{2}`); the other three triangles fill, "4 × 2 = 8". Zoom back out: the full region.
- line 5: "32 + 8 = 40" → chip **40 · C**, light confetti, chime at the END of the line.

**sol2-box** (chapter): fresh main frame with only A and B. Panel has two rows: "across part" |x| + |x − 4| and "up-down part" |y| + |y − 2|.
- line 1: heights of A and B marked on the y-axis (0 and 2), "up-down ≥ 2".
- line 2: "across ≤ 10 − 2 = 8", "8 − 4 = 4 extra".
- line 3: "4 ÷ 2 = 2 steps past either side"; vertical lines at x = −2 and x = 6; "−2 ≤ x ≤ 6".
- line 4: panel "up-down ≤ 10 − 4 = 6, 6 − 2 = 4 extra, 2 steps"; horizontal lines at y = −2 and y = 4; "−2 ≤ y ≤ 4". The box closes.

**sol2-trim**:
- line 0: "8 × 6 = 48". Line 1: corner (6, 4) goes red: "to A: 6 + 4 = 10", "to B: 2 + 2 = 4", "14 > 10 ✗".
- line 2: dots (6, 2) "8 + 2 = 10" and (4, 4) "8 + 2 = 10".
- line 3: a point walks (6, 2) → (5, 2) → (5, 3) → (4, 3) → (4, 4) as a faint staircase, "left −2, up +2"; then the straight edge draws.
- line 4: the four corner triangles fall off; "48 − 4 × 2 = 48 − 8 = 40".
- line 5: two tip cards: "Box: quick to add up", "Pieces: shows why".

**traps** (chapter, trap frame): figure on the left, cards on the right, each struck red after its line.
- line 0, E: red dashed tilted square with "5" from the centre (2, 1) to (7, 1); "10 × 10 / 2 = 50".
- line 1: corner (7, 1): "to A 7 + 1 = 8", "to B 3 + 1 = 4", "8 + 4 = 12 > 10". Faint true region inside for comparison (all of it lies within the square).
- line 2, D: the box, corners drawn as 2 × 2 squares: "32 + 4 × 4 = 48".
- line 3, B: rectangle and four strips lit, corners dark: "8 + 16 + 8 = 32".
- line 4, A: rectangle, top and bottom strips lit: "8 + 16 = 24".

**variant-q** (chapter, variant frame): A (1, 1), B (4, 3); line 1 "(P to A) + (P to B) ≤ 11"; line 2 "area = ?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**: rectangle x 1…4, y 1…3.
- line 0: "3 × 2 = 6", "total inside: 3 + 2 = 5". Line 1: "11 − 5 = 6 spare", "6 ÷ 2 = 3 steps".
- line 2: top strip y 3…6 and bottom strip y −2…1: "3 × 3 = 9" each; then on "three by two" the left strip x −2…1 and right strip x 4…7, "3 × 2 = 6" each; "9 + 9 + 6 + 6 = 30".
- line 3: triangles with legs 3: `4 \times \dfrac{3 \times 3}{2} = 18`. Region corners: (1,−2) (4,−2) (7,1) (7,3) (4,6) (1,6) (−2,3) (−2,1).
- line 4: "6 + 30 + 18 = 54", chip **54**, chime at END of the line. Small screen-only check: "box: 9 × 8 − 18 = 54 ✓".

**recap** (chapter): line 0: the main region, rectangle glows "total 6", one arrow out "+2". Line 1: the three piece types light in turn (rectangle, strips, triangles). Line 2: `SignOff`. Check the chapter is ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Where Can P Go?" at 96 px, "Go?" in red. Figure: a big street-style grid with A (0, 0) and B (4, 2) as large dots, an orange P at (5, 1), and the two right-angled routes from P in purple and blue. One large label "total ≤ 10". No rectangle, no region outline, no tilted square, no 40, no choices. Check it at scale 0.25.
