# Builder brief: 2026-12-25-ball-in-2-4-6-corner

Question id: `amc_practice_amc10_mock_test_template:c2-054` (AMC 10, level 4)
Prompt: In tetrahedron \(OABC\), the edges \(OA\), \(OB\) and \(OC\) are perpendicular to each other, with \(OA=2\), \(OB=4\) and \(OC=6\). A sphere inside the tetrahedron touches all four faces. What is its radius?
Core trick: V = (1/3)·r·surface, with the slanted face from "Pythagoras for areas" (4² + 6² + 12² = 14²).

Choices A 6/11, B 2/3, C 12/11, D 4/3, E 2. Answer **B, 2/3**. Variant with edges 2, 2, 4 → **1/2**.
`verify.py` asserts every number and prints the figure coordinates. Hook: surprise (assigned): the squares of the three corner-face areas add up to the square of the slanted one.
Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`. Line numbers are 0-based within a scene.
Not duplicates: `2026-11-30-two-balls-in-corner` (equal edges 6, inside and outside ball, distance between centers) and `2026-12-25-ball-in-equal-edge-pyramid`
(square pyramid; shares the volume split, but not the slanted face or Solution 2). Don't publish next to either.

## Packaging
Title: "Ball in a 2-4-6 Corner: Find the Radius | AMC 10 Geometry" (57). Thumb hook: **"Pythagoras for Areas?"**
Pairs considered (title hook / thumb hook):
1. Ball in a 2-4-6 Corner: Find the Radius / Pythagoras for Areas? (chosen)
2. One Ball, Four Faces: How Big Is It? / It's Not 6/11!
3. A Ball Stuck in the Corner of a Room / Touches All 4!
4. The Slanted Face Hides a 14 / How Big's the Ball?
5. Sphere Inside a Tetrahedron / Snug Fit?
1 beats 2 because it names the problem's own numbers and the thumb adds a second reason to click; 4 gives a step away.
Searches: "AMC 10 sphere inscribed in tetrahedron", "tetrahedron radius volume surface area", "AMC 10 3D geometry".

## Global rules (never show X before Y)
- 2/3 is only an un-highlighted choice until sol1-solve L2. The ball's radius is labelled `r` until then.
- Never write 14 or 196 before sol1-slant L8, or 36 as the surface before sol1-solve L0. The intro row has coloured empty squares, no numbers.
- P appears only from sol1-slant L0. The number 12 for the score only from sol2-score L2.
- Variant: no 8/3, 6, 16 or 1/2 before the line that says it.
- Corner letters A, B, C clash with choice letters: corners are plain dark letters on the figure, choices are always round chips.
- Colours, the same in every scene and equation: floor OAB orange, small wall OAC blue, big wall OBC purple `#7b61ff`, slanted face ABC teal outline (very light fill),
  ball and r green `#0cc281`; traps red `#ef4343`; correct `#21c45d`. Maths ≥ 48 px, `\dfrac` for fractions. Everything above y ≈ 860.
- Fractions in captions are set in `narration.json` `"captions"`; if a line is reworded for TTS, move its key too.

## Figures
**3D view** (true orthographic, azimuth 35°, elevation 22°, so the ball is a TRUE circle). A point (x, y, z), x along OA, y along OB, z up:
`X = −x sin35° + y cos35°`, `Y = −sin22° (x cos35° + y sin35°) + z cos22°` (Y up). Use this function for everything; don't place points by eye.
O(0, 0), A(−1.147, −0.614) front left, B(3.277, −0.859) right, C(0, 5.563) top, P(−0.262, −0.663).
Ball center (0.164, 0.270), radius 0.667. Touching points: floor (0.164, −0.348), small wall (−0.382, 0.414), big wall (0.546, 0.475), slanted (0.070, 0.210).
Suggested 115 px per unit. O is BEHIND the slanted face: draw AB, BC, CA solid and OA, OB, OC dashed. Fill faces lightly so that the ball shows through.
Right-angle marks at O (three small parallelograms, projected). Labels 2 on OA, 4 on OB, 6 on OC.
The slanted touching point looks close to the ball's middle because we look almost straight at that face: from sol1-split L2 use the lifted-out piece to show the right angle.
**Slanted face, true size**: A(0, 0), B(4.472, 0), C(0.894, 6.261), P(0.894, 0). P is one fifth of the way from A to B, NOT the midpoint. Angles are all acute.
**Floor, true size**: O(0, 0), A(2, 0), B(0, 4), P(1.6, 0.8), right-angle mark at P.
**Upright triangle COP**: right angle at O, legs OP = 1.789 and OC = 6. Label OP by name only, no length.
**Walls, true size**: small wall legs 2 and 6; big wall legs 4 and 6.
**Variant view**: same projection: A(−1.147, −0.614), B(1.638, −0.430), C(0, 3.709), ball center (0.123, 0.203), radius 0.5.

## Scenes
**intro**: 3D view with the ball from frame 0. L0: floor, small wall, big wall pulse in turn on "these three", then the slanted face on "fourth"; under it the row
□² + □² + □² = □² with squares in the four face colours. L1: ball bounces gently once, "?" beside it.
**question**: full question card with five choice chips complete from the first frame, 3D view right. L0: OA, OB, OC trace out, right-angle marks. L1: labels 2, 4, 6, each on its word.
L2: four touching points glow; "radius = ?". L3: name line, calm.
**asked** L0: tint floor, walls, slanted face, each with a small name tag. L1: radius segment labelled r.
**try1**: pause, `<Countdown seconds={5}>`, question and choices visible.

**sol1-split** L0: four segments from the ball's center to O, A, B, C, one by one. L1: the four small pyramids drift apart, each in its face's colour, count 1 to 4. L2: turn one piece so that its face lies flat; the
radius drops from the tip with a right-angle mark, `height = r`; then r on all four. L3: `\text{pyramid} = \dfrac13 \cdot \text{base area} \cdot \text{height}`.
L4: pieces slide back together, four terms gather into `\text{volume} = \dfrac13 \cdot r \cdot \text{surface area}` (the strong motion beat).
**sol1-numbers**: two slots "volume = ?" and "surface = ? + ? + ? + ?". L0: floor laid flat, `\dfrac12 \cdot 2 \cdot 4 = 4`. L1: height 6 marked on OC, `\dfrac13 \cdot 4 \cdot 6 = 8`.
L2: `\dfrac12 \cdot 2 \cdot 6 = 6`, then `\dfrac12 \cdot 4 \cdot 6 = 12`, each in its slot. L3: slanted face lifted out at true size, its slot stays "?".
**sol1-slant** L0: floor flat, line OP drawn to AB, right-angle mark. L1: 3D view: OP and OC highlighted, each with "⊥ AB"; note "AB lies flat on the floor, OC is upright"; the upright triangle COP fills in
(AB is at a right angle to that whole triangle); then CP with a right-angle mark at P. L2: true-size face, CP as height, `\text{area} = \dfrac12 \cdot AB \cdot CP`.
L3: `\text{area}^2 = \dfrac14 \cdot AB^2 \cdot CP^2`. L4: triangle COP, `CP^2 = OP^2 + 6^2 = OP^2 + 36`; then the row `\text{area}^2 = \dfrac14 AB^2 \cdot OP^2 + \dfrac14 AB^2 \cdot 36`.
L5: first term boxed orange: `\dfrac14 AB^2 \cdot OP^2 = (\dfrac12 \cdot AB \cdot OP)^2 = 4^2 = 16` beside the floor with AB as its base and OP as its height.
L6: floor right triangle, `AB^2 = 2^2 + 4^2 = 4 + 16 = 20`. L7: `\dfrac14 \cdot 20 \cdot 36 = 180`; then where the walls come from:
`\dfrac14 \cdot 4 \cdot 36 = 36 = 6^2` (blue) and `\dfrac14 \cdot 16 \cdot 36 = 144 = 12^2` (purple). L8: `4^2 + 6^2 + 12^2 = 16 + 180 = 196 = 14^2`; the intro row returns with its squares filled; 14 drops into the slot.
Keep at most four rows at once: fade L2 and L3 when the split row of L4 lands.
**sol1-solve** L0: `4 + 6 + 12 + 14 = 36` as the four faces unfold. L1: `8 = \dfrac13 \cdot r \cdot 36 = 12r`. L2: `r = \dfrac{8}{12} = \dfrac23`, choice B green, chime at the END of the line.

**sol2-score** L0: 3D view, arrows x, y, z from O along OA, OB, OC. L1: `\text{score} = 6x + 3y + 2z`; small note "6 = 12 ÷ 2, 3 = 12 ÷ 4, 2 = 12 ÷ 6" (this is where the weights come from) may appear after L2's 12s.
L2: A(2, 0, 0): 6 · 2 = 12; B(0, 4, 0): 3 · 4 = 12; C(0, 0, 6): 2 · 6 = 12, each on its words. L3: a dot slides from A to B to C with its score staying at 12, then the face fills, tag "score 12"; O gets "score 0".
**sol2-walk** L0: center (r, r, r), `6r + 3r + 2r = 11r`. L1: separate arrow figure: a 6 × 3 × 2 box with its diagonal; in the 3D view draw only a short arrow from the center in that direction (toward the slanted touching point), because the full step leaves the solid.
L2: floor seen from above: arrow slope 3/6 = 1/2, AB from (2, 0) to (0, 4), slope −2. L3: `\dfrac12 \cdot (-2) = -1`, right-angle mark; note "going up keeps the right angle: AB is flat". Second mini figure, the big wall: arrow slope 2/3, BC slope −3/2, product −1.
L4: `6 \cdot 6 + 3 \cdot 3 + 2 \cdot 2 = 36 + 9 + 4 = 49`. L5: `\sqrt{6^2 + 3^2 + 2^2} = \sqrt{49} = 7`, then `49 \div 7 = 7` "points per unit".
L6: green radius from the center to the slanted face, "+7r"; `11r + 7r = 12`. L7: `18r = 12`, `r = \dfrac{12}{18} = \dfrac23`, B badge, chime at the end.
L8: two cards: "3 right angles at a corner → Solution 2", "ball touches every face → Solution 1" (with a small square pyramid and its ball).

**traps**: red cards, each with its sum. L0: side view: big wall as a vertical line, A two away from it, bracket 2 next to the ball's width 2r. L1: `2r < 2`, `r < 1`; chips C (12/11), D (4/3), E (2) get red crosses.
L2: C: `\dfrac13 r (4 + 6 + 12) = 8`, 22, `r = \dfrac{24}{22} = \dfrac{12}{11}`, slanted face missing. L3: box 2 × 4 × 6 around the solid, `48 \div 6 = 8`.
L4: D: volume 48 ÷ 3 = 16, `r = \dfrac{3 \cdot 16}{36} = \dfrac43`; E: volume 48 ÷ 2 = 24, `r = \dfrac{3 \cdot 24}{36} = 2`.
L5: A: slanted area `4 + 6 + 12 = 22` (struck), surface 22 + 22 = 44, `r = \dfrac{24}{44} = \dfrac{6}{11}`. L6: `4^2 + 6^2 + 12^2 = 14^2` in green.

**variant**: variant view, labels 2, 2, 4 on their words, right-angle marks. **try2**: pause, `<Countdown seconds={5}>`, the view, "radius = ?".
**variant-solve** L0: `\dfrac12 \cdot 2 \cdot 2 = 2`, `\dfrac13 \cdot 2 \cdot 4 = \dfrac83`. L1: `\dfrac12 \cdot 2 \cdot 4 = 4` on both walls. L2: `2^2 + 4^2 + 4^2 = 4 + 16 + 16 = 36 = 6^2`. L3: `2 + 4 + 4 + 6 = 16`.
L4: `\dfrac13 \cdot r \cdot 16 = \dfrac83`, times 3 on both sides: `16r = 8`, `r = \dfrac12`, chime at the end.
**recap** L0: 3D view with the four center lines, `\text{volume} = \dfrac13 \cdot r \cdot \text{surface area}`. L1: the coloured row 4² + 6² + 12² = 14², tag "three right angles at one corner". L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Pythagoras for Areas?" at 96 px on two lines, "Areas?" in red. Figure: the 3D view, big, faces in their colours, ball green, labels 2, 4, 6. No 14, no fractions, no choices.
