# Builder brief: 2026-11-15-sat-median-doubling

Contract: `narration.json` + `verify.py` + `question.json` (bank sat_math_geometry_trig_template:c2-6753). Don't change any maths or meaning.
SAT, not AMC: on-screen marker "SAT-style" (never "AMC"); Thumb chip "SAT Math Practice". Never write "SAT" as a bare noun on screen.
Viewers are teens 14–17: same Vantee style, slightly less babyish visuals. Choices are lettered A–D: A 60, B 120, C 130, D 240 (answer B).
Model to copy structure from: `2026-11-13-sat-parabola-line`. Hook = which-is-it / guess first. 55 lines.

## THE ANSWER LEAK (most important)
- "120" (and "B" as the answer) appears nowhere before sol1b line 6. No area readout, no shaded-area number.
- The figure is to scale, and in it AB really IS perpendicular to the median AM. Never draw a right-angle mark at A, between AB and AM,
  before sol1b line 4 ("right angle at A"). Never draw the point D, the segment MD, the length 24 or the side BD before sol1.
- No "10-24-26", "5-12-13", or height "24" before sol1. No coordinate grid with numbers before sol2.
- Thumb: the tent figure with labels 10, 26 and the dashed median 12; NO D, NO right-angle mark, no 120. Hook (96 px):
  "Area from a median?" (or "Which area is it?"). Chip "SAT Math Practice".
- Variant: no S point, no 40, no right-angle mark, no 180 before variant-sol (S/40 on line 1, right angle on line 4, 180 on line 5).

## Figures (exact; checked in verify.py)
Maths coordinates, y up. Draw from these numbers (scale them uniformly; do not eyeball):
1. "Tent" view (intro → sol1b, traps): B = (0, 0), C = (31.241, 0), A = (6.402, 7.682), M = (15.620, 0), D = (24.839, −7.682).
   (exact: BC = 4√61, A = (50/√61, 60/√61), M = (2√61, 0), D = 2M − A). BC is the ground; A is the apex; D hangs below the ground
   line, so leave room under BC (window x ∈ [−1.5, 33], y ∈ [−9.5, 9.5], about 2 : 1). Angle A is obtuse (≈ 112.6°): don't fake it to 90.
   Side labels: AB "10", AC "26" (outside the triangle, centred on the side), median AM dashed gold with "12". Tick marks on BM and MC
   (equal halves). Panel fill: light tent canvas colour (pale green #0cc281 at ~15% alpha), outline primary green.
2. "Axis" view (sol2): A = (0, 0), M = (12, 0), B = (0, 10), C = (24, −10), (D = (24, 0) not shown in sol2). Window x ∈ [−3, 27],
   y ∈ [−12, 12]. Animate the switch: the tent rotates/moves until A sits on the origin and AM lies on the x-axis.
   Until sol2 line 7 ("p is zero!") label B only "B (p, q)" and C "C (24 − p, −q)" and keep tick numbers off the y-axis;
   x-axis may show just "12" at M. After line 7: tick numbers appear, B snaps label to (0, 10), C to (24, −10).
Graph on the left (~1050 px wide), equation rows (KaTeX, ≥ 48 px) on a right panel. Keep the stage above y ≈ 860 (captions).

## Scenes (key visuals per line)
- intro: tent figure from frame 0 with 10, 26, 12 labels. L1: label pulses as said (10, 26, then the median 12 draws in dashed).
  L1 end: big "Area = ?" chip. L2: three guess chips pop in turn, "130?" "60?" "neither?" (neutral grey, NOT red/green: no verdict yet).
- question: full prompt card + choices A 60, B 120, C 130, D 240 by ~8 s; figure stays (smaller). L5 "Hi, I'm Vantee." nothing new.
- asked: L1 highlight M with its tick marks, label "midpoint M", "BM = MC". L2 three green chips "AB = 10", "AC = 26", "AM = 12",
  then two grey crossed chips "height?" "angle?". L3 goal row "Area of △ABC = ?".
- try1: PauseCard, Countdown seconds=5, prompt + choices visible.
- sol1: L1 title row "Double the median". L2 the dashed median grows past M to D (MD = 12, label it "12"), then label "AD = 24".
  L3 triangle AMC tints violet #7b61ff. L4–L5 animate a 180° rotation of that violet triangle about M (pivot dot on M); arrows/labels
  "A → D", "C → B" on L4. On L5 it settles as triangle DMB; label BD "26" (and a small "= AC" tag).
- sol1b: L1 show triangle ABM (green) + DMB (violet) together outlined as △ABD; row "Area(△ABD) = Area(△ABC)"; a ghost of the
  original AMC fades out. L2 side labels 10, 24, 26 on △ABD bold. L3 rows "5 · 12 · 13 × 2 = 10 · 24 · 26" and
  "10² + 24² = 26²" (small grey check underneath: 100 + 576 = 676). L4 right-angle mark at A between AB and AD (first time!). L5 row "½ · 10 · 24".
  L6 Answer chip "120 ft²" + choice B highlighted (chime at END of line).
- sol2: the figure moves to the axis view (see above). Rows on the right, one per line:
  L2 A = (0, 0), M = (12, 0). L3 B = (p, q), C = (24 − p, −q) (show "M = midpoint" arrow). L4 p² + q² = 100.
  L5 (24 − p)² + q² = 676. L6 strike/cancel the q² in both. L7 (24 − p)² − p² = 576 → 576 − 48p = 576 → p = 0 (highlight).
  L8 q² = 100, q = 10 → B (0, 10), C (24, −10); B slides to the y-axis on screen. L9 shade △ABM (above axis) and △AMC (below),
  each labelled "base 12, height 10" with dashed heights (B down to A along the y-axis; C up to (24, 0)).
  L10 row "2 · ½ · 12 · 10 = 120" (no chime, small check). L11 two badges "fast: double it" / "always works: coordinates".
- traps: three cards in a row, each a mini tent figure + the wrong formula in red #ef4343 + the fix.
  "60" (L2–L3): ½·10·12 in red; mini figure with the true height from C to line AB (extend AB, dashed perpendicular from C, "24"),
  and △ABM shaded with "60 = half". "130" (L4–L5): ½·10·26 in red; small ghost of a right-angled version (angle A = 90°, its median
  labelled "≈ 14") vs the real one with angle A drawn as a visibly wide arc, no degree label. "240" (L6–L7): 10·24 in red; parallelogram ABDC outlined
  (use the tent coords incl. D), panel shaded = half. L8 rule card "a median is not a height → find a real right angle".
- variant: prompt card "△PQR: PQ = 9, PR = 41, median from P = 20. Area?" + a to-scale sketch: Q = (0, 0), R = (43.863, 0), P = (3.693, 8.207),
  N = (21.932, 0) midpoint of QR (exact: QR = 2√481, P = (81/√481, 180/√481); angle P ≈ 102.7°). Draw P, Q, R, N, labels 9, 41,
  the median PN dashed "20". Later S = 2N − P = (40.170, −8.207) (below QR, leave room). try2 PauseCard seconds=5.
- variant-sol: L1 median extends to S, "PS = 40". L2 half-turn of △PNR about N (midpoint) → lands on △SNQ, "QS = 41".
  L3 row "9² + 40² = 81 + 1600 = 1681 = 41²". L4 right-angle mark at P + row "½ · 9 · 40". L5 Answer "180" (chime).
  L6 two small red notes "360? forgot ½" "90? median ≠ height".
- recap: 3 rule rows ("Median? Double it." / "Same area; sides b, c, 2m" / "Right triangle → ½ · leg · leg"), then
  `<SignOff start={at(scene, 3, 0.1)} text="Go double some medians!" />` on the last line.


## Packaging
meta.json exists (title, description, contest "SAT", tags, pinned_comment, short.challenge 9). Replace the literal "CHAPTERS" line
in its description with the tts.py chapter list. Leave no "status". Short (later): chip "SAT · Challenge #9", hook "SAT challenge! …".
