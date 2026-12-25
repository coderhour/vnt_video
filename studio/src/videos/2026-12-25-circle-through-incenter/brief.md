# Builder brief: 2026-12-25-circle-through-incenter

Question `amc_practice_amc10_geometry_template:c1-431` (AMC 10, level 4).
Prompt: In triangle ABC, angle BAC = 60° and BC = 12. Let I be the incenter. What is the radius of the circle through B, I and C?
Choices: A 2√3, B 3√3, C 4√3, D 6√3, E 8√3. Answer **4√3, choice C** (index 2).
Core trick: half angles give angle BIC = 90 + A/2 = 120°, isosceles radius triangles give 120° at the circle's center, so BC = r√3.
Variant: angle A = 90°, BC = 10 → BIC = 135°, center angle 90°, **r = 5√2**. `verify.py` asserts every number below.
Hook pattern: **trap-first** (as assigned; 6√3 = multiplying by √3 instead of dividing, resolved in `traps` lines 0 and 1).
Sign-off: `<SignOff text="Keep exploring!" />`.

Title: "Circle Through the Incenter: Radius 6√3? | AMC 10 Geometry" (58). **Thumb hook: "Don't Multiply!"**
Pairs considered (title hook → thumb hook):
1. "Circle Through the Incenter: Radius 6√3?" → "Don't Multiply!" (chosen)
2. "Circle Through B, I and C: How Big?" → "Think It's 6√3?"
3. "One Angle, One Side: Find the Circle" → "Enough Info?"
4. "Incenter Circle: Only 60° and 12 Given" → "Where's the Center?"
5. "Circle Through the Incenter: Find Its Radius" → "Not Centered at I!"
Why 1 beats 2: it carries the search word "incenter", and title and thumb tell one story (the multiplying step gives 6√3).

**Related videos, don't copy their scenes:** `2026-11-30-incenter-arc-midpoint`, `2026-11-30-arc-midpoint-incenter` (other questions about I and the big circle).
Never draw the circle through A, B, C here: it isn't used, and it has the same radius, which would confuse.

## Figures (maths coordinates, y up, true to scale)
- **Main**: B(0, 0), C(12, 0), A(2.329, 9.340), I(4.090, 3.196), P(6, -3.464), M(6, 0), circle r = 6.928 (lowest point y = -10.392, top y = 3.464).
  Angles 60 / 76 / 44 at A / B / C: the triangle is deliberately lopsided. Never print 76 or 44.
  Whole figure ≈ 38 px per unit (750 px tall), left side; equation panel right. In `sol1-center` and `sol1-radius` zoom to about 60 px per unit on
  the window x -1..13, y -6.5..5.5 (A and the bottom of the circle run out of the window; fade the edges).
- **Flipped half** (`sol1-radius`): the mirror image of P over BC is P'(6, 3.464). It lies on the circle but is NOT I. Don't letter it, and hide I, BI, CI and PI
  in this scene so the two points can't be mixed up.
- **Equilateral** (`sol2-*`): B(0, 0), C(12, 0), A(6, 10.392), I(6, 3.464), M(6, 0) (unlettered in Solution 2), Q(6, -3.464), same circle r = 6.928. About 36 px per unit.
- **Variant**: B(0, 0), C(10, 0), A(3.290, 4.698), I(3.772, 1.964), P(5, -5), r = 7.071 (lowest point y = -12.071). About 44 px per unit.
  Angles 90 / 55 / 35: never print 55 or 35.
- Label slots: A above, B left, C right, P below, M just above BC to the right of the line PM. In the main figure I goes up-right of its point, at about (4.8, 4.2), because the
  bisector to A leaves up-left. `BC = 12` on a dimension bracket just below BC in intro/question/asked; from `sol1-center` on, move 12 to a chip in the panel so it doesn't
  collide with PB, PI, PC. In the variant, I's label goes above-right too.

Colours: half angles at B green `#0cc281`, half angles at C purple `#7b61ff`; the circle through B, I, C and its radii orange;
in `sol1-center`, fade the green/purple arcs, then angle PIB = angle PBI in teal (single arc) and angle PIC = angle PCI in pink (double arc);
traps red `#ef4343`; correct answer `#21c45d`.

## Global rules
- Before `sol1-radius` line 6, 4√3 appears only in the choice row, with no highlight. In `intro`, 6√3 appears alone, never a choice row.
- No 120 anywhere before `sol1-angle` line 2. Angle BIC shows "?" until `sol1-angle` line 4.
- Don't draw or mark P (or any center) before `sol1-center` line 0. Its angle shows "?" until `sol1-center` line 5.
- There are three different 120s (B + C together, the angle at I, the angle at P): each gets its own label with its place ("B + C = 120°", "at I: 120°", "at P: 120°").
- The angles 68 and 52 (parts at I) are never printed: only "together 120°".
- 4√3 disappears from the figure at the start of `sol2-friendly` and returns in `sol2-mirror` line 1 as the length IQ, not yet as the radius.
- Don't call Q the center, or put the letter P in Solution 2, before `sol2-mirror` line 5.
- In the variant, show none of 45, 135, the angle at P, 100, 50, 5√2 before their `variant-a` line.
- Every spoken number is on screen at that moment, KaTeX with `\dfrac`, ≥ 48 px. Rows end before x ≈ 1880; stage above y ≈ 860. Degree signs on every angle row.
- Line indices below count from 0.

## Scenes
1. **intro**. Main figure from frame 0 (triangle, circle, I, letters; no numbers). Line 0: a red "6√3?" beside the circle. Line 1: it is struck out.
2. **question**. Full question card up from line 0, with the figure. Line 2: 60° at A, 12 on BC. Line 3: I pulses, then the circle draws round through B, I, C;
   "radius = ?" tag beside the circle (no radius drawn, that would show the center). Line 4: choice row A 2√3, B 3√3, C 4√3, D 6√3, E 8√3 pops on the words.
3. **asked**. Line 0: the three bisectors draw from A, B, C to I; the two halves at each corner get equal arcs. Line 1: I pulses ON the circle; tag "on the circle, not its center".
   The small inscribed circle may flash faintly (center I, radius 3.196) and must fade again. Line 2: checklist "1. angle at I  2. the real center".
4. **try1**. Pause card, hold 5, `<Countdown seconds={5}>`; figure with 60°, 12 and the choices stay visible.
5. **sol1-angle** ("Solution 1: chase the angles"). Dim the circle. Line 0: angle BIC "?". Line 1: `180^\circ - 60^\circ`. Line 2: `B + C = 120^\circ`; whole angles B and C glow.
   Line 3: half at B green, half at C purple; `\dfrac{B}{2} + \dfrac{C}{2} = \dfrac{120^\circ}{2} = 60^\circ`. Line 4: shade triangle BIC;
   `180^\circ - 60^\circ = 120^\circ`; label 120° at I. (The two 60°s differ: tag the first row "at A", this one "the two halves".)
6. **sol1-center**. Zoom; circle back at full strength; A's part fades. Line 0: P appears, then PB, PI, PC on their words. Line 1: equal ticks on all three;
   shade PBI, then PIC. Line 2: teal arcs at I and B together, then pink arcs at I and C. Line 3: at I "together 120°"; copies of the teal and pink arcs travel into a panel sum
   "at B + at C = 120°". Line 4: outline four-sided shape P-B-I-C; `360^\circ`. Line 5: `360^\circ - 120^\circ - 120^\circ = 120^\circ`; label 120° at P.
7. **sol1-radius**. Hide I and its segments; keep B, C, P, the circle, 120° at P. Line 0: PM draws, letter M. Line 1: right-angle mark at M; 120° splits into 60° + 60°; BM = 6 and MC = 6.
   Line 2: triangle PMB folds up over BC; 60° at P and at the flipped tip, 30° + 30° = 60° at B. Line 3: three equal ticks on the big triangle; `PM = h`, vertical side `h + h = 2h`,
   so `PB = 2h`; tag PB "radius". Line 4: shade triangle PMB; rows `h^2 + 6^2 = (2h)^2`, `h^2 + 36 = 4h^2`. Line 5: `3h^2 = 36`, `h^2 = 12 = 4 \cdot 3`, `h = 2\sqrt3`.
   Line 6: `r = 2h = 4\sqrt3`; Answer badge, choice C green. Chime at the END of line 6.
8. **sol2-friendly** ("Solution 2: pick a friendly triangle"). Line 0: main figure, "?" at B and C. Line 1: A slides (angle A fixed at 60°, BC fixed) through a few lopsided shapes
   while I slides along the unchanged circle; every frame must be a valid triangle: angle B from 76° to 60°, ending equilateral. Formula: AB = 12 sin(120° − B)/sin 60°. Line 2: 12 on all three sides, 60° at the corners.
   Line 3: height from A (dashed), halves 6 and 6; `12^2 - 6^2 = 144 - 36 = 108`. Line 4: `108 = 36 \cdot 3`, height `= 6\sqrt3`.
   Line 5: IA, IB, IC cut three equal pieces in three light fills. Line 6: piece BIC glows; `\dfrac13 \cdot 6\sqrt3 = 2\sqrt3` on the short height from I to BC.
9. **sol2-mirror**. Line 0: triangle BIC folds down over BC; new corner Q. Line 1: IQ thick, two halves 2√3 + 2√3, then `IQ = 4\sqrt3`. Line 2: 30° above and 30° below BC at B;
   `30^\circ + 30^\circ = 60^\circ`. Line 3: ticks on BI and BQ, then shade triangle BIQ, three equal ticks, 4√3 on each side. Line 4: same on the C side (triangle CIQ);
   QB, QI, QC each labelled 4√3. Line 5: the circle draws round Q through B, I, C; tag "center"; Answer badge 4√3 (chime at the end). Line 6: side note "Shape left open? Pick a friendly one."
10. **traps** ("Common traps"). Left: triangle PMB of the main figure, with 6 on MB, short leg PM, longest side PB, and its rule beside it: short leg `h`, long leg `h\sqrt3`, longest `2h`.
    One card per choice. Line 0: D red `6 \times \sqrt3 = 6\sqrt3`; arrow short leg → long leg. Line 1: 6 glows as the long leg; green row
    `6 \div \sqrt3 = \dfrac{6\sqrt3}{3} = 2\sqrt3`, then `2 \times 2\sqrt3 = 4\sqrt3`. Line 2: A red, PM glows and stops at BC. Line 3: B red, a small 30-60-90 triangle with
    longest side 6: short leg 3, long leg `3\sqrt3`; then in the real triangle PB glows as the longest side. Line 4: E red, a diameter through P, `2 \times 4\sqrt3 = 8\sqrt3`.
11. **variant-q** ("Your turn: a variant"). Variant figure, circle and letters, no center. Line 0: right-angle mark and 90° at A, 10 on BC. Line 1: I pulses, circle glows, "radius = ?".
12. **try2**. Pause card, hold 5, `<Countdown seconds={5}>`, variant figure still visible.
13. **variant-a**. Line 0: `B + C = 90^\circ`, halves `45^\circ`. Line 1: `180^\circ - 45^\circ = 135^\circ` at I. Line 2: P and its three radii draw; `360^\circ - 135^\circ - 135^\circ = 90^\circ` at P
    (reminder: "the angles at B and C copy the 135°"). Line 3: hide I; triangle PBC, right-angle mark at P, `r`, `r`, 10. Line 4: `r^2 + r^2 = 10^2 = 100`, `r^2 = 50`.
    Line 5: `50 = 25 \cdot 2`, `r = 5\sqrt2`; Answer badge (chime at the end).
14. **recap** ("Recap"). Main figure with all marks. Line 0: 60° at A → 120° at I → 120° at P light up in turn. Line 1: BC and the angle at P glow, then PB with 4√3.
    Line 2: `<SignOff start={at(scene, 2, 0.1)} … />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"Don't Multiply!"** at 96 px on two lines ("Multiply!" in red). Figure, big: the main triangle with 60° at A and 12 on BC, the orange
circle through B, I, C, dot I with its letter, and one large "r = ?" inside the lower part of the circle. No center P, no 4√3, no choices, no captions.

## Description
Replace the line "CHAPTERS" in `videos/2026-12-25-circle-through-incenter/meta.json` with the chapter lines from tts.py.
