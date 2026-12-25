# Builder brief: 2026-12-25-right-angle-climbs-the-side

Question `amc_practice_amc10_mock_test_template:c2-124` (AMC 10, level 4).
Prompt: Square \(ABCD\) has side length \(6\). Point \(E\) is on \(\overline{BC}\) and point \(F\) is on \(\overline{CD}\), so that \(\angle AEF=90^\circ\) and \(\angle EAF=30^\circ\). What is the area of triangle \(AEF\)?
Core trick: a right angle with its corner on a square's side makes two similar corner triangles (ABE ~ ECF); the 30° gives the ratio √3.

Choices A 6√3, **B 14√3 − 12 (correct, ≈ 12.25)**, C 8√3, D 18, E 28√3 − 24. Variant (side 8, AE = 2·EF) = **20**.
`verify.py` asserts every number and pixel here. Line refs are L0 = first line of a scene. App-first (`"mp4": "pending"`): scenes + Thumb, do NOT render video.mp4.
Hook pattern: **trap-first** (assigned; choice A, from reading slanted AE as 6). Sign-off text "You have got this!".

## Packaging
Title: "30° in a Square: Can You Find the Area? | AMC 10 Geometry". Thumb hook: **"Just One Length?"** ("Length?" in red).
Pairs considered (title hook / thumb hook):
1. "30° in a Square: Can You Find the Area?" / "Just One Length?" (chosen)
2. "The Slanted Side Trap: Find the Area" / "Is It 6?"
3. "A Triangle Leans in a Square. How Big?" / "30° and a 6"
4. "One 30° Angle, One 6: What Area?" / "Enough Clues?"
5. "It Looks Easy: A Triangle in a Square" / "Look Again"
1 beats 4: it names the square, which is what someone would search for, and the thumb adds the real puzzle (one length only). 2 points straight at the trap.

## Figure (use everywhere, to scale)
Main square, 100 px per unit, x ↦ 180 + 100x, y ↦ 780 − 100y:
A (180, 780) bottom left, B (780, 780) bottom right, C (780, 180) top right, D (180, 180) top left, E (780, 526.4) on the right side, F (633.6, 180) on the top side.
True lengths: BE ≈ 2.54, EC ≈ 3.46, CF ≈ 1.46, DF ≈ 4.54, AE ≈ 6.51. E is BELOW the middle of the right side and F is near C; don't move either to a midpoint.
- Labels: A left-below, B right-below, C right-above, D left-above, E right of the side, F above the top side. Lengths of the right side go right of x = 800, of the top side above y = 165.
- Colours: triangle AEF green #0cc281 tint; big corner ABE purple #7b61ff; small corner ECF orange; third corner ADF grey-blue. A length found in a corner uses that corner's colour. Red only for traps.
- Right-angle squares at E (rotated along EA and EF), B, C, D. 30° arc at A between AE and AF.
- Panel for working: x from 960 to 1860, maths ≥ 48 px, stage above y = 860.

Variant square, 75 px per unit, same corners on screen: E (780, 480) = the midpoint of BC, F (630, 180).

## Global rules
- Never mark ∠BAE = ∠FEC, or say "similar", before `sol1-angles` L3 / L4.
- Never show 2√3, or any of BE, EC, CF, DF, before their line in `sol1-lengths`. Until then the only length on the figure is 6 (on AB).
- Never show 14√3 − 12 as a result or light up B before `sol1-total` L2 (the plain choice row is fine). No decimal of the answer before that either.
- Never write 6 on AE except struck out in red (traps L0–L1).
- Variant: never show E as a midpoint tick, 4, or 20 before their lines in `variant-solve`. In `variant` and `try2` the figure is drawn to scale with only "8" and "AE = 2·EF" written.

## Scenes
**intro** Figure complete from frame 0 (square, triangle, 6 on AB, 90° and 30° marks). L0: card "6√3 ?" and a red cross on "wrong". L1: AE pulses with a thick stroke. Don't write why (no "6" on AE).

**question** Full question card with the five choices from the start of the scene, figure beside it. L0: AB gets "6", then E and F pulse on their names. L1: right angle at E, then the 30° arc. L2: triangle AEF fills. L3: name line, nothing new.

**asked** L0: triangle AEF outlined, right-angle mark at E pulses. L1: pills "known: side = 6" and "want: area of AEF"; AE, EF, AF each get a "?".

**try1** pause, `<Countdown seconds={5}>`, question, figure and choices visible.

**sol1-angles** L0: ABE and ECF tint, right-angle marks at B and C. L1: zoom or inset at E: straight line B–E–C with its three angles, 90° in the middle.
L2: panel "∠AEB + ∠FEC = 90°" (180 − 90 = 90), then "∠AEB + ∠BAE = 90°" lines up under it. L3: ∠BAE and ∠FEC get the same single arc in the same colour. L4: also the two right angles; lift copies of ABE and ECF to the panel, turned to the same orientation (small one: EC along the base under AB, right angles at the same corner), label "similar: ABE ~ ECF".

**sol1-ratio** L0: AEF with 30° at A, 60° at F, 90° at E. L1: an equilateral triangle of side 2 split in half: sides 1, √3, 2, with "2² − 1² = 3". L2: match it to AEF: "AE = √3 · EF" (EF faces the 30° angle).
L3: AE is highlighted as the hypotenuse of ABE, EF as the hypotenuse of ECF. L4: table "big = √3 × small": AE–EF, AB–EC, BE–CF.

**sol1-lengths** Keep the matching table visible. L0: AB and EC pulse; "EC = 6/√3". L1: "6/√3 · √3/√3 = 6√3/3 = 2√3"; 2√3 lands on EC. L2: "BE = 6 − 2√3" lands on BE.
L3: BE and CF pulse; "CF = (6 − 2√3)/√3". L4: "6/√3 = 2√3", "2√3/√3 = 2". L5: "CF = 2√3 − 2" lands on CF. L6: "DF = 6 − (2√3 − 2) = 8 − 2√3" lands on DF (show the sign change).

**sol1-corners** Each corner lights as it is counted. L0: "½ · 6 · (6 − 2√3) = 3(6 − 2√3) = 18 − 6√3". L1: "½ · EC = √3". L2: "√3(2√3 − 2) = 6 − 2√3" (√3 · 2√3 = 6). L3: "½ · 6 · (8 − 2√3) = 3(8 − 2√3) = 24 − 6√3".

**sol1-total** L0: the three areas stacked in columns, "18 + 6 + 24 = 48" and "6√3 + 2√3 + 6√3 = 14√3", so corners = "48 − 14√3". L1: the corners slide off the square; "36 − (48 − 14√3) = 36 − 48 + 14√3". L2: "14√3 − 12", choice B green, chime at the END of the line; small note "≈ 12.25" may appear after it.

**sol2-plan** Clean figure, only AEF tinted. L1: "area = ½ · AE · EF". L2: "EF = AE/√3" drops in: "area = AE²/(2√3)".

**sol2-solve** L0: ABE tints, AE² circled in the formula. L1: "AE² = 6² + BE²", "BE = 6 − 2√3 (from EC = 6/√3 = 2√3)", so this solution's link to Solution 1 is visible. L2: "(6 − 2√3)² = 36 − 24√3 + 12" with "2 · 6 · 2√3 = 24√3" and "(2√3)² = 12". L3: "36 + 36 + 12 = 84", "AE² = 84 − 24√3".
L4: "84/(2√3) = 42/√3 = 42√3/3 = 14√3". L5: "24√3/(2√3) = 12", then "area = 14√3 − 12 ✓ B". L6: card "When to pick it: you know how the two legs compare".

**traps** One card per choice, small figure on the left. A (L0): "AE = 6 → 36/(2√3) = 6√3" in red. L1: 6 on AE is struck out; swing AB up about A onto line AE: it stops short of E (true AE ≈ 6.51), hypotenuse tag.
C (L2): "BE = 2√3 → (36 + 12)/(2√3) = 48/(2√3) = 8√3"; the 2√3 moves from BE to EC. D (L3): "36/2 = 18"; the three corners tint, "corners = 48 − 14√3 ≈ 23.75 > 18".
E (L4): "AE · EF = 28√3 − 24, then × ½ → 14√3 − 12". These are "what you'd get if" stories: don't call them common mistakes.

**variant** L0: variant square with 8 on AB, right angle at E. L1: "AE = 2 · EF", "area of AEF = ?". No 30° mark here. **try2** pause, `<Countdown seconds={5}>`, the variant visible.

**variant-solve** L0: ABE and ECF tint with the matching arcs, "ratio 2". L1: "EC = 8/2 = 4", then "BE = 8 − 4 = 4". L2: "AE² = 8² + 4² = 80". L3: "area = ½ · AE · (AE/2) = AE²/4". L4: "80/4 = 20", chime at the end.

**recap** L0: main figure, both corner triangles tinted with matching arcs. L1: AE and EF highlighted; "AE : EF = AB : EC = BE : CF". L2: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Just One" / "Length?" at 96 px, "Length?" in red. Figure: the main square big on the right (scale the coordinates above), triangle AEF tinted green, "6" on AB, the 30° arc labelled at A, right-angle mark at E. No matching arcs, no corner tints, no other lengths, no choices.
