# Builder brief: 2026-12-24-perpendicular-diagonals-slide-arc

Question `amc_practice_amc10_geometry_template:c5-063` (AMC 10, level 4): quadrilateral ABCD has all four corners on a circle
of radius 13, diagonals AC ⟂ BD, CD = 10. AB = ?
Choices A √69, B 12, C 24, D 26, E 2√194. Answer **24 (C)**. `verify.py` asserts every number and coordinate below.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: **trap-first** (26 = the diameter). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
54 lines; `caption_digits` + a `captions` map (AB, √69, 676 − 100 = 576 …) are already in narration.json.
In meta.json, replace the placeholder line `CHAPTERS` with the chapter lines from tts.py.
Nearest existing video: `2026-12-15-swap-arcs-radius` (four given sides, find the radius). Same circle tool, but a different
question: here perpendicular diagonals must first PROVE the arcs add to 180°. Not a duplicate.

## Title / thumb pairs considered
1. "AB Isn't the Diameter! | AMC 10 Circle Chords Problem" + **"Think It's 26?"** ← chosen: names the trap; title and thumb share no key word.
2. "Diagonals Cross at 90°: Find AB | AMC 10 Geometry" + "Not 26!" (runner-up: good search words, but no curiosity)
3. "Slide This Arc to Find AB | AMC 10 Circle Geometry" + "Think It's 26?" (gives the method away)
4. "Radius 13, One Side 10: Find AB | AMC 10 Circles" + "Is It √69?"
5. "Two Crossing Chords, One Trap | AMC 10 Geometry" + "26? Nope!"

## Main figure (screen px, y DOWN; the same shape as the bank figure)
Circle O (500, 455), R = 320 (24.615 px per unit). Maths angles (y up): A 200°, B 334.76°, C 74.76°, D 120°, E 20°.
Compute points from the angles, don't hand-round.
- A (199.3, 564.4), B (789.5, 591.5), C (584.1, 146.3), D (340.0, 177.9); diagonals cross at P (456.4, 285.0).
- E (800.7, 345.6) = the far end of the diameter from A. M (494.4, 577.9) = midpoint of AB (traps only).
- The figure is to scale: AB passes 123 px below O. Never draw AB through O. Always show the O dot when "diameter" is said.
- BC, DA, the diagonals and P's position are not given: no lengths or tick marks on them. CE is parallel to BD, not to anything else.
- Arcs: CD = 45.24° (120 → 74.76), AB = 134.76° (200 → 334.76, through the bottom). Don't print these decimals.
- Colors: AB and its arc primary green `#0cc281`; CD and its arc purple `#7b61ff`; diagonals grey; diameter AE dark `#333`; traps `#ef4343`.
- Labels ≥ 48 px, vertices outside the circle, O below-right of its dot, P left of its dot. B and E labels to the right (x ≤ 870).
  Equations panel x 960–1880; stage above y ≈ 860. Radius label 13 on a dashed segment from O to the rim at 250° (as in the bank figure);
  drop it once diameter AE appears.

## Global rules
- Never show 24 as AB's length, or highlight choice C, before `sol1-finish` line 4. (The neutral choice row may show 24.)
- 576 not before `sol1-finish` line 3. No live length readout on AB.
- P label not before `sol1-angles` line 0; the right-angle mark at the crossing is there from the start (it is given).
- E, AE and "26 = diameter" as a drawn line not before `sol1-slide` line 3 / line 5 (intro ghost excepted). BE = 10 in Solution 2 not before `sol2-fold` line 2.
- Variant: 20 not before `variant-answer` line 3 (index 2 shows only 256 + 144 = 400), radius 10 not before that line's end.
- Numbers on screen as they are spoken; chimes at the END of `sol1-finish` line 4 and `variant-answer` line 3.

## Scenes (line numbers are 0-based)
**intro** (≤ 8 s): figure complete from frame 0 (circle, O, ABCD, diagonals, right-angle mark, 10 on CD, 13, "?" on AB).
L0: big red "26?" chip, then a red ✗. L1: a dashed ghost of a real diameter (through O, parallel to AB) flashes in red with O pulsing;
AB glows green visibly below it. Remove the ghost at the end.

**question**: question card (KaTeX) by about 8 s, right panel. L0: circle and radius 13 pulse, four corner dots pop. L1: diagonals AC then BD
draw in, right-angle mark pops. L2: CD glows with "10", then AB glows with "?". L3–L4: choice pills pop as each is spoken. L5: name line, hold.

**asked**: L0: chips "radius 13", "CD = 10", "90° crossing" light up with their part of the figure. L1: AB and CD both glow,
a "?" link between them; nothing else.

**try1**: pause card, `<Countdown seconds={5}>`, question, figure, choices visible.

**sol1-angles**: L0: label P; triangle APD shaded light amber, rest dims. L1: 90° at P, angles x at A (angle PAD) and y at D (angle ADP),
row "x + y = 90°". Put x only inside the triangle at A (between AC and AD) and y at D (between DA and DB).
L2: from A, a light wedge opens along AD and AC onto arc CD (purple); from D, a wedge along DA and DB onto arc AB (green).
L3: rule card "angle on the circle = ½ × its arc", with x = ½ arc CD, y = ½ arc AB.
L4: row "½ arc AB + ½ arc CD = 90°". L5: "arc AB + arc CD = 180°", both arcs thick, "half the circle".

**sol1-slide** (the main motion beat): L0: the two thick arcs pulse in their separate places. L1: a copy of arc CD with its chord (and faint radii
OC, OD) starts to slide CLOCKWISE around the rim; leave a faint ghost of the original. L2: the "10" label travels with the chord.
L3: rotation ends at exactly **100.00°** clockwise (`aC − aB`; E at 20°): C lands on B, D lands on E. Label E now. Ease out; rotate about O only,
never tween the endpoints in straight lines. L4: green + purple arcs glow as one arc from A along the bottom to E.
L5: draw AE through O, "2 × 13 = 26".

**sol1-finish**: L0: triangle ABE shaded; its corner B pulses. L1: right-angle mark at B, sides AB = ?, BE = 10, AE = 26.
L2: "AB² + 10² = 26²". L3: "AB² = 676 − 100 = 576". L4: "AB = √576 = 24", choice C turns green, chime, small confetti.

**sol2-diameter**: reset to the original figure (no slid arc). L0: draw AE from A through O to E. L1: rule chip "diameter + third corner → 90°".
L2: draw CE with a right-angle mark at C (between CA and CE), then BE with one at B (between BA and BE). BE has NO length yet.

**sol2-parallel**: L0: AC highlighted, right-angle marks at C and at P. L1: CE and BD get matching parallel arrows (both purple-grey), row "CE ∥ BD".

**sol2-fold**: L0: dashed fold line through O, from (716.7, 219.5) to (283.3, 690.5) (47.38°, perpendicular to CE and BD); extend 30 px past the rim.
L1: right-angle marks and equal halves on CE and BD at the fold line; little arrows C → E and D → B. L2: chord CD (copy) flips across the fold line
onto EB: true reflection (interpolate signed distance to the line from +d to −d; C and D move perpendicular to it), then "10" on EB.
Chord halves must not be labelled with lengths. L3: triangle ABE shades, "AB² + 10² = 26²" → "AB = 24" (already revealed). L4: two small icons: slide / fold.

**traps**: one card at a time, choice pill red with ✗, figure on the left.
- L0–L1 D 26: AE drawn beside AB; arc AB green, then arc BE purple fills the rest of the half circle.
- L2 A √69: "13² − 10² = 69" with 13 crossed out and "26, not 13" beside it.
- L3 B 12: half-size triangle A–M–O: OM = 5, AM = 12, AO = 13 with a right angle at M; "5² + 12² = 13²", then "AB = 2 × 12".
- L4–L5 E 2√194: "26² + 10² = 676 + 100 = 776", "√776 = 2√194 ≈ 28 > 26"; ✗ "longer than the diameter".

**variant**: new figure, same centre, R = 320 (32 px per unit). Angles A 200°, B 306.26°, C 44.26°, D 118° (E 20°):
A (199.3, 564.4), B (689.3, 713.0), C (729.2, 231.7), D (349.8, 172.5), P (483.8, 385.8), E (800.7, 345.6).
Draw diagonals + right-angle mark. L1: "AB = 16", "CD = 12", "radius = ?" with a dashed radius to 160°. No E yet.
**try2**: pause card, `<Countdown seconds={5}>`, variant figure + question.
**variant-answer**: L0: slide arc CD clockwise by 98.00° (C → B, D → E). L1: triangle ABE with the right angle at B, legs 16 and 12, AE = "diameter".
L2: "16² + 12² = 256 + 144 = 400". L3: "diameter = 20", then "radius = 10" green badge, chime.

**recap**: L0: main figure, both arcs glow, "arc AB + arc CD = half the circle". L1: triangle ABE with "AB² + CD² = diameter²". L2: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Think It's 26?"** at 96 px with "26" in red. Main figure big on the right: circle, O dot, ABCD, diagonals,
right-angle mark, "10" on CD, AB thick green with a big "?". No E, no diameter line, no 24, no choices. Check at 0.25 scale.
