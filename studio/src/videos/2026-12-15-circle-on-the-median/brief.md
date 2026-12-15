# Builder brief: 2026-12-15-circle-on-the-median

Question `amc_practice_amc10_geometry_template:c4-001` (AMC 10, level 5). Answer **96** (choice B, index 1).
Variant (AB = 5, AC = 13, same conditions) answer **30**. `verify.py` asserts every number below (incl. a brute-force angle
sweep that never uses the circle facts). `narration.json` (59 lines) is the contract: no maths or meaning changes (reword only
for TTS, list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: "Do not create mp4 yet and only for vnt repo").

Related video: `2026-11-15-sat-median-doubling` (SAT, the same median-doubling move with the median given). Here the median is
unknown and the right angle comes from the circle, so it is not a duplicate; its parallelogram helpers may be reusable.

Bank prompt (verbatim on the question card): "In triangle \(ABC\), \(AB=12\) and \(AC=20\). Let \(D\) be the foot of the altitude
from \(A\) to line \(BC\), and let \(M\) be the midpoint of side \(BC\). Point \(D\) lies between \(B\) and \(M\), and the circle
through \(A\), \(D\), and \(M\) is tangent to line \(AB\). What is the area of triangle \(ABC\)?"
Choices A-E: 48, 96, 120, 160, 192.

Hook pattern: **surprise** (as assigned; fits): "Two sides, twelve and twenty, plus one small circle." / "That alone pins down the
exact area of this triangle." Sign-off: "See you at the next one!" -> `<SignOff start={at(recap, 2, 0.1)} text="See you at the next one!" />`.
Title: "One Circle Fixes This Triangle's Area | AMC 10 Geometry". **Thumb hook: "Think It's 120?"** (120 in red).

## Global rules
- Never show 96, "Area = 96", or a check on choice B before sol1-area L5 (the choice row itself is fine). sol1-area L5 reveals
  `2\times 48 = 96` (strong motion beat, chime at END of L5, choice B checked, the "Area = ?" tag becomes a green 96).
- Never show AA' = 16 before sol1-double L8, AM = 8 before L9, "256" before L7. Never draw A' (or the dashed extension) before sol1-double L2.
- Pre-pause scenes (intro, question, asked, try1): no right-angle mark at A (angle BAM), no diameter label, no centre O, no A',
  no parallelogram, no 3-4-5. The right-angle mark at D (altitude) IS allowed from the question scene on (it's given).
- The right-angle mark at A between AB and AM appears on sol1-diameter L6 and stays for the rest of Solution 1 and the traps.
- Angle BAC is truly obtuse (126.9 deg). Never draw a right-angle mark between AB and AC.
- Labels (A, B, C, D, M, A') and lengths >= 48 px; every fraction uses `\dfrac`. Write "A'" as `A'` in KaTeX (`A^{\prime}`).
- Colours: triangle ABC text colour `#333333`; circle secondary `#7b61ff`; median AM / AA' primary `#0cc281`; the copied side
  BA' (= AC) orange `#f59e0b` with AC in the same orange while they are matched; traps `#ef4343`; correct `#21c45d`.
- Answer reveals (sol1-area L5, sol2 L8, variant-answer L4): chime at the END of the line.
- Variant: never show 12 (as AA'), 6, 15, 30 before variant-answer; the variant figure shows only AB = 5, AC = 13, "Area = ?".

## Main figure (BC horizontal, A above; maths units from verify.py, drawn to scale)
Screen mapping: x = 80 + 30*u, y = 470 - 30*v (30 px per unit). Figure lives in x 40-960; right panel x 1000-1880 for rows.
- B (80, 470), C (945.3, 470), M (512.7, 470), D (379.6, 470), A (379.6, 270.3). A is directly above D (AD vertical).
- Circle (through A, D, M): centre O (446.1, 370.2), r = 120 px. It spans x 326-566, y 250-490: it dips 20 px below BC between D
  and M (it passes through D and M). Draw O only in sol1-diameter (L4) and recap.
- Tangent: draw line AB extended past A by ~100 px to (462.8, 214.8) so the "touch at A" is visible (thin, same colour as AB).
- A' (reflection of A in M) = (645.8, 669.7), below BC. Dashed extension M -> A' in green; BA' orange; A'C light grey (A'C is
  parallel to AB, never mentioned, no parallel marks needed).
- Labels: A above-left (350, 235); B left (40, 480); C right (965, 480) (if it collides with the panel, below-right (945, 520));
  D below (365, 520); M below (512, 520); A' below (660, 715); O small, (465, 360).
- Length tags: AB "12" at about (205, 345) (above-left of the side); AC "20" at about (680, 345) (above the side).
  BC unlabelled (unknown). Later: AM "8" left of the median near (430, 390)? -> the circle is there: put AM's tag "8" on the
  right of the median at about (470, 395) only if it clears the circle stroke, else on the panel row only. AA' "16" right of
  the dashed line near (540, 560). BA' "20" (orange) below-left of BA' at about (330, 610).
- True angles (for marks): angle BAM = 90.0 (the key); angle ADM = 90 (given); angle BAC = 126.9; ABC = 33.7; ACB = 19.4;
  MAC = 36.9; DAM = 33.7. Checked: nothing else looks like a right angle; AD vs AC is 70.6 deg.

## Coordinate figure (sol2; AB along the x-axis, y up)
Screen mapping: x = 420 + 22*u, y = 700 - 22*v. A (420, 700) = origin, B (684, 700), M (420, 524), C (156, 348).
x-axis from (120, 700) to (760, 700); y-axis from (420, 720) up to (420, 320). Light grid optional (every 4 units = 88 px).
Height: dashed vertical from C (156, 348) down to (156, 700) on the extended x-axis (outside segment AB), tag "16".
Labels: A(0,0) below-left; B "(12, 0)" below; M "(0, k)" right of M, later "(0, 8)"; C "(-12, 2k)" left/up, later "(-12, 16)".
Transition into sol2: rotate/morph the main triangle so AB lies flat (AB is 33.7 deg off horizontal in the main figure, A at the
origin); a cross-fade is fine too. The circle is not needed in sol2 (fade it), keep the right-angle mark at A between AB and AM.

## Variant figure (scale 50 px/unit): x = 110 + 50*u, y = 470 - 50*v
B (110, 470), C (891, 470), M (500.5, 470), D (270.1, 470), A (270.1, 278.0); circle centre (385.3, 374.0), r = 150 px
(spans y 224-524). A' (731, 662) only in variant-answer. Tags: AB "5", AC "13", "Area = ?" inside the triangle.
True angles: BAC 112.6, BAM 90, ABC 50.2.

## Scenes
**intro** (chapter "The question"): main figure on frame 0 (triangle, circle, no D/M labels needed yet but fine). L1: "12" and
"20" pulse in turn, the circle strokes in. L2: the triangle's inside tints and a big "Area = ?" pill appears near (640, 420)
(inside the triangle, clear of the circle; or on the panel).

**question**: question card (prompt + choice row) on the right panel by L1 ("Hi, I'm Vantee.") so it is up by ~8 s.
L2 pulse AB "12" and AC "20". L3 draw AD (dashed) with the right-angle mark at D; dot + label M, small equal ticks on BM and MC.
L4 pulse D then M (D between them), then the circle and the tangent touch at A (small glow at A). L5 highlight the triangle
fill. L6 pulse the five choices as read.

**asked**: right-panel list: "AB = 12, AC = 20, BC = ?" (L1); "AD ⟂ BC, D between B and M" (L2); "circle ADM touches AB at A",
"Find: area" (L3). Figure pulses match each line.

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question + figure stay visible.

**sol1-diameter** (chapter "Solution 1: the hidden right angle"): L1 highlight triangle A-D-M (light purple) and the right-angle
mark at D glows. L2 small side sketch on the panel: a circle with an inscribed right angle and its two ends joined by a diameter
(label "right angle on a circle -> diameter"). L3 AM glows as a diameter (green), row `AM = \text{diameter}`.
L4 dot O at the midpoint of AM (446.1, 370.2), radius OA highlighted. L5 panel row "tangent ⟂ radius". L6 right-angle mark at A
between AB and AM (green, the aha), row `\angle BAM = 90^\circ`.

**sol1-double** (chapter "Solution 1: double the median"): fade the circle to faint. L1 AC pulses orange, far from the mark at A.
L2 extend AM past M with a dashed green segment of equal length to A' (draw it growing; equal tick marks on AM and MA').
L3 equal ticks on BM/MC and AM/MA' both glow at M. L4 shade parallelogram A-B-A'-C lightly (order A, B, A', C), row
"ABA'C is a parallelogram". L5 copy AC to BA' (orange, "20" travels/appears on BA'), row `BA' = AC = 20`.
L6 highlight triangle B-A-A' (right angle at A), tags 12 / ? / 20. L7 row `20^2 - 12^2 = 400 - 144 = 256`.
L8 row `AA' = 16`, tag "16" on AA'; small chip "3-4-5 × 4 (12, 16, 20)". L9 row `AM = \dfrac{16}{2} = 8`, tag "8".

**sol1-area**: parallelogram fades; L1 shade triangle A-B-M (green), legs 12 and 8 marked. L2 row
`\dfrac12 \cdot 12 \cdot 8 = 48`, "48" inside ABM. L3 shade triangle A-M-C (another tint), "= 48 too?" L4 dashed height from A
to D (shared), BM and MC equal ticks glow. L5 row `2 \times 48 = 96` -> reveal (see global rules).

**sol2** (chapter "Solution 2: coordinates"): coordinate figure. L1 axes appear, A at origin, B at (12, 0). L2 M on the y-axis,
label "(0, k)", right-angle mark at A. L3 arrow B -> M ("left 12, up k"), then the same arrow again M -> C. L4 C label "(-12, 2k)".
L5 row `12^2 + (2k)^2 = 20^2 = 400`, AC highlighted orange. L6 rows `(2k)^2 = 256`, `2k = 16`; C label becomes "(-12, 16)",
dashed height from C down to the x-axis, tag "16". L7 base AB "12" highlighted; note "height lands outside the base" with the
foot at (-12, 0). L8 row `\dfrac12 \cdot 12 \cdot 16 = 96` (green, chime at end). L9 small card: "Right angle at a corner? Try coordinates."

**traps** (chapter "Common traps"): main figure (with A', mark at A) on the left, one red card per choice on the right.
L1 card A: `\dfrac12\cdot 12\cdot 8 = 48` (ABM shaded) -> "only half". L2 `2\times 48`, the two halves shaded.
L3 card C: `\dfrac12\cdot 12\cdot 20 = 120` (red), a red crossed right-angle mark between AB and AC. L4 green mark between AB and
AM; arc at A for angle BAC labelled "> 90°" (do not write 126.9).
L5 card D: `\dfrac12\cdot 20\cdot 16 = 160` (red), AC drawn as if beside AA'. L6 triangle B-A-A' with "20" on the long side
BA' (orange) and "12" on AB (green).
L7 card E: `2\cdot\dfrac12\cdot 12\cdot 16 = 192` (red); AM "8" vs AA' "16" brackets.
Trap sums (all in verify.py): 1/2·12·8 = 48; 1/2·12·20 = 120; 1/2·20·16 = 160; 2·1/2·12·16 = 192.

**variant** (chapter "Your turn: a variant"): variant figure. L1 tags "5" and "13". L2 D, M, circle, tangent glow. L3 "Area = ?" card.

**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant figure + card stay.

**variant-answer** (chapter "Variant: the answer"): L1 mark at A (BAM), dashed extension to A' (731, 662). L2 BA' "13" orange,
row `13^2 - 5^2 = 169 - 25 = 144`. L3 rows `AA' = 12`, `AM = 6`. L4 rows `\dfrac12\cdot 5\cdot 6 = 15`, `2\times 15 = 30` (green,
chime at end), the "?" becomes 30.

**recap** (chapter "Recap"): L1 small circle with inscribed right angle -> diameter (green). L2 the median-doubling parallelogram
with AC copied to BA' (orange arrow). L3 SignOff "See you at the next one!".

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Think It's 120?" at 96 px ("120" red `#ef4343`). Figure: the main figure big (triangle ABC, the
purple circle through A, D, M touching AB at A, the dashed altitude AD with its right-angle mark, M with equal ticks), sides
"12" and "20" large, a big "?" inside the triangle. No A', no right-angle mark at A, no 96, no captions, no choice row.

## Title + thumb pairs considered (meta.json has the winner)
1. "One Circle Fixes This Triangle's Area | AMC 10 Geometry" + "Think It's 120?"  <- chosen
2. "Think It's 120? A Circle Says No | AMC 10 Geometry" + "12 and 20... ?"
3. "Sides 12 and 20 Plus One Circle: Area? | AMC 10 Geometry" + "Not 120?"
4. "Altitude, Median, Tangent Circle: Area? | AMC 10 Geometry" + "Right Angle Where?"
5. "A Circle Hides a Right Angle: Find the Area" (61 chars with the suffix: too long) + "Think It's 120?"
Why 1 beat 2: it matches the surprise hook and keeps "circle, triangle, area" as search words, while the trap value (the
½·12·20 a kid computes first) goes on the thumb, so the pair shares no word.
Query test: "AMC 10 triangle area median", "circle tangent to triangle side area", "median doubling triangle area": circle,
triangle, area, AMC 10 geometry in the title; median, altitude, tangent circle, doubling the median in description lines 1-3.
