# Builder brief: 2026-12-25-widest-view-from-axis

Question `amc_practice_amc10_geometry_template:c5-115` (AMC 10-style, level 4):
Let \(A=(2,1)\) and \(B=(8,4)\). Point \(P\) is on the positive \(x\)-axis, placed so that \(\angle APB\) is as large as possible. What is the \(x\)-coordinate of \(P\)?
Choices A 2√5 | B 5 | C 5√5/2 | D 25/4 | E 4√5. Answer **A, 2√5**.
Core trick: the largest viewing angle of a segment from a line is where a circle through A and B touches the line; OP² = OA · OB = 20.
Variant: poster from 4 ft to 9 ft above eye level → stand **6 ft** away (4 · 9 = 36).
`verify.py` asserts every number below. L0 = first line of a scene. 57 lines.
Hook pattern: which is bigger / guess first (under the middle, left, or right; paid off in `traps` L1: a little to the left).
Title: "Slide P: Where Is the Angle Largest? | AMC 10 Geometry". **Thumb hook: "Best View?"** It beat the runner-up because the title states the puzzle while the thumb turns it into an eye looking at something.
Other pairs: "A, B and a Sliding Point P | AMC 10 Geometry" + "Widest Angle?" (runner-up: says less about the goal); "Can You Find the Widest Angle? | AMC 10 Geometry" + "Where's P?"; "Under the Middle, or Not? | AMC 10 Geometry" + "Widest Spot?" (hints at the trap); "It Looks Easy: Where Does P Go? | AMC 10 Geometry" + "Stand Where?".
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- Never mark the point (4.47, 0), or draw the touching circle, before `sol1-circle` L4. Never write 20, √20 or 2√5 as P's value, or highlight A, before `sol1-answer` L4–L5. The plain choices row on the question card is fine.
- No live angle readout and no "best so far" marker while the eye slides (intro, asked). No x-value under P until `sol1-answer` L5.
- No tick NUMBERS on the axis (a tick at 4 and 5 would let viewers read P off); plain ticks at 1…9 are fine. Coordinates only as labels: A (2, 1), B (8, 4).
- "Eye" = a small eye icon or dot sitting on the x-axis with two sight lines and a filled wedge between them.
- Colours: segment AB = ink, thick; sight lines and angle at the eye = purple `#7b61ff`; the circle = green `#0cc281`; other spots Q and traps = red `#ef4343`; diameter PD = grey-blue dashed.
- On screen angle names keep the vertex in the middle: ∠APB, ∠OPA, ∠PAD. Maths ≥ 48 px. Stage above y = 860.
- Variant: no 36 and no 6 before `variant-answer`; no eye standing at a to-scale distance on the variant card.

## The figure (reused everywhere, true to scale)
X = 110 + 85x, Y = 760 − 85y. Right panel for rows: x from 980 to 1860.
O (110, 760); A (280, 675); B (790, 420); x-axis from X = 80 to 900 with an arrow; y-axis from Y = 800 up to 130.
P = (2√5, 0) → (490.1, 760). Touching circle: centre C = (2√5, 3.5557) → (490.1, 457.8), radius 3.5557 → 302.2 px (r = (25 − 8√5)/2; compute it, don't type it). Top end of the diameter D = (2√5, 7.1115) → (490.1, 155.5), label above it.
Any circle through A and B: centre (5 − t, 2.5 + 2t), radius √(11.25 + 5t²). Draw the arc BELOW line AB solid and the rest faint, clipped to the stage. t = 1.5 is shallow (lowest point y ≈ 0.76, misses the axis); t = 5 − 2√5 ≈ 0.528 touches; t = 0 is deep (dips below the axis).
Q = (8.5, 0) → (832.5, 760); sight line QA meets the lower arc again at R (6.062, 0.375) → (625.3, 728.1). R is only 32 px above the axis: put its label above and to the right, Q's label below the axis.
Left example Q' = (1.5, 0) → (237.5, 760): Q'B meets the lower arc at R' (2.486, 0.607) → (321.3, 708.4).
A, C, D: C is NOT on line AB (line AB passes below it at y = 2.236); don't let them look collinear. B is almost, not exactly, the rightmost point of the circle: don't draw a radius to B that suggests a right angle.

## Scenes
**intro**: axes, A, B and segment AB from frame 0, eye on the axis. L0 the eye glides, wedge open, pausing under the middle (x = 5), then left (x = 3), then right (x = 7) on the words; three "?" tags "under the middle", "left", "right" as zones (brackets), not points. L1 "Guess now!" pill.
**question**: full question card with the choices row up by ~8 s, figure beside it. L0 pulse A then B with coordinates. L1 the eye on the axis, wedge labelled ∠APB, Mark "as large as possible". L2 Mark "x-coordinate of P". L3 name line, no wordmark.
**asked**: L0 wedge at x = 7 highlighted, "how wide AB looks". L1 the whole figure zooms out about O (to about 0.2×) while the eye slides far right to x = 40, where the wedge is only about 6° (at x = 9 it is still about 68°, so don't stop there and call it tiny); then zoom back in and slide to x = 0.2, where the wedge almost closes (about 2°); tags "tiny". L2 a bracket "somewhere in between" over the whole stretch, and a dashed "OP = ?" bar whose right end has no fixed position.
**try1**: pause card, question and figure visible, `<Countdown seconds={5}>`.

**sol1-circle** (chapter "Solution 1: The touching circle"): touch point appears only at L4.
 L0 circle at t = 1.5 draws itself, then the lower arc thickens. L1 a dot slides along the lower arc with its wedge, "same angle" tag, three ghost wedges with equal marks. L2 two arcs in turn: t = 1.5 "shallow: wide angle", t = 0 "deep: narrower angle", with the wedge at each arc's lowest-from-AB point (centre + r(1, −2)/√5). L3 back to t = 1.5, a gap marker between the arc and the axis, "misses the axis". L4 t slides from 1.5 to 0.528 and stops the moment it touches; ripple, P label appears. This is the "aha": the strong motion beat.
**sol1-why**: touching circle fixed. L0 red Q at (8.5, 0). L1 line QA, R pops, equal angle marks on ∠ARB and ∠APB. L2 triangle QRB shaded, row `∠ARB = ∠RQB + ∠RBQ`. L3 `∠AQB < ∠ARB = ∠APB`; then the mirror case with Q', Q'B and R'; end on a check by P.
**sol1-similar**: circle, P and line OAB. L0 the line extends through O, A, B; tag `(8, 4) = 4 · (2, 1)`. L1 triangle OPA fills purple, OBP outlined green, the shared angle at O marked; show them also as two separate copies in the right panel (OPA scaled up, matching corners turned the same way). L2 dashed vertical diameter P→D. L3 right-angle mark at A in triangle PAD; row `∠ADP + ∠APD = 90°`. L4 right-angle mark between PO and PD (circle touches the axis, so the diameter is square to it); row `∠OPA + ∠APD = 90°`, then `∠OPA = ∠ADP`. L5 chord PA glows, sight lines from D and from B to P and A; `∠ADP = ∠PBA`, so `∠OPA = ∠PBA`; the matching arcs also land on the two copies.
**sol1-answer**: rows in the right panel, one per line.
 L0 `\dfrac{OP}{OA} = \dfrac{OB}{OP}`. L1 `OP^2 = OA · OB`. L2 `OA = \sqrt{2^2 + 1^2} = \sqrt5`, with the 2-by-1 legs drawn under A. L3 `OB = 4\sqrt5`, four copies of OA stepping along the line. L4 `\sqrt5 · 4\sqrt5 = 4 · 5 = 20`. L5 `OP = \sqrt{20} = 2\sqrt5`, OP bar turns green, badge "A  2√5", chime at the END of the line.

**sol2-setup** (chapter "Solution 2: Circle equations"): touching circle, no diameter, no D.
 L0 circle and title. L1 `P = (t, 0)`, centre `C = (t, r)`, vertical radius labelled r. L2 radius CA labelled r; row `(t-2)^2 + (r-1)^2 = r^2`. L3 in-between row `(t-2)^2 + \cancel{r^2} - 2r + 1 = \cancel{r^2}`, then `(t-2)^2 + 1 = 2r`. L4 radius CB; rows `(t-8)^2 + (r-4)^2 = r^2`, then `(t-8)^2 + 16 = 8r`.
**sol2-finish**: L0 `8r = 4 · 2r`, then `4[(t-2)^2 + 1] = (t-8)^2 + 16`. L1 `4t^2 - 16t + 20 = t^2 - 16t + 80`. L2 strike −16t on both sides, `3t^2 = 60`. L3 `t^2 = 20`, `t = 2\sqrt5`, tag "t > 0", soft chime at line end. L4 card "AB misses a handy point on the axis → use equations".
**traps** (chapter "Common traps"): the figure stays, P green, the wrong spot red, one trap card per choice.
 L0 B: spot x = 5, dashed vertical up to the midpoint (5, 2.5); small inset of a LEVEL segment, where the middle works (never write "only when level": some tilted segments also have their best spot under the middle). L1 back to the tilted AB, a short arrow from 5 left to P. L2 two chips: "at 5: ≈ 108°", "at P: ≈ 109°" (108.43 and 109.39). L3 (choice C) `\dfrac{\sqrt5 + 4\sqrt5}{2} = \dfrac{5\sqrt5}{2}` struck, beside `\sqrt{\sqrt5 · 4\sqrt5} = 2\sqrt5`. L4 (choice D) spot x = 6.25 with equal tick marks on its two sight lines; `\left(\tfrac{25}{4}, 0\right)`, "same distance ≠ widest angle". L5 (choice E) `OB = 4\sqrt5`, with OB swung down onto the axis (lands at x ≈ 8.94, X ≈ 870); beside it `\sqrt{OA · OB}`.
**variant** (chapter "Your turn"): side view, a wall on the left, poster from 4 ft to 9 ft above a dashed eye-level line; labels "4 ft" and "9 ft" both measured FROM the eye-level line (9 is the top edge, not the poster's height). L1 a person with a "? ft" floor bar with a broken (zigzag) end, "largest angle". No choices.
**try2**: pause card with that figure visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 the wall becomes a vertical line: O at eye level, A at 4, B at 9. L1 `OA = 4`, `OB = 9`. L2 `OP^2 = 4 · 9 = 36`. L3 `OP = 6` ft, chime at line end; the circle with centre (6, 6.5) and radius 6.5 through A and B touches the eye-level line at the person's eye.
**recap** (chapter "Recap"): L0 the touching circle with P and its wedge. L1 `OP = \sqrt{OA · OB}` with OA, OB, OP coloured on the figure. L2 `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />` (check that it fits on the card).

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "Best" / "View?" at 96 px ("View?" in red `#ef4343`). Figure on the right: axes, thick segment AB with big dots A and B, and one eye with a "?" on the x-axis at x = 7 with its open purple wedge (deliberately not the best spot). No circle, no coordinates, no answer, no choices.
