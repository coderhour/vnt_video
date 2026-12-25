# Builder brief: 2026-12-24-stop-sign-right-angle

Question `amc_practice_amc10_mixed_template:c2-041` (AMC 10, level 4). For how many n with 3 ≤ n ≤ 50 does a regular n-gon have a side perpendicular to one of its diagonals?
Choices A 11, B 12, C 23, D 24, E 48. Answer **C, 23** (even n from 6 to 50). Variant (45°, 3 ≤ n ≤ 100): **25** (4, 8, …, 100).
`verify.py` asserts everything below and prints the coordinates. Hook pattern: real-world setup (as assigned). Sign-off: "Happy solving!".
No bank figure: all polygons are drawn by one helper (below).

Line numbers are 0-based inside each scene.

## The polygon helper (use it for every polygon, never hand-placed corners)
Corner k (0 = A, 1 = B, 2 = C, …) of an n-gon with centre (cx, cy) and radius R, screen y down:
`x = cx + R sin((2k−1)·180°/n)`, `y = cy + R cos((2k−1)·180°/n)`.
A is bottom-left, B bottom-right, side AB is flat at the bottom, and the letters run counterclockwise on screen (B, then C up the right side).
Rounded values, centre (500, 440):
- square R 300: A(288,652) B(712,652) C(712,228) D(288,228)
- pentagon R 300: A(324,683) B(676,683) C(785,347) D(500,140) E(215,347)
- hexagon R 300: A(350,700) B(650,700) C(800,440) D(650,180) E(350,180) F(200,440)
- octagon R 300: A(385,717) B(615,717) C(777,555) D(777,325) E(615,163) F(385,163) G(223,325) H(223,555)
- decagon R 320: A(401,744) B(599,744) C(759,628) D(820,440) E(759,252) F(599,136) G(401,136) H(241,252) I(180,440) J(241,628)

## Global rules
- Side AB is always thick primary green-teal #0cc281; a diagonal under test is purple #7b61ff; other diagonals thin grey; right-angle marks #333. Red #ef4343 only for "fails", green #21c45d only for "works".
- Letters A, B (and others only when spoken or needed) outside the polygon, ≥ 48 px, never on a line.
- Never draw a right-angle mark on the square's diagonals or on any odd polygon, and never draw a real upright diagonal in an odd polygon.
- Never show "even", "23" as a result, or C highlighted before sol1-count line 1 ("even" may appear from sol1-even line 3). Choices stay neutral until then. The intro and question must not show the square failing.
- Never show 25 as the variant's answer before variant-sol line 4 (25 in sol1-count is "25 even numbers", label it so).
- Never show the gap size 180°/n before sol2-fan line 3.
- Everything above y ≈ 860. Math ≥ 48 px, use `\dfrac`. Stage: figure on the left (centre (500, 440)), text and equations on the right (x 980–1860).

## Scenes
**intro** (chapter "The question", ≤ 8 s). From frame 0: a stop sign, red octagon with white inner border, centre (960, 430), R 330, word "STOP" faint white (opacity ~0.35) so the brace reads.
White-and-purple brace B–E, bottom edge AB thick; the right-angle mark at B pops on "right angle". L1: the outlines of a triangle, pentagon and hexagon slide in small on both sides with "?" (no diagonals in them, no square).

**question**. L0: the FULL question card is up at once: "For how many integers n with 3 ≤ n ≤ 50 does a regular polygon with n sides have a side perpendicular to one of its diagonals?" Small octagon with brace beside it.
L0 highlights "3 ≤ n ≤ 50", L1 highlights "a side perpendicular to one of its diagonals". L2: chips A–C, L3: chips D–E, neutral. L4: name line, nothing new.

**asked** (octagon at (500, 440)). L0: tick marks on all sides, small equal corner arcs. L1: join A–C as "diagonal ✓" (purple), then A–B pulses "neighbors: a side ✗".
L2: B–E with the right-angle mark at B; pill "one pair is enough".

**try1** pause: question card + choices + `<Countdown seconds={5}>`.

**sol1-flat** (chapter "Solution 1: Stand it on a side"). A shelf line runs just under AB.
L0: the hexagon settles on the shelf; label A, B. L1: rotate the hexagon by whole 60° turns so another side takes the bottom place (stop only at whole turns); the bottom place stays coloured. L2: a dashed vertical guide with an "up" arrow stands on AB; right panel `\text{perpendicular to } AB = \text{straight up}`.
L3: swap to two figures: triangle (300, 440) R 220 "0 diagonals", square (720, 440) R 240 with both slanted diagonals drawn; red ✗ under each, "n = 3" and "n = 4", on "three and four are out".

**sol1-even** (hexagon). L0: a ray grows from B(650,700) straight up to D(650,180); D pops with its letter. L1: BD becomes purple, right-angle mark at B, "n = 6 ✓".
L2: a ghost copy of the hexagon turns 180° about the centre; side AB (coloured) travels to the top and lands on DE (A lands on D, B lands on E). Ends exactly on the outline.
L3: card "n even → flat top, right above the bottom"; dashed verticals A–E and B–D. L4: square at left (300, 440) R 230: vertical from B lands on C, side BC highlighted "a side ✗"; hexagon at right (740, 440) R 230: BD "a diagonal ✓".

**sol1-odd** (pentagon). L0: AB highlighted "flat", D(500,140) circled "point". L1: vertical mirror line x = 500; pairs A–B and E–C joined by faint horizontal links in matching colours; D alone, "5 = 2 + 2 + 1".
L2: move to the right panel (centre (1400, 440), R 260): a CIRCLE only, no polygon corners, with a dashed vertical chord PQ at x = 1500 labelled P (top) and Q (bottom), tag "pretend". L3: horizontal middle line y = 440 through the centre; P and Q swap along the chord (crossing paths).
L4: evenly spaced ticks appear round the circle as an illustration of "even spacing", tag "one lands on a corner → all do". Do not place the ticks so that P and Q sit on real 5-gon corners: use a small "corner → corner" arrow pair, not a real pentagon.
L5: left pentagon: its flipped ghost (corners (x, 880 − y)) in red over the original: flat top on pointed top, clearly not matching; red ✗; card "n odd: never".

**sol1-count** (hold 1). L0: row `2, 4, 6, 8, …, 48, 50` with "25 even numbers"; strike 2 ("not a polygon") and 4 ("only slanted diagonals") on their words. L1: `25 - 2 = 23`, then C turns green, badge "C · 23"; chime at END of the line.

**sol2-fan** (chapter "Solution 2: The fan of angles"). Hexagon in its circle.
L0: circle draws, the 6 arcs light up alternately in two tints; "n equal arcs". L1: from B draw lines in order BA, BF, BE, BD, BC (5 lines, 4 gaps). L2: gap between BF and BE shaded, its arc FE thick; `\text{angle} = \tfrac12 \text{arc}` (use dfrac size), note "corner on the circle".
L3: `\text{arc} = \dfrac{360^\circ}{n}`, then `\text{gap} = \dfrac{180^\circ}{n}`.

**sol2-slide** (decagon R 320, circle faint, AB coloured). Start with diagonal JH: J(241,628)–H(241,252), upright, not touching B.
L0: it steps to AG: J→A and H→G, moving corner to corner (each END hops along its arc; draw the line only at the stops, never a tilted in-between line). L1: the arcs J–A and H–G flash in the same colour, "equal arcs → parallel", parallel marks on JH (ghost) and AG.
L2: second step A→B, G→F: line BF, right-angle mark at B; card "check the fan at B".
(At L0 and L1 the line already looks upright: fine, AG is perpendicular to AB too. Mark the right angle only on L2.)

**sol2-test** (hold 0.8). Fan drawn from B in each polygon; count gaps from BA with small arcs.
L0: `90^\circ = m \text{ gaps}`. L1: `m \cdot \dfrac{180^\circ}{n} = 90^\circ`, then `180\,m = 90\,n`, then `n = 2m`, tag "even!".
L2: pentagon fan BA, BE, BD, BC: 0°, 36°, 72°, 108° appear one by one; a dashed 90° ray straight up falls between BD and BC and hits no corner: red ✗. L3: square fan BA, BD, BC: 45°, 90°; BC "a side ✗".
L4: hexagon fan: 30°, 60°, 90°; BD "a diagonal ✓". L5: small table: "90° is gap n/2; last gap is n − 2": n = 4: 2 and 2 (same → a side), n = 6: 3 and 4, n = 8: 4 and 6; then `6, 8, …, 50 \to 23`, soft chime at END.
L6: two pills: "Flat side: SEE the right angle" / "Fan: any angle".

**traps** (chapter "Common traps"). One card per choice, red border; C stays green in the row.
- L0 **D 24**: `4, 6, 8, …, 50` = 24, the 4 struck; square with a diagonal, "45°".
- L1 **E 48**: `50 - 3 + 1 = 48`; pentagon with "flat bottom, pointed top ✗".
- L2 **B 12**: `4, 8, 12, …, 48` = 12, "only multiples of 4".
- L3 **A 11**: `8, 12, …, 48` = 11 (`12 - 1`); on "miss the hexagon" the small hexagon with BD ✓ appears, plus "6, 10, 14, … are missing".

**variant** (chapter "Your turn: a variant"). Card: "For how many integers n with 3 ≤ n ≤ **100** does a regular polygon with n sides have a side that makes a **45°** angle with one of its diagonals?" L0 highlights 45° and 100. Decorate with an octagon and no diagonals.
**try2** pause: variant card + `<Countdown seconds={5}>`.

**variant-sol** (hold 1). L0: `m \cdot \dfrac{180^\circ}{n} = 45^\circ`. L1: `n = 4m`. L2: square with fan at B, gap BA–BD = 45° marked, BD purple, "n = 4 ✓".
L3: octagon with fan at B: gaps 22.5°, two gaps = 45° reaches G(223,325): BG purple "a diagonal ✓"; note "gap n/4 comes before the last gap, n − 2". L4: `4, 8, 12, …, 100`, `100 \div 4 = 25`, green badge "25" (chime at END).
(A fan angle of 135° is also a 45° angle between lines; it is 3n/4 gaps, so it still needs n = 4m. Optional footnote, not spoken.)

**recap** (chapter "Recap", hold 1.5). L0: hexagon fan at B with 4 equal gaps. L1: `\text{gap} = \dfrac{180^\circ}{n}` and a small square "test the smallest case". L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Find the 90°"** ("90°" in red). Figure: big red stop-sign octagon (no word STOP), bottom edge AB thick, the five diagonals from B (BD, BE, BF, BG, BH) in equal white, none highlighted, no right-angle mark, a "?" at B. Never 23, "even" or choices.

Title "Stop Sign Yes, Square No? | AMC 10 Polygon Diagonals" (52 chars).
Pairs considered: (1) chosen + "Find the 90°": a real object and a surprise about the square, and the thumb gives the task the title leaves out;
(2) "Which Polygons Hide a Right Angle? | AMC 10 Geometry" + "Stop sign: yes?" (runner-up: vague, a square's own corners are right angles);
(3) "3 to 50 Sides: How Many Pass? | AMC 10 Geometry" + "Side ⟂ diagonal?" (symbol is a smear at feed size);
(4) "Think It's 24? | AMC 10 Polygon Diagonals" + "Not the square!" (same pattern as many siblings);
(5) "One Brace, One Right Angle | AMC 10 Geometry" + "Which shapes?" (does not say what is asked).
