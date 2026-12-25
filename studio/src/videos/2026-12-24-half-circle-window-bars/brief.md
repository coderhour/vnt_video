# Builder brief: 2026-12-24-half-circle-window-bars

Question `amc_practice_amc10_geometry_template:c1-616` (AMC 10, level 4). Semicircle, AB = 65, AD = 25, BC = 33, find DC.
Answer **39, choice D** (index 3). Variant: AB = 65, AD = 16, BC = 25 → **52**. `verify.py` asserts every number below.
Hook pattern: **real-world setup** (a half-circle window with three straight bars).
Sign-off: `<SignOff text="Keep that pencil moving!" />`.

Title: "Semicircle, 3 Chords, One Missing | AMC 10 Geometry". **Thumb hook: "Think It's 7?"**
Pairs considered (title hook → thumb hook):
1. "Semicircle, 3 Chords, One Missing" → "Think It's 7?" (chosen)
2. "25, 33 and a Mystery Side: It's Not 7!" → "How Long?"
3. "Three Bars in a Half-Circle Window" → "Not 7!"
4. "Stretch Two Sides, Find the Third" → "Where's P?"
5. "This Half Circle Hides Two Right Angles" → "Find DC"
Why 1 beats 2: it carries the words people search ("semicircle", "chords") and leaves the trap number to the thumbnail.

Related, not a duplicate: `2026-11-30-two-two-seven-diameter` (three sides known, find the DIAMETER; midpoints + a quadratic, Ptolemy second).
Here the diameter is known and solution 1 (stretch the sides to a big triangle) is new. Don't copy its scenes.

## Figure (maths coordinates, y up, true to scale)
- A(0, 0), B(65, 0), O(32.5, 0), radius 32.5. D(9.615, 23.077), C(48.246, 28.431). Order on the arc: A, D, C, B.
- P(26.923, 64.615): lines AD and BC meet there. PA = 70, PB = 75, PD = 45, PC = 42.
- Plain semicircle scenes: about 14 px per unit (910 px wide, 455 px tall). From sol1-extend on, P needs height 65:
  about 10.5 px per unit (683 × 678 px), figure left, equations on a right panel. Zoom out smoothly at the start of sol1-extend.
- DC is NOT parallel to AB (C is higher than D) and the diagonals are NOT perpendicular. Compute from coordinates, never eyeball.
- Diagonals AC and BD: AC goes from A to C, BD from B to D. The angle marks: right angle ACB at C, right angle ADB at D.
- Labels: A below-left, B below-right, D left/above-left, C right/above-right (outside the arc), O below the base, P above.
  "65" below the base, "25" outside AD on the left, "33" outside BC on the right, "?" just inside DC (below it).
  When P is on, move 25 and 33 inside if they would hit the PD / PC labels.
- Variant: D(3.938, 15.508), C(55.385, 23.077); AC = 60, BD = 63. AD is short: put "16" outside it on the left.

Colours: AD / BC bars dark; DC (the goal) orange; triangle PCA (and AC) green `#0cc281`; triangle PDB (and BD) purple `#7b61ff`;
traps red `#ef4343`; correct answer `#21c45d`. The sol1-right angle colours (green, purple) are local to that scene.

## Global rules
- No diagonal, no right-angle mark, no O and no P before the Solution 1 chapter (intro, question, asked, try1 show only the bank figure).
- 39 appears only un-highlighted in the choice row before sol1-shrink line 3; 56 only in the choice row before sol1-diagonals line 0.
- Do not show 60 before sol1-diagonals line 1, nor x = 5 / y = 3 before sol1-solve line 3, nor 3/5 before sol1-shrink line 1.
- In the variant, no 60, 63, 3780, 3380 or 52 before their variant-a lines. DC is "?" until then.
- Labels PD = 45, PB = 75, PC = 42, PA = 70 appear only in sol1-shrink.
- Every spoken number is on screen at that moment, KaTeX with `\dfrac`, ≥ 48 px. Rows end before x ≈ 1880; stage above y ≈ 860.
- Line indices below count from 0.

## Scenes
1. **intro** (≤ 8 s). The figure from frame 0, styled as a half-circle window (light-blue glass, wooden arch and sill, three bars AD, DC, CB).
   Line 0: width arrow "65 in" under the sill. Line 1: bar AD glows "25", BC glows "33", then DC glows orange with "?".
2. **question**. The window style melts into the plain figure; the full question card is up from line 0:
   "In the figure, points D and C lie on a semicircle with diameter AB, in the order A, D, C, B. AB = 65, AD = 25 and BC = 33. What is DC?"
   Line 1: arc and base glow, D and C pulse. Line 2: a dot runs along the arc, letters pop A, D, C, B. Line 3: labels 65, 25, 33 on their words.
   Line 4: DC orange "?". Line 5: choice row A 7, B 25, C 33, D 39, E 56, each popping on its word.
3. **asked**. Line 0: base, then AD and BC glow, then DC orange, pill "DC = ?". Line 1: AB pulses, pill "AB is a diameter".
4. **try1**. Pause card, hold 5, `<Countdown seconds={5}>`, figure with 65, 25, 33 and the choices still visible.
5. **sol1-right** ("Solution 1: build a big triangle"). D and AD, DC faded here.
   Line 0: draw CA and CB. Line 1: "?" arc at C, O dot appears. Line 2: draw OC; equal tick marks on OA, OC, OB;
   shade triangles AOC and COB lightly. Line 3: green arcs at A and at C (angles OAC, OCA), purple arcs at B and at C (angles OBC, OCB);
   row `2 g + 2 p = 180^\circ` (draw g / p as coloured dots or arcs). Line 4: row `g + p = 90^\circ`; the two arcs at C merge into a right-angle mark.
   Line 5: fade O and OC; bring D back, draw BD, right-angle mark at D (angle ADB), green tick.
6. **sol1-diagonals**. Full figure with both diagonals. Line 0: shade triangle ABC; rows `AC^2 = 65^2 - 33^2 = 4225 - 1089 = 3136`, `AC = 56`; label 56 on AC.
   Line 1: shade triangle ABD; rows `BD^2 = 65^2 - 25^2 = 4225 - 625 = 3600`, `BD = 60`; label 60 on BD.
7. **sol1-extend**. Line 0: zoom out; AD extends past D and BC past C as dashed lines that meet at P. Line 1: triangle PCA outlined green, then
   PDB outlined purple; angle P arc shared; right-angle marks at C (angle PCA, on the P side: P, C, B are on one line) and at D (angle PDB).
   Pull the two triangles out side by side, turned the same way, if space allows (this is the scene's key visual):
   PCA has right angle C, legs PC and CA = 56, long side PA; PDB has right angle D, legs PD and DB = 60, long side PB.
   Line 2: `\dfrac{AC}{BD} = \dfrac{56}{60} = \dfrac{14}{15}`. Line 3: match the long sides, `PA = 14x`, `PB = 15x`.
   Line 4: match the shared-angle legs, `PC = 14y`, `PD = 15y`.
8. **sol1-solve**. Figure with 14x, 15x as outside brackets (whole sides) and 15y on PD, 14y on PC.
   Line 0: AD glows as "whole side minus top piece"; `14x - 15y = 25`. Line 1: BC the same; `15x - 14y = 33`.
   Line 2: add, `29x - 29y = 58`, `x - y = 2`. Line 3: second row minus first row, `x + y = 8` (show the working:
   `(15x - 14y) - (14x - 15y) = 33 - 25`); then `x = 5`, `y = 3`.
9. **sol1-shrink**. Line 0: `PD = 15 \cdot 3 = 45`, `PB = 15 \cdot 5 = 75`, labels on the figure.
   Line 1: `\dfrac{PD}{PB} = \dfrac{45}{75} = \dfrac{3}{5}`, `\dfrac{PC}{PA} = \dfrac{42}{70} = \dfrac{3}{5}` (labels 42 = 14·3 and 70 = 14·5).
   Line 2: triangle PBA outlined, triangle PDC filled orange. Show a copy of PBA mirrored across the bisector of angle P (B lands on ray PA, A on
   ray PB), shrinking to 3/5 until it lands exactly on PDC (B → D, A → C). This is the one strong motion beat.
   Line 3: `DC = \dfrac{3}{5} \cdot 65 = 39`; Answer badge 39, choice D turns green; chime at the END of the line.
10. **sol2** ("Solution 2: Ptolemy's theorem"). Zoom back to the plain semicircle; no P. Line 0: complete the circle faintly (dashed lower half);
    the four points A, D, C, B glow; title "Ptolemy's theorem".
    Line 1: `AC \cdot BD = AD \cdot BC + AB \cdot DC`, each product coloured with its segments. Line 2: small inset rectangle in a circle, sides a, b, diagonals c:
    `c \cdot c = a \cdot a + b \cdot b`, then `c^2 = a^2 + b^2`. Then remove it. Line 3: `56 \cdot 60 = 3360`. Line 4: `25 \cdot 33 = 825`.
    Line 5: `3360 = 825 + 65 \cdot DC`. Line 6: `65 \cdot DC = 3360 - 825 = 2535`. Line 7: `DC = \dfrac{2535}{65} = 39` ✓ (chime at the end).
    Line 8: "Pick this when: 4 points on a circle, 6 lengths, only 1 missing" (4 sides + 2 diagonals = 6).
11. **traps** ("Common traps"). Red card per choice.
    Line 0: A 7: `65 - 25 - 33 = 7`; the bars 25, 7, 33 laid flat along the base in red fill it exactly.
    Line 1: the real bent path A-D-C-B above the straight base; `25 + DC + 33 > 65`.
    Line 2: B 25 with AD in red, C 33 with BC in red. Line 3: radii from O to D and C; arc AD "≈ 45°", arc BC "≈ 61°".
    Line 4: `180^\circ - 45^\circ - 61^\circ = 74^\circ`, arc DC "≈ 74°", DC glows "longest".
    Line 5: E 56 with diagonal AC in red.
12. **variant-q** ("Your turn: a variant"). Variant figure (window tint again). Line 0: 65 on the base. Line 1: 16 on AD, 25 on BC, "?" on DC.
13. **try2**. Pause card, hold 5, `<Countdown seconds={5}>`, variant figure still visible.
14. **variant-a**. Line 0: both diagonals and right-angle marks; `AC = \sqrt{65^2 - 25^2} = 60`, `BD = \sqrt{65^2 - 16^2} = 63`.
    Line 1: `60 \cdot 63 = 3780`, with `AC \cdot BD = AD \cdot BC + AB \cdot DC` above it. Line 2: `16 \cdot 25 = 400`, `65 \cdot DC = 3780 - 400 = 3380`.
    Line 3: `DC = \dfrac{3380}{65} = 52`, Answer badge (chime at the end). Silent side note allowed: "Big triangle way: x = 5, y = 4, and 4/5 of 65 = 52".
15. **recap** ("Recap"). Main figure. Line 0: right-angle marks at C and D, then diagonals 56 and 60. Line 1: left card, big triangle with the 3/5 copy;
    right card, Ptolemy's formula. Line 2: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"Think It's 7?"** at 96 px ("7?" in red). The semicircle big, bars AD "25" and BC "33", base "65",
DC thick orange with a large "?". No letters needed, no diagonals, no P, no 39, no choices, no captions.

## Description
Replace the line "CHAPTERS" in `videos/<slug>/meta.json` with the chapter lines from tts.py.
