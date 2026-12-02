# Builder brief: 2026-12-01-equal-from-three

Question `amc_practice_amc10_geometry_template:c2-066`. Answer **40 (choice C)**. Variant answer **72**.
`narration.json` + `verify.py` are the contract (60 lines). Hook pattern: trap-first (the 45 trap).
Title: "Equidistant From 2 Lines and a Point | AMC 10 Geometry". Thumb hook: **"Think It's 45?"** (45 in red).

## Global figure rules (do not mislead)
- Maths plane, y up, **equal scale on both axes** (angles and the rhombus must be true; never stretch an axis).
- Colours: x-axis dark grey `#333`; slanted line 4x − 3y = 0 (slope 4/3) secondary `#7b61ff`; dot (0, 5) primary `#0cc281`;
  parabola x² = 10y − 25 (vertex (0, 2.5)) orange/amber; half-angle line y = x/2 dashed teal; y = −2x solid success `#21c45d` once it wins.
- Two views of the same plane (animate a smooth camera zoom between them, no shape changes):
  - **Zoom view** (question, asked, sol1-lines, sol1-parabola): x ∈ [−3, 10], y ∈ [−2, 7], 70 px/unit, origin at px (290, 780). Left ~1000 px of the stage; right panel for equation rows.
  - **Wide view** (sol1-meet onward): x ∈ [−21, 9], y ∈ [−2, 40], 18 px/unit, origin at px (458, 804). Both real points fit: P1 = (−10 + 5√3, 20 − 10√3) ≈ (−1.34, 2.68), P2 = (−10 − 5√3, 20 + 10√3) ≈ (−18.66, 37.32).
- Stage stays above y ≈ 860 (captions). Equation rows at ≥ 48 px, `\dfrac`, one idea per row, end before x ≈ 1880.
- Never show 40 (or any choice value as a readout) before sol1-meet line 6.

## Scenes
**intro** (≤ 8 s): zoom-view figure from frame 0: axes, purple slanted line, green dot (0, 5). Big red trap card "45?" with a red strike-through on "It's wrong".

**question**: full question card (prompt in KaTeX: x-axis, `4x-3y=0`, `(0,5)`) beside the figure; choices row A 20 · B 30 · C 40 · D 45 · E 80 (`<Choices>` with Tex). Highlight each object on the figure as line 2–3 names it (axis pulse, line pulse, dot pulse). Full question up by ~8 s.

**asked**: line 0 — three "equal" marks: one sample point with three dashed distance segments (to axis, perpendicular foot on the slanted line, to the dot), labelled with the same tick mark. Use a non-solution sample point like (2, 4) and grey it so it is clearly "just a picture" (its distances differ). Line 1 — "Goal: y₁ + y₂ + … = ?" chip.

**try1**: pause card, `hold: 5`, `<Countdown seconds={5}>`, question still visible.

**sol1-lines** (chapter "Solution 1: Draw the shapes"):
- L1: dot B = (3, 4) on the slanted line, segment O→B labelled 5 (show 3 across, 4 up, 5 = Pythagoras small note "3-4-5").
- L2: A = (5, 0) on the axis, O→A labelled 5. Then the fourth corner C = (8, 4); draw A→C and B→C. Draw the rhombus O A C B self-drawing.
- L3: tick marks on all four sides (all 5). Draw diagonal O→C and two equal angle arcs at O (between axis and diagonal, between diagonal and slanted line), same colour.
- L4: row "slope = 4/8 = 1/2 ⟹ y = x/2"; extend the diagonal into the full dashed teal line y = x/2 across the view.
- L5: fold animation: reflect the x-axis across y = x/2 so it lands on the slanted line (ghost copy sweeps over; it must land exactly on slope 4/3). Then a sample point on y = x/2, e.g. (4, 2), with two equal perpendicular distances (to axis: 2; to the slanted line: |16−6|/5 = 2). Both labelled 2.
- L6: show the other angle pair (arc between slanted line and negative x-axis), its half-angle line.
- L7: row "1/2 × (−2) = −1 ⟹ y = −2x"; draw y = −2x (through (−1, 2), (−3, 6)) with a right-angle mark at O between the two half-angle lines. (Note: the rhombus diagonal A→B also has slope −2, parallel to it; fine, but don't claim anything about it.)

**sol1-parabola**:
- L0: sample point Q on the parabola, e.g. Q = (5, 5): vertical drop to the axis labelled y, segment to the dot (0, 5).
  NOTE: (5, 5) is used again in the traps; here it's just a parabola point. If you'd rather avoid reuse, use Q = (−5, 5) (same distances, 5 and 5).
- L1: right triangle from dot to Q: legs x and y − 5, hypotenuse = distance; row `\text{dist} = \sqrt{x^2+(y-5)^2}`.
- L2: row `y^2 = x^2 + (y-5)^2`.
- L3: expand row `y^2 = x^2 + y^2 - 10y + 25` with both y² struck by a `\cancel` (each one), then `x^2 = 10y - 25`.
- L4: draw the U (orange), vertex (0, 2.5), dot inside it. Label "parabola".

**sol1-meet** (camera zooms to the wide view at L0; the U, both half-angle lines, axis, slanted line, dot all visible):
- L1: row `x^2 = 10\cdot\dfrac{x}{2} - 25 \;\Rightarrow\; x^2 - 5x + 25 = 0`; flash the teal line y = x/2, which stays under the U.
- L2: row `\Delta = 25 - 100 = -75 < 0`; red ✗ on y = x/2 "misses".
- L3: row `x^2 + 20x + 25 = 0` (show the substitution x² = 10(−2x) − 25 first, in-between row).
- L4: row `x = \dfrac{-20 \pm \sqrt{300}}{2} = -10 \pm 5\sqrt3` (in-between step on screen).
- L5: two points P1, P2 pop on y = −2x where it crosses the U, labelled `y = 20 - 10\sqrt3`, `y = 20 + 10\sqrt3`; height bars drop to the axis.
- L6: sum row `(20 - 10\sqrt3) + (20 + 10\sqrt3)` with both ±10√3 struck; then `= 40` — answer reveal with `<Answer chime>` at the END of the line, choice C chip highlighted. The one strong motion beat.

**sol2** (chapter "Solution 2: Add without solving"): right-panel algebra, small figure thumbnail on the left (wide view).
- L1: `\dfrac{|4x-3y|}{5}`. L2: `|y| = \dfrac{|4x-3y|}{5} \Rightarrow y=\dfrac{x}{2}\ \text{or}\ y=-2x`.
- L3: `x = -\dfrac{y}{2}`. L4: `\dfrac{y^2}{4} = 10y - 25` then `\times 4:\; y^2 - 40y + 100 = 0`.
- L5: `\Delta = 1600 - 400 = 1200 > 0` ✓.
- L6: `y^2 - 40y + 100 = (y-r)(y-s)`. L7: `(y-r)(y-s) = y^2 - (r+s)y + rs`; colour-match −40 with −(r+s) and 100 with rs.
- L8: `r + s = 40` boxed (green). L9: "Asked for a sum? Add roots, don't find them." chip.

**traps** (chapter "Common traps"): one red card per wrong choice, with its maths:
- D 45 (L0–L3): card "forgot ÷5": `|y| = |4x-3y|` → `y = x`, `y = 2x` (L1). L2: `y = 2x`: y's add to 40 (x² − 20x + 25 = 0); `y = x`: x² − 10x + 25 = 0 touches at (5, 5) → +5; sum card **40 + 5 = 45**. L3: in the zoom view, point (5, 5) with its true distances: to axis 5, to dot 5, to slanted line **1** (|20 − 15|/5); red ✗.
- A 20 (L4): `x_1 + x_2 = -20` → drop the sign → 20 ✗.
- E 80 (L5): mirror line y = 2x drawn red-dashed beside y = −2x; card **40 + 40 = 80** ✗ (y = 2x is not a half-angle line: show it does not split any angle between the axis and the slanted line).
- B 30 (L6): card "30: no step gives it" ✗.

**variant** (chapter "Your turn: a variant"): new figure, zoom view style: axis, line 3x − 4y = 0 (slope 3/4) purple, dot (0, 4). Question card + "sum of y-coordinates = ?".
**try2**: pause card, `hold: 5`, `<Countdown seconds={5}>`.
**variant-answer**: L0 rhombus O(0,0), (5,0), (9,3), (4,3), diagonal to (9,3): y = x/3. L1 y = −3x with right-angle mark. L2 row `x^2 = 8y - 16`. L3 `9y^2 - 8y + 16 = 0`, `\Delta = 64 - 576 < 0` ✗. L4 row `y^2 - 72y + 144 = 0` (small tag "x = −y/3"). L5 `\Delta > 0`, sum **72** with chime at end of line.

**recap** (chapter "Recap"): three rule cards appearing one per line: "2 lines → half-angle line", "line + dot → parabola", "check Δ, then add the roots". Last line: `<SignOff start={at(scene, 3, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook **"Think It's 45?"** (96 px, "45" in red). Figure big on the right: x-axis, purple line 4x − 3y = 0, green dot (0, 5), faint orange U, and two "?" markers at P1, P2 (wide-view geometry). No 40, no half-angle line labels, no choice row.
