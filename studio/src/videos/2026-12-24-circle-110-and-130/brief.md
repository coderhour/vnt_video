# Build brief: 2026-12-24-circle-110-and-130

AMC 8-style, Level 4, question `amc_practice_amc8_geometry_template:c1-077`. Answer **60** (choice D, index 3). Variant answer **70**.
NEAR (new script); no parent scenes needed; the circle is new. Nearest by wording `2026-11-18-rays-18-zigzag` is a different problem.
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920×1080, stage above y ≈ 860.

Prompt (verbatim): "Points \(A\), \(B\) and \(C\) lie on a circle with center \(O\). \(\angle AOB = 110^\circ\) and \(\angle BOC = 130^\circ\), as shown. What is \(\angle ABC\) in degrees?"
Choices: A 25, B 35, C 55, D 60, E 120.

## Not on screen before its line
- 60 and ✓ on D: sol1-add L3. 35: sol1-base L2. 25: sol1-base L4. Tick marks on the radii: sol1-radii L2.
- 120 (angle AOC): sol2 L2. Before the pause only the labels 110° and 130° and a "?" arc at B. 70: variant-answer L4.

## Figure
Circle, chords AB, BC, CA, radii OA, OB, OC, dot at O. Angles below are counterclockwise from east (screen y is flipped).
- BEFORE the pause (intro, question, asked, try1), OFF-scale: center O (480, 470), R 280, B at 25°, A at −97°, C at 159° (drawn center angles
  122 and 134; drawn angle at B is 52°, nearest wrong choice 55). Labels stay 110° and 130°; tag "not drawn to scale".
- AFTER the pause, exact: B at 25°, A at −85°, C at 155° (center angles 110, 130, 120; triangle angles A 65, B 60, C 55). O is inside.
- Variant, exact from the pause on is too easy to measure: draw B 25°, A −85°, C 155° with the labels 100° and 120° and the same tag;
  variant-answer uses the true one, B 25°, A −75°, C 145°.
Triangle OAB violet, triangle OBC teal, the wanted angle at B green.

## Scenes
- intro: circle and radii draw on; the 110° and 130° arcs at O pop, "?" arc at B pulses.
- question: card + figure; L2 points, L3 the two center arcs, L4 the arc at B, L5 choice row. asked: L1 glow O, then B; L2 the tag.
- try1 / try2: PauseCard with the question in view.
- sol1-radii: L2 the three radii light up with equal ticks; L3 triangle OAB fills violet, equal arcs at A and B.
- sol1-base: L1 `180 − 110 = 70`; L2 `70 ÷ 2 = 35`, 35° at A and B; L3 triangle OBC teal, `180 − 130 = 50`; L4 `50 ÷ 2 = 25`, 25° at B and C.
- sol1-add: L1 zoom to B, two colored wedges; L2 `35 + 25 = ?`; L3 `60°` + ✓ D, chime.
- sol2: L1 full turn ring at O, 360°; L2 `360 − 240 = 120`, arc AOC; L3 the longer arc A→B→C glows, a dot may slide along it, staying strictly
  between A and C, its angle fixed; L4 `120 ÷ 2 = 60`; L5 pill "center angle to the same two points".
- traps: one card per choice, the matching angle highlighted in the figure; L4 lights the 55° at C.
- variant, variant-answer: same layout; L1 40° at A and B, L2 30° at B and C, L3 `40 + 30 = ?`, L4 `70°`, L5 `360 − 100 − 120 = 140`, `140 ÷ 2 = 70`.
- recap: L1 card, triangle with two radii ticked and two equal angles. L2 SignOff "May all your radii match!".

## Traps
- 25 (A): only the piece in triangle OBC. 35 (B): only the piece in triangle OAB. 55 (C): half of angle AOB, which is really angle ACB.
- 120 (E): angle AOC at the center, not halved.

## Thumb
Hook "On The Rim" (chip "AMC 8 Practice"). Figure: the off-scale circle with 110° and 130° at O and a red "?" at B. No 25, 35, 60 or 120, no ticks.
