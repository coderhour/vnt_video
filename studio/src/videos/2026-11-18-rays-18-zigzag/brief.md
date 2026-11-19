# Builder brief: 2026-11-18-rays-18-zigzag

Question `amc_practice_amc8_geometry_template:c1-075` (AMC 8-style geometry, difficulty 5). Answer **72 (choice C)**.
`narration.json` and `verify.py` are the contract (`python3 verify.py` must print "all checks passed" / "hook OK").
Hook pattern: **surprise** ("only five equal sticks can ever zigzag between them", proved in the last recap lines).

## Figures (bank SVG units, viewBox 0 0 330 148, y DOWN; scale up ~4x for the stage)

Lower ray from O to the right; upper ray from O up-right. A, C (and E) on the lower ray; B, D on the upper ray.
Sticks OA, AB, BC, CD all get the same single tick mark (as in the bank SVG). Labels ≥ 48 px on stage.

**F1 OFF-SCALE figure (everything before the first pause: intro from frame 0, question, asked, try1, AND the Thumb).**
Drawn with a 22° wedge but LABELLED "18°", plus a small "not drawn to scale" note. Do not use the bank SVG here
(it is exact to scale, so BCD could be measured as 72).
O (30,118), A (114.1,118), B (174.6,59.6), C (235.1,118), D (238.0,34.0).
Lower ray: O → (300,118). Upper ray: O → (300, 8.9) (extend the viewBox top a little, e.g. y from −5).
(Drawn angles there: BCD ≈ 48, CBD ≈ 66, BCA ≈ 44; none equals a choice.)

**F2 TRUE-SCALE figure (from sol1-first onward)** = the bank SVG geometry:
O (30,118), A (114.1,118), B (182,68.6), C (250,118), D (276,38.1); upper ray to (300,30.3), lower ray to (275.3,118)
(extend the lower ray to ~ (300,118)). Drop the "not to scale" note. Keep the "18°" arc at O.

**F3 five-stick figure (recap)**, true scale, stick 60: O (30,118), A (90,118), B (138.5,82.7), C (187.1,118),
D (205.6,60.9), E (224.2,118); upper ray to (300, 20.5), lower to (300,118). Fifth stick DE dashed/new color.

**F4 variant OFF-SCALE (variant + try2)**: drawn with a 15° wedge, LABELLED "12°", "not drawn to scale", stick 60:
O (30,118), A (90,118), B (142,88), C (193.9,118), D (223.9,66), E (253.9,118); upper ray to (300,45.7). "?" at D (angle CDE).

**F5 variant TRUE-SCALE (variant-answer)**, stick 55: O (30,118), A (85,118), B (135.2,95.6), C (185.5,118),
D (222.3,77.1), E (259.1,118); upper ray to (300,54.2).

"Meets its ray at" / "steeper" angle = the angle between a stick and the ray it ends on, on the O side:
AB at B = angle OBA, BC at C = angle OCB (= BCA), CD at D = angle ODC (= CDB), DE at E = angle OED.
Draw these as small arcs on the O side of the landing point.

Never show 72 before sol1-third line 6. The angles 36, 54, 108 are fine exactly where the script derives them; no sliding readouts that pass through choice values. Never show 84 before variant-answer line 3.

## Scenes (line numbers are 1-based within the scene)

**intro** (1 line): F1 from frame 0 with the "18°" arc. On "five equal sticks" pulse the four equal-tick marks.
Optional faint "×5?" chip; do NOT draw a fifth stick here. Then the question card starts (full question by ~8 s).

**question** (4 lines): F1 on the left, question text on the right.
L1 highlight the two rays + "18°". L2 dots A, C on the lower ray and B, D on the upper ray light up.
L3 tick marks on OA, AB, BC, CD (one at a time), text "OA = AB = BC = CD". L4 "∠BCD = ?" with a "?" arc at C between CB and CD;
choice row A 36, B 54, C 72, D 90, E 108 appears.

**asked** (3 lines): L1 name line (no new visual). L2 shade the three triangles in turn: OAB, ABC, BCD (one color each, soft fill,
one at a time; don't leave all three semi-transparent stacked). L3 the "?" arc at C pulses, label "angle between CB and CD";
"not drawn to scale" note pulses.

**try1** (pause, hold 5, `<Countdown seconds={5}>`): F1 + question still visible.

**sol1-first** (6 lines) - switch to F2.
L1 nothing new (maybe a "1" on triangle OAB). L2 TOOL card: a generic triangle with tick marks on its two equal sides and
matching arcs on the two base angles (at the ends of the third side). L3 shade triangle OAB, ticks on OA and AB, arcs "18°" at O and "18°" at B (angle OBA).
L4 "18 + 18 + ? = 180" (side row). L5 arc "144°" at A (angle OAB); row "180 − 18 − 18 = 144".
L6 highlight the straight line O–A–C, "180°" bracket; arc "36°" = angle BAC; row "180 − 144 = 36".

**sol1-second** (2 lines): L1 shade triangle ABC, ticks AB, BC; arc "36°" at C = angle BCA (between CB and CA, toward O). L2 arc "108°" at B = angle ABC;
row "180 − 36 − 36 = 108".

**sol1-third** (6 lines): L1 highlight the straight line O–B–D. L2 the three angles at B below that line, in order from BO:
"18°" (OBA), "108°" (ABC), "?" (CBD). L3 row "18 + 108 = 126", then "180 − 126 = 54"; arc "54°" = CBD.
L4 shade triangle BCD, ticks BC, CD; arc "54°" at D = CDB. L5 row "180 − 54 − 54". L6 "= 72°" + Answer reveal "C  72°" (chime at line END).

**sol2-fact** (3 lines): separate generic triangle (not the zigzag), one side extended past a corner.
L2 color the outside angle (green) and the two far inside angles (purple, purple), label "outside = far + far".
L3 show the neighbor (inside angle at that corner, gray) and two rows: "outside + neighbor = 180" and "far + far + neighbor = 180".

**sol2-chain** (7 lines) - back to F2, clear old arcs.
L1 triangle OAB: "18°" at O and "18°" at B, ticks OA, AB; extend OA past A (it's the ray), outside angle BAC "18 + 18 = 36".
L2 ticks AB, BC; arc "36°" at C (BCA). L3 outline the BIG triangle OBC (O, B, C), extend OB past B toward D along the top ray;
outside angle CBD "18 + 36 = 54". L4 ticks BC, CD; arc "54°" at D (CDB).
L5 PATTERN: the landing arcs on the O side at B, C, D glow in sequence with labels "18°", "36°", "54°" and a "+18" chip between each.
L6 row "54 + 54 = 108", "180 − 108 = 72" (72 is already revealed, fine). L7 small "When?" card: "equal-stick zigzag → outside angles".

**traps** (5 lines): one red trap card per line, figure F2 small beside it with the relevant arc.
L1 "A  36" = angle BCA highlighted (arc between CB and the ray CA), vs the wanted angle between CB and CD.
L2 "B  54" = arc CBD/CDB highlighted, with "base angle, not the top angle".
L3 "D  90": "36 + 54 = 90" with the WHOLE row struck through (both sides, so no false equation remains). "not a rule".
L4 "E  108": "54 + 54 = 108" struck through as a whole; beside it the right step "180 − 108" in green.
L5 habit card: an angle arc labelled "∠BCD = 72°" style (three letters + value).

**variant** (3 lines): F4 (off-scale, labelled "12°"). L1 "12°" arc, fifth stick DE appears. L2 ticks on OA, AB, BC, CD, DE,
"OA = AB = BC = CD = DE", E highlighted on the bottom ray past C. L3 "∠CDE = ?" with "?" arc at D (between DC and DE).

**try2** (pause, hold 5): F4 + variant text still visible.

**variant-answer** (3 lines): F5 (true scale). L1 landing arcs appear in sequence: "12°" at B, "24°" at C, "36°" at D, "48°" at E,
"+12" chips between. L2 shade triangle CDE, ticks CD and DE, "48°" at C (angle DCE) and "48°" at E; row "48 + 48 = 96".
L3 row "180 − 96 = 84°" + Answer reveal "84°" (chime at line END).

**recap** (5 lines): L1 key-idea card "Each equal stick meets its ray one wedge angle steeper." L2 "top angle = 180 − 2 × base angle".
L3 F3: landing arcs "18°, 36°, 54°" at B, C, D, then the fifth stick DE with "54 + 18 = 72" and arc "72°" at E. L4 do NOT draw a sixth
stick (at true scale it would fold back onto DE). Instead a small red card: "base angles 90° + 90° = 180° → 0° left for the top: no triangle".
Show "72 + 18 = 90" first on L4, then the red card. L5 `<SignOff text="See you at the next one!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Only 5 Sticks Fit?"** Figure F1 (OFF-scale, labelled 18°), big, four ticked sticks,
red "?" arc at C. No answer, no choice row.

## meta.json text
- title: `Only 5 Equal Sticks Fit This 18° Wedge | AMC 8 Geometry` (55 chars)
- description:
```
Two rays meet at 18°, and four equal sticks zigzag between them. What is angle BCD?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on angles in isosceles triangles, solved with base angles, straight lines and the exterior angle of a triangle (Level 5 of 5).
Walk up a zigzag of equal sticks one triangle at a time.
Then learn the outside-angle shortcut, the common traps, and try a 12° variant.

<chapter lines from tts.py>
```
- pinned_comment: `Two rays from O meet at 18°, and OA = AB = BC = CD. What is angle BCD? Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_geometry_template:c1-075`, created `2026-11-18`, posts `[]`.
