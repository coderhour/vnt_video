# Build brief: 2026-11-30-hexagon-arc-chords

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c5-102` (difficulty 5). Answer **6 + 2√3** (choice D,
index 3). Variant (PA = 1, PB = 2) answer **4 + √3** (not one of the main choices). App-first: `meta.json` has `"mp4": "pending"`
(description has a `CHAPTERS` placeholder line: replace it with the tts.py chapter list).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860. Figure in the left half (x 150-920), equation rows
on a right panel (x 980-1880). Radicals in KaTeX (`6+2\\sqrt{3}`), >= 48 px.

Bank prompt (verbatim on the question card): "Regular hexagon \(ABCDEF\) has its corners on a circle. Point \(P\) is on the arc
from \(A\) to \(B\) that contains no other corner, with \(PA=2\) and \(PB=3\). The figure is not drawn to scale. What is \(PD\)?"
Choices A-E: 6 − 2√3, 6√2, 4 + 3√3, 6 + 2√3, 6 + 3√3.
(Our figure IS drawn to scale, from verify.py; the card still carries the bank's "not drawn to scale" sentence, which is read aloud.)

Hook pattern: **trap-first** (assigned; fits: the trap is using 30° for angle APB, choice A = 6 − 2√3). Intro line: "The tempting
answer is six minus two root three. It's wrong, and here's the trap." Figure on screen from frame 0 (circle, hexagon, PA, PB, PD);
on the intro, a red tag "6 − 2√3?" next to PD, struck through in red at the end of the line. Do NOT show 150°, 90°, H or any length
other than 2 and 3 there.

Sign-off: "You have got this!" -> `<SignOff start={at(recap, 2, 0.1)} text="You have got this!" />`.

## Global rules
- Never show 6 + 2√3 as a result, (6+2√3)², 48 + 24√3, a check on choice D before sol1-pd L7 (48 + 24√3 appears on L7),
  except the choice row itself. The candidate (6 + 2√3)² row appears on sol1-pd L8, its expansion on L9, the boxed answer
  `PD = 6 + 2\sqrt3` + check on choice D on L10 (chime at END of L10). sol2 L9 shows `PD = 2\sqrt3 + 6` (chime at END of L9).
- Pre-pause scenes (intro, question, asked, try1) must not show 150°, 60° arcs, H, the right angle at P, the center O or s.
- Variant: never show 4 + √3, 19 + 8√3 or 5 + 2√3 before variant-answer. variant / try2 show only the variant figure with
  PA = 1, PB = 2 and "PD = ?". 4 + √3 appears on variant-answer L2 (chime at END of L2).
- Point labels (A-F, P, H, O) and lengths on the figure >= 48 px.
- Colours: hexagon outline text colour `#333`; circle light grey; PA primary `#0cc281`; PB secondary `#7b61ff`; PD bold
  dark with the "?" tag; helper lines (perpendicular AH, extension PH, radii) dashed grey; traps `#ef4343`; correct `#21c45d`.
  Right-angle squares ONLY where stated (H in sol1-ab; P in triangle APD in sol1-pd; B in triangle ABD in sol2).

## Main figure (exact, from verify.py: centre O (520, 470), R = 330 px = hexagon side s; 68.23 px per unit)
Hexagon counter-clockwise in maths terms, A at the right, like the bank SVG:
A (850.0, 470.0), B (685.0, 184.2), C (355.0, 184.2), D (190.0, 470.0), E (355.0, 755.8), F (685.0, 755.8).
P (821.8, 336.5) on the minor arc AB (23.86° from A at the centre). Circle spans x 190-850, y 140-800.
H (900.8, 424.4) = foot of the perpendicular from A to line BP extended past P (only from sol1-ab L1).
Labels (outside the circle): A (885, 485), B (700, 150), C (330, 150), D (150, 485), E (330, 805), F (700, 805), P (860, 320),
H (930, 420). Length tags: "2" on PA at (860, 410) (right of the short chord), "3" on PB at (735, 245) (above-right of the chord).
PA px 136.4 (2 units), PB px 204.7 (3 units), PH 118.2 px (= √3 units): all to scale.
Checked: angle APB = 150° and angle APD = 90° are true in the drawing; angle BPD = 60° (not marked anywhere); PD passes 68 px from
O, so it doesn't look like a diameter; no other false right angles near P. Keep PD and AD visibly different lines.

## Scenes
**intro** (chapter "The question"): figure built. Hook tag as above.

**question**: question card (prompt + choice row) on the right panel by L1 ("Hi, I'm Vantee.") at the latest (~8 s).
L2 draw-pulse the hexagon A-F labels in order, then the circle. L3 pulse arc AB (short arc, thick primary) and P on it; tags "2", "3"
pulse on PA, PB. L4 pulse PD with "PD = ?". L5 / L6 pulse the choices as read (A, B, C on L5; D, E on L6).

**asked**: L1 highlight PA (green) and PB (purple) with their tags; a small "side = ?" tag on side AB. L2 highlight PD and the
corner D, plus a faint dashed A-D line labelled "across from A" (no "diameter" word yet).

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question card + figure stay visible.

**sol1-angle** (chapter "Solution 1: angles and right triangles"): L1 draw 6 radii from O (dashed grey) splitting the circle into 6 arcs,
fade them to faint. L2 row `360° ÷ 6 = 60°`, a "60°" tag on each arc (at least on arc AB). L3 shade the big arc from B round through
C, D, E, F back to A (the arc NOT containing P) in light purple, tag "300°". L4 row "angle on the circle = ½ × its arc". L5 mark
angle APB at P (arc, red-free, secondary colour) with "150°"; row `∠APB = ½ × 300° = 150°`.

**sol1-ab**: L1 extend line BP past P to H (dashed), draw AH dashed, right-angle square at H. L2 mark angle APH = 30° at P
(between PA and the extension); row `180° − 150° = 30°`. L3 tint triangle APH, tag "2" on PA as hypotenuse, chip "30-60-90".
L4 tags "1" on AH and "√3" on PH; row `AH = 1, PH = \sqrt3`. L5 bracket B-H labelled `3 + \sqrt3`; tint triangle AHB (right angle at H).
L6 row `AB^2 = 1^2 + (3+\sqrt3)^2`. L7 row `(3+\sqrt3)^2 = 9 + 6\sqrt3 + 3`. L8 row `AB^2 = 13 + 6\sqrt3` (box it).

**sol1-pd**: L1 clear AH/PH helpers; draw the 6 radii again and tint the 6 equilateral triangles alternately (faint). L2 highlight
diameter A-O-D, tags "s" on OA and OD, row `AD = 2\,AB` on the right. L3 row `AD^2 = 4\,AB^2 = 52 + 24\sqrt3`. L4 draw triangle APD
(PA, PD, AD), right-angle square at P (true: 90° in the drawing). L5 shade the semicircle on the A-D diameter cut off by angle APD
(the half NOT containing P: the lower half through E and F, y > 470), tag "180°", row `½ × 180° = 90°`. L6 row
`PD^2 = AD^2 − PA^2`. L7 row `= 52 + 24\sqrt3 − 4 = 48 + 24\sqrt3`. L8 row `(6+2\sqrt3)^2 = ?`. L9 row
`= 36 + 24\sqrt3 + 12 = 48 + 24\sqrt3` with a green check. L10 boxed `PD = 6 + 2\sqrt3`, check on choice D, chime at END.

**sol2** (chapter "Solution 2: Ptolemy's theorem"): L1 fade the hexagon to faint, keep the circle; bold the quadrilateral A-P-B-D
(sides AP, PB, BD, DA) and dot the 4 corners. L2 chip "Ptolemy's theorem". L3 general row
`d_1 \cdot d_2 = (\text{opp}) \cdot (\text{opp}) + (\text{opp}) \cdot (\text{opp})`. L4 draw diagonals AB and PD (dashed accent);
colour-pair PA & BD (green) and PB & AD (purple); row `AB \cdot PD = PA \cdot BD + PB \cdot AD`. L5 tags "s" on AB, "2s" on AD.
L6 right-angle square at B in triangle ABD (true: 90°), tag `s\sqrt3` on BD, row `BD^2 = (2s)^2 − s^2 = 3s^2`.
L7 row `s \cdot PD = 2 \cdot s\sqrt3 + 3 \cdot 2s`. L8 strike each s (one `\cancel` per s, all three terms). L9 boxed
`PD = 2\sqrt3 + 6`, chime at END. L10 chip "4 points on a circle + known lengths → Ptolemy".

**traps** (chapter "Common traps"): one red trap card per choice, each with its working (sums verified in verify.py):
- L1-L2 Choice A `6 − 2\sqrt3`: card shows `∠APB = 30°` (red, wrong) → `AB^2 = 13 − 6\sqrt3` → `PD^2 = 48 − 24\sqrt3`. On L2 the
  figure shows the 300° arc again and the correct 150° in green.
- L3 Choice B `6\sqrt2`: `∠APB = 120°` → `AB^2 = 4 + 9 + 6 = 19` → `PD^2 = 4 \cdot 19 − 4 = 72`.
- L4-L5 Choice C `4 + 3\sqrt3`: `PD^2 = 4AB^2 − 3^2 = 43 + 24\sqrt3`. On L5 the triangle APD with the right-angle square at P, PA and
  PD highlighted as the legs, AD as the longest side.
- L6 Choice E `6 + 3\sqrt3`: `s \cdot PD = 3 \cdot s\sqrt3 + 3 \cdot 2s` with the first 3 in red (should be PA = 2).

**variant** (chapter "Your turn: PA 1, PB 2"): new figure, same circle/hexagon coords, P at (830.5, 358.3) (19.79° from A;
to scale for PA = 1, PB = 2 with s ≈ 2.65). Tags "1" on PA, "2" on PB, "PD = ?". L2 pulse PD.

**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant figure visible.

**variant-answer** (chapter "PA 1, PB 2: the answer"): L1 quadrilateral APBD bold; row `s \cdot PD = 1 \cdot s\sqrt3 + 2 \cdot 2s`.
L2 `PD = \sqrt3 + 4` boxed, chime at END. L3 row `AB^2 = 5 + 2\sqrt3`. L4 row `PD^2 = 4(5 + 2\sqrt3) − 1^2 = 19 + 8\sqrt3`.
L5 row `(4+\sqrt3)^2 = 16 + 8\sqrt3 + 3` with green check.

**recap** (chapter "Recap"): L1 mini figure: angle on circle = ½ arc (the 150° / 300° picture). L2 mini figure: diameter AD with the
right angle at P. L3 `<SignOff start={at(recap, 2, 0.1)} text="You have got this!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px, red): **"Think It's 30°?"** Figure: the main figure big (circle, hexagon, PA = 2 green,
PB = 3 purple, PD bold with "?"), angle APB marked with an arc and a red "30°?" No 150°, no 90°, no answer, no choices.
Title (meta.json): "Hexagon in a Circle: How Long Is PD? | AMC 10 Geometry" (54 chars). The thumb hook shares no key word with it.

Title + thumb-hook pairs considered: (1) "Hexagon in a Circle: How Long Is PD?" + "Think It's 30°?" (chosen: "hexagon" and
"circle" are what a parent searches, and the thumb names the real trap); (2) "PA = 2, PB = 3: Find PD in the Hexagon" + "Spot the 90°";
(3) "The 150° Angle Hiding in a Hexagon" + "Find PD" (gives away step one); (4) "Hexagon in a Circle: Not 6 − 2√3!" + "Hidden Right
Angle?" (radicals read badly in search); (5) "Two Chords, 2 and 3: How Far to D?" + "Hexagon Trap" (no search words).
