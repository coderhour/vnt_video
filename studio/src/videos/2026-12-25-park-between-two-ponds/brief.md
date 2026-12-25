# Builder brief: 2026-12-25-park-between-two-ponds

Question `amc_practice_amc10_geometry_template:c2-049` (AMC 10-style, level 4)
Prompt: Right triangle \(ABC\) has its right angle at \(C\), and its inscribed circle has radius \(2\). Another circle lies on the other side of line \(AB\) from \(C\) and is tangent to line \(AB\), line \(CA\) and line \(CB\). Its radius is \(12\). What is the area of \(\triangle ABC\)?
Choices: A 12 | B 20 | **C 24 (correct)** | D 48 | E 60. Variant (area 60, big radius 20, hypotenuse?): **17**.
Core trick: the outer circle's tangent length from C is half the perimeter, so area = inradius x outer radius.

`verify.py` asserts every number below. L0 = first line of a scene. App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the line `CHAPTERS` in meta.json with the chapter lines from tts.py.
Hook pattern: real-world setup, as assigned (park and two ponds). Sign-off: "See you at the next one!".
Related but different: `2026-12-22-four-circles-three-lines` (sides known, radii wanted; here radii known, area wanted), `2026-12-15-incircle-excircle-gap` (60° angle).

Title: "Two Circles Trap a Right Triangle | AMC 10 Geometry". **Thumb hook: "No Side Lengths?"** It beat the runner-up because it names what makes the puzzle look impossible, while the title gives the picture.
Other pairs: "Small Circle 2, Giant Circle 12: Area? | AMC 10 Geometry" + "Think it's 48?" (runner-up; a wrong number needs the choices to mean anything); "A Triangle Between Two Circles | AMC 10 Geometry" + "How Big?"; "Find the Area With Only 2 Radii | AMC 10 Geometry" + "Where Are the Sides?" (too long for a thumb); "Park Between 2 Ponds: How Big? | AMC 10 Geometry" + "Only Two Radii".

## Global rules
- Never show a side length (6, 8, 10), 14, 48 as a product, or grid / axis ticks before the line that finds it. The figure is to scale, so no unit marks along the legs. The plain choices row on the question card is fine.
- Never show 24 or highlight C before its line: perimeter 24 at `sol1-unroll` L6, area 24 at `sol1-area` L4.
- No tick marks suggesting B is the midpoint of CL (it is, in this triangle, by coincidence: BL = BC = 6). Same for AK = y = 4: never colour them as equal or comment on it.
- The big circle touches AB at M and the small one touches it at F. They are DIFFERENT points: never merge them. F is only a dot, never lettered (the voice never names it).
- Variant: no 3, 6, 8, 15, 17, 34 or 40 before the `variant-answer` line that says it, and no scale that lets a viewer measure.
- "Park" = the triangle, "ponds" = the circles. After the intro only the park fill colour stays; no scenery.
- Colours: triangle = green `#0cc281` (light fill); small circle = purple `#7b61ff`; big circle = blue; M/K/L walk 1 (C-A-M) = orange; walk 2 (C-B-M) = teal; traps red `#ef4343`.
- All maths ≥ 48 px, stage above y = 860, right-angle marks wherever one is claimed. Captions reach about 105 characters: check that they stay on 2 lines.

## Figure (maths plane, y up, equal axes, to scale)
C (0,0), A (8,0), B (0,6). Small circle: center I (2,2), r 2; touches CA at D (2,0), CB at E (0,2), AB at F (3.2, 3.6).
Big circle: center J (12,12), r 12; touches line CA at K (12,0), line CB at L (0,12), AB at M (4.8, 2.4).
Letters on screen: A, B, C, K, L, M only (centers are dots; D, E, F are for this brief only).
- WIDE view: x −1.5..25, y −1.5..25, about 31 px/unit (825 px square), left half of the frame; equations on the right. Whole big circle visible. Intro, question, asked.
- CORNER view: x −1.2..15, y −1.2..13.5, about 57 px/unit, for sol1-square, sol1-unroll and trap E. The big circle is clipped at the top and right; J stays in view. M's label goes on the big circle's side of AB, with a leader if tight.
- PARK view: x −0.8..8.8, y −0.8..6.8, about 105 px/unit, for sol1-area, sol2 and the traps. Clip the big circle or hide it.
Legs stretched = the lines CA and CB drawn on as dashed rays past A and B.

## Scenes
**intro**: WIDE figure from frame 0: green park, two blue-tinted ponds (small and giant). L0 small pond pulses on "small round pond", giant one on "giant pond". L1 "?" in the park. No letters needed yet.
**question**: full question card on the right with the choices row by about 8 s, WIDE figure on the left with A, B, C and the right-angle mark at C. L0 radius segment "2" in the small circle. L1 line AB flashes, the side away from C is tinted. L2 the three lines flash in turn, big circle outline pulses, radius segment "12". L3 Mark "area". L4 name line, no wordmark.
**asked**: L0 three dots pop where the small circle touches (D, E, F). L1 three dots where the big circle touches; the dashed stretches grow past A and B as "stretched" is said. L2 cards "small radius 2", "big radius 12", "sides ? ? ?", goal chip "area of ABC".
**try1**: pause card with the question visible, `<Countdown seconds={5}>`.

**sol1-square** (chapter "Solution 1: Unroll the perimeter"), CORNER view:
 L0 dots and letters K and L pop. L1 radii JK and JL draw in with right-angle marks. L2 marks at K, L, C light in turn as each is said, C-K-J-L gets a pale fill, tag "3 right angles → rectangle". L3 JK and JL both tagged 12, tag "square"; then CK = 12 and CL = 12 as brackets OUTSIDE the axes (below CK, left of CL).
**sol1-unroll**, CORNER view:
 L0 M pops on AB. L1 segments AK and AM glow orange with one equal tick each (no lengths). L2 dashed fold line A–J; the piece A-K-J flips over it so K lands on M (it is an exact mirror: show it as a fold, not a slide). L3 BL and BM glow teal with double ticks; a faint fold line B–J. L4 a dot walks C→A→M (orange); then AM swings down onto AK about A, bracket C–K = 12. Row: `CA + AM = CA + AK = CK = 12`. L5 same for C→B→M in teal: `CB + BM = CB + BL = CL = 12`. L6 both coloured paths together outline the whole triangle; `perimeter = 12 + 12 = 24`.
**sol1-area**, PARK view:
 L0 I joined to A, B, C; three tints. L1 the three small radii draw to the sides with right-angle marks, each tagged 2; sides highlighted as bases. L2 each piece's row in turn: `\dfrac12 · CA · 2`, `\dfrac12 · CB · 2`, `\dfrac12 · AB · 2` (letters, no numbers). L3 they merge: `area = \dfrac12 · (CA + CB + AB) · 2 = \dfrac12 · perimeter · 2`. L4 `= \dfrac12 · 24 · 2 = 12 · 2 = 24`, badge "C  24", chime at the END of the line. L5 a "?" on each side with a small check: sides never needed.

**sol2-sides** (chapter "Solution 2: Find the sides"), PARK view:
 L0 small circle pulses. L1 square C-D-I-E with right-angle marks, sides 2; the pieces CD and CE tagged 2. L2 rest of the legs tagged x (D to A) and y (E to B). L3 AF gets tag x and BF tag y (ticks matching AD and BE); `AB = x + y`. L4 `legs = (x + 2) + (y + 2) = x + y + 4 = AB + 4`. L5 a bar of length 24 cut into AB, AB and 4: `24 = AB + (AB + 4)`, then `24 − 4 = 20 = 2 · AB`. L6 `AB = 10`, `legs: 10 + 4 = 14`.
**sol2-area**: rows on the right, triangle on the left with legs relabelled p (CB) and q (CA).
 L0 `p + q = 14`. L1 `14² = p² + q² + 2pq`; a square of side p + q cut into p², q² and two p × q rectangles may show why. L2 `p² + q² = 10² = 100`. L3 `196 = 100 + 2pq`, `2pq = 96`, `pq = 48`. L4 `area = \dfrac12 pq = \dfrac12 · 48 = 24`, small check, no second big reveal. L5 `6 + 8 = 14`, `6 × 8 = 48`, sides 6, 8, 10 land on the figure (CB = 6, CA = 8). L6 card "Only the area? → Solution 1" / "Sides too? → Solution 2".
**traps** (chapter "Common traps"): one card per choice, PARK view beside it (CORNER view for E).
 L0 D: `2 × 24 = 48`, missing `\dfrac12` flashes in red. L1 B: `2 × 10 = 20` against `2 × 12 = 24`, "half the perimeter = 12, not 10". L2 A: `\dfrac12 · 12 · 2 = 12`, note "12 = HALF the perimeter". L3 E: `\dfrac12 · 10 · 12 = 60`. L4 triangle A-B-J tinted red beyond AB, height JM = 12 with a right-angle mark at M; the green park stays separate on the other side.
**variant** (chapter "Your turn"): card "Right triangle, area 60. Big circle past the hypotenuse: radius 20. Hypotenuse = ?". Figure in maths units: C (0,0), A (15,0), B (0,8), big center (20,20) r 20, WIDE style (about 20 px/unit, x −1..41, y −1..41). L0 park tagged 60. L1 radius 20 drawn. L2 "?" on AB, then the small circle appears (center (3,3)) with radius "?". No choices.
**try2**: pause card with that card visible, `<Countdown seconds={5}>`.
**variant-answer**: zoom to x −1..22, y −1..21. Touch points: K (20,0), L (0,20), M (180/17, 40/17) ≈ (10.59, 2.35).
 L0 brackets CK = CL = 20, `perimeter = 20 + 20 = 40`. L1 `\dfrac12 · 40 · r = 60`, `20r = 60`, `r = 3`. L2 corner square 3 × 3, `legs = AB + 3 + 3 = AB + 6`. L3 `40 = AB + (AB + 6)`, `40 − 6 = 34 = 2 · AB`, `AB = 17`, chime at line end. L4 sides 8, 15, 17 land (CB = 8, CA = 15), Check, `\dfrac12 · 8 · 15 = 60`.
**recap** (chapter "Recap"): the first figure again, WIDE view. L0 `big radius = \dfrac12 · perimeter`, 12. L1 `area = small radius × big radius`, `2 × 12 = 24`; note "right triangles only". L2 `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "No Side" / "Lengths?" at 96 px, "Lengths?" in red `#ef4343`. Figure on the right, big: x −1..17, y −1..17 at about 36 px/unit (the big circle runs off the top and right edges), green triangle, small purple circle with "2" on a radius, big blue circle with "12" on a radius, a "?" beside the park with a short pointer (the free space inside the triangle is too small). No A/B/C letters, no side lengths, no answer, no choices.
