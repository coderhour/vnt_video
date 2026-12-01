# Build brief: 2026-11-30-pivot-line-three-hits

AMC 10-style explainer, question `amc_practice_amc10_algebra_template:c2-016` (difficulty 5). Answer **7/4** (choice B,
index 1). S = {−1/4, 2}. Variant |x² − 6x| = mx + 1: S = {−1/6, 4}, sum **23/6** (not a main choice).
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS and list
every reworded line). `caption_digits` is on, plus `captions` overrides for every line with an expression.
Line numbers are 1-based within each scene (`at()` is 0-indexed). Pixel coords are on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Let \(S\) be the set of all real numbers \(m\) for which the equation
\(|x^2-4x|=mx+1\) has exactly three different real solutions. What is the sum of the numbers in \(S\)?"
Choices A–E: −1/4, 7/4, 2, 31/4, 8 (use `\dfrac`).

Hook pattern: **real-world setup** ("A straight rod spins on a pin above a W-shaped ramp. / When does it hit the ramp
exactly three times?"). Full question card + choices on screen by ~8 s (by question L1 "Hi, I'm Vantee." at the latest).

## Global rules
- Never show 7/4 or a ✓ on B before sol1-sum L2 (the slopes −1/4 and 2 appear only on the lines that say them:
  sol1-sweep L4, sol1-touch L4). sol1-sum L1 shows `−1/4 + 2 =` with an empty box. **No live slope number during the sweep** (a tween would pass through 7/4 and other choices); show only a live
  hit counter "hits: N" computed from the same piecewise formula as verify.py.
- Pre-pause scenes: no tangent, no corner line, no discriminant.
- Never show the variant's −1/6, 4 or 23/6 before variant-answer (L1, L3, L5 respectively).
- Ramp curve |x² − 4x|: primary `#0cc281`, 6 px. Rod (the line y = mx + 1): secondary `#7b61ff`, 5 px, drawn long enough
  to cross the whole plot (clip to plot box). Pin (0, 1): dark filled dot r=10 with a white ring. Meeting spots: yellow-
  orange dots `#f5a524` r=12 with a pop. Ghost curve (the flipped parabola continued outside 0..4, i.e. −x² + 4x for x<0 or
  x>4): dashed grey `#9aa0a6`, 3 px, labelled "ghost". Trap cards red `#ef4343`, correct green `#21c45d`.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880.
- Answer reveals (sol1-sum L2, variant-answer L5): chime at the END of the line.

## Plot A (main plot, scenes intro → sol2 except where Plot B is named)
Math plane, y up. 90 px per unit both axes, origin at px (380, 640). Visible window x ∈ [−1.5, 5.5] (px 245..875),
y ∈ [−1, 6] (px 730..100). Axes light grey with ticks at integers, tick labels 40 px only at x = 2, 4 and y = 4 (avoid clutter).
Clip the walls at y = 6 (left wall ends near x = −1.16, right wall near x = 5.16).
Key points (px): pin (0,1)=(380,550); origin corner (0,0)=(380,640); corner (4,0)=(740,640); arch top (2,4)=(560,280);
tangent point (1,3)=(470,370). Right half of the frame (x ≥ 1000) holds question card / equation rows.
These coordinates do not mislead: the tangent at (1,3) genuinely has slope 2 (90 px up per 45 px across shows as 2:1).

## Plot B (zoomed out, for the ghost: sol1-touch L5–L6, traps L3–L7)
60 px per unit, origin at px (420, 520). x ∈ [−2, 5.5] (px 300..750), y ∈ [−6, 6] (px 880..160 → clip at 850, so put the
plot box y ∈ [−5.5, 6]). Ghost point (−1, −5) = (360, 820); real wall point (−1, 5) = (360, 220). Line y = 6x + 1 from
x = −1.08 to x = 0.83 inside the box. Animate Plot A → Plot B as a smooth zoom (scale only; no curve changes).

## Scenes
**intro** (L1–L2): Plot A already drawn from frame 0 (ramp, pin). L1: the rod spins slowly ±30° about the pin, no counter.
L2: rod freezes at a generic slope (m = 1, 4 hits shown as 4 dots pulsing) and a "3 hits?" bubble. Small label "ramp"
on the arch and "rod" on the line.

**question** L1: card slides in on the right (prompt + choice row A–E). L2: highlight `|x² − 4x| = mx + 1`. L3: highlight
"exactly three different real solutions" and "sum". L4–L5: choices pulse one by one as read.

**asked** L1: under the card, label `|x² − 4x|` → green underline linked to the ramp; `mx + 1` → purple underline linked to
the rod. L2: show `x = 0 → m·0 + 1 = 1`, pin dot pulses at (0, 1). L3: rod spins once; text "want: exactly 3 meeting spots,
then add those m".

**try1**: pause card, `<Countdown seconds={5}>`, question + Plot A visible.

**sol1-ramp** (chapter): rebuild the ramp step by step on Plot A.
This scene uses a taller window so the dip fits: 70 px/unit, origin (380, 560), y ∈ [−4.5, 6] ((2, −4) = (520, 840)).
L1: draw the parabola y = x² − 4x (dashed green), dots at its zeros (0,0) and (4,0), labels "0" and "4". L2: dip highlighted, vertex label `(2, −4)`. L3: the dip
mirrors up across the x-axis (animate flip) into the arch, vertex label `(2, 4)`. L4: walls highlighted (outside 0..4),
arrows pointing up; then ease back to the Plot A window.

**sol1-sweep**: live counter top-right of the plot ("hits: N", 64 px). Meeting dots appear/disappear live.
- L1: rod at m = −2 (steep downhill). L2: dots at left wall x = 1−√2 ≈ −0.41 and arch x = 3−2√2 ≈ 0.17; counter 2.
- L3: rod tweens from m = −2 to m = −1/4 (counter shows 2 until it lands, then 3; the third dot at corner (4,0) pops
  with a ring). L4: slope triangle with corners (0,1), (0,0), (4,0): "down 1" on the vertical side, "across 4" on the
  bottom side; then show `slope = −\dfrac14` beside it. Keep this line
  ghosted (faint purple) for the rest of the scene and tag it "corner line".
- L5: tween to m = 0 (y = 1), counter 4, 4 dots (x = 2−√5, 2−√3, 2+√3, 2+√5 ≈ −0.24, 0.27, 3.73, 4.24).
- L6: tween to m = 1; the two arch dots (x ≈ 0.38, 2.62) glide toward each other.
- L7: tween to m = 2: arch dots merge into one at (1, 3) with a "touch" ring; counter 3. Ghost this line too, tag
  "touching line". (No slope label yet.)
- L8: tween to m = 4: counter 2, dots only on the walls.
- L9: show both ghosted special lines highlighted; text "count jumps only at: a corner • a touch".
- L10: circle the origin corner (0,0) with the pin right above it; small note "pin is above it → never reached".

**sol1-touch**: equation rows on the right (x ≥ 1000), one idea per row:
- L1: `\text{arch: } y = -x^2 + 4x` (arch glows). L2: `-x^2 + 4x = mx + 1` then row `x^2 + (m-4)x + 1 = 0` (moved terms
  travel). L3: `(m-4)^2 - 4 = 0`. L4: `m - 4 = \pm 2` → `m = 6` or `m = 2` (two chips).
- L5: zoom to Plot B; draw the dashed ghost curve (the upside-down parabola continued outside 0..4) and the line y = 6x + 1
  touching it at (−1, −5) (dot hollow, grey). L6: highlight that the real ramp at x = −1 is the wall at (−1, 5); stamp
  "ghost" on m = 6 chip (cross it out in red), keep m = 2 chip green. Zoom back to Plot A.

**sol1-sum**: L1: chips `−\dfrac14` (corner line) and `2` (touching line), row `-\dfrac14 + 2 =` with empty box.
L2: box fills `\dfrac74`, choice B gets ✓, chime at end of line.

**sol2** (chapter): right-hand rows; Plot A on the left with the arch.
- L1: title "product shortcut". L2: `x^2 + (m-4)x + 1 = 0`, constant term 1 highlighted → `r_1 \cdot r_2 = 1`.
- L3: `r \cdot r = 1 \Rightarrow r = 1 \text{ or } r = -1`. L4: −1 crossed (outside 0..4); `|1 - 4| = 3`, point (1, 3)
  marked on the arch. L5: slope triangle from (0,1) to (1,3): "across 1", "up 2" → `m = 2`.
- L6: `0 = 4m + 1 \Rightarrow m = -\dfrac14` with the corner (4,0) flashing.
- L7: walls row `x^2 - (m+4)x - 1 = 0`, `r_1 \cdot r_2 = -1` → "one negative, one positive: never merge".
- L8: summary chips "corner: plug in the point", "touch: product trick".

**traps** (chapter): one red card per choice, each card shows the sum it computes:
- L1: card C "2" = touching line only (corner line drawn faint red, crossed "forgot").
- L2: card A "−1/4" = corner line only.
- L3: card E "2 + 6 = 8". L4–L5: Plot B, ghost curve dashed, line y = 6x + 1; labels `(-1, 5)` on the real wall and
  `(-1, -5)` on the ghost; vertical gap arrow between them "no meeting".
- L6: card D `2 + 6 + (-\dfrac14) = \dfrac{31}{4}`. L7: "check the touching point is on its piece" banner.

**variant** (chapter): new Plot V: ramp |x² − 6x|, 55 px/unit, origin (330, 640), x ∈ [−1.5, 7.5], y ∈ [−1, 10]:
arch top (3, 9) = (495, 145), corner (6, 0) = (660, 640), pin (0, 1) = (330, 585), touch point (1, 5) = (385, 365). L1: show `|x^2 - 6x| = mx + 1`. L2: "exactly 3 → sum of m?".
**try2**: pause card, `<Countdown seconds={5}>`.
**variant-answer**: L1: corner (6,0) flashes, `0 = 6m + 1 \Rightarrow m = -\dfrac16`. L2: `x^2 + (m-6)x + 1 = 0`, product
1 → touch at x = 1. L3: `|1 - 6| = 5`, point (1, 5), triangle up 4 across 1 → `m = 4`. L4: `4 + (-\dfrac16) =` empty box.
L5: `\dfrac{23}{6}`, chime.

**recap**: L1: "split into pieces, note where each lives" with ramp pieces colored (wall / arch / wall). L2: "corners +
touches, toss the ghosts" with the corner line and touching line on Plot A and the ghost faded/crossed. L3: `<SignOff
start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb` export, `ThumbFrame`, chip "AMC 10 Practice")
Hook **"Spin the Line"** (96 px; "Line" in purple). Figure: big Plot A ramp (green, thick) with the pin and 3 faint
purple rod positions fanning around it (m = −1, 0.6, 3 — none is a special line, so no answer hint) plus a curved spin
arrow around the pin, and a "3 hits?" tag. No equation, no answer, no choices.
Title (meta.json): "Exactly 3 Solutions: Sum of All m? | AMC 10 Absolute Value" — shares no key word with the hook.
Pairs considered: (1) chosen; (2) "Spin a Line Through (0,1): When 3 Hits? | AMC 10 Algebra" / "Touch or Corner?";
(3) "Three Solutions, Not Eight! | AMC 10 Absolute Value" / "Spot the Ghost"; (4) "The Ghost Tangent Trap | AMC 10
Absolute Value" / "3 Hits Only?"; (5) "|x²−4x| = mx+1: Three Solutions? | AMC 10 Algebra" / "Spin the Line".
(1) beat (2): "exactly 3 solutions" + "absolute value" are the words people search; (5) put pipes inside the title.
