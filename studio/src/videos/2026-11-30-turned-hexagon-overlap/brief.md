# Build brief: 2026-11-30-turned-hexagon-overlap

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c1-819` (difficulty 5). Answer **72 − 36√3**
(choice C, index 2), about 9.65. Variant (equilateral triangle, side 6, turned 60° about its center) answer **6√3**
(not a main-question choice). `narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning
(reword only for TTS, and list every reworded line). `caption_digits` is on, plus `captions` overrides for every line
with roots/degrees (√3, 30°, ½, h², 10½).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). App-first: meta.json has `"mp4": "pending"`.

Bank prompt (verbatim on the question card): "A regular hexagon with side length \(2\) is turned \(30^\circ\) about its
center. What is the area of the region covered by both the original hexagon and the turned hexagon?"
Choices (A–E, this order): A 36 − 18√3, B 48 − 24√3, C 72 − 36√3, D 84 − 42√3, E 96 − 48√3.

Hook pattern: **trap-first** (as assigned). The trap is choice A, exactly half the answer (a fan of 6 triangles instead
of 12). No invented statistic. Duplicate note: `2026-11-15-sat-rotated-squares` is the square/45° cousin (SAT, octagon);
this one is a hexagon/30° with a 12-gon overlap and different tips (120° apex), so not a duplicate.

## Global rules
- Never show 72 − 36√3 as a result, a ✓ on C, or "≈ 9.65" before sol1-total L3 ("Seventy-two minus thirty-six root three.
  Choice C!"); sol1-total L2 shows `6√3 − 42√3 + 72 =` with an empty box. Chime at the END of sol1-total L3 and variant-answer L8.
- Never show the variant answer 6√3 (as the overlap) before variant-answer L8. variant / try2 show only the variant
  question + the two triangles (no choices, no shading values).
- Pre-pause scenes (intro..try1): no "12", no fan, no tip, no h, no 30-60-90. The shaded overlap from the bank figure is fine.
- Shown == said. Numbers ≥ 48 px, KaTeX ≥ 56 px, rows end before x ≈ 1880, stage above y ≈ 860. Captions ≤ 2 lines.
- Colours: original hexagon stroke text `#333333`; turned hexagon stroke secondary `#7b61ff`; overlap fill primary
  `#0cc281` at ~25 % opacity; tips error `#ef4343` (~45 % fill); h and its segment in red; √3 (center-to-side) segments
  in primary green; 2 (center-to-corner) in purple.

## Figure (maths coordinates, y UP; flip y for screen)
Center O = (0,0). Suggested: O at px (540, 470), 175 px per unit (radius-2 corners reach y = 120 … 820, x = 190 … 890).
Right panel for equation rows: x ≥ 980.
- Original hexagon (flat top, corners at 0°, 60°, …): (2,0), (1,√3), (−1,√3), (−2,0), (−1,−√3), (1,−√3). √3 ≈ 1.7321.
- Turned hexagon (pointy top, corners at 30°, 90°, …): (√3,1), (0,2), (−√3,1), (−√3,−1), (0,−2), (√3,−1).
- Overlap = regular 12-gon, corners at angles 15° + 30°k, radius √3/cos15° ≈ 1.7932. On the top side y = √3 its two
  corners are B1 = (−0.4641, √3), B2 = (0.4641, √3) (0.4641 = 2√3 − 3).
- Featured tip (turned hexagon's top corner): apex T = (0,2), base B1–B2 on y = √3, foot F = (0,√3).
  h = 2 − √3 ≈ 0.268 (≈ 47 px at 175 px/unit), half-base h√3 ≈ 0.464, slanted sides 2h ≈ 0.536.
  It is tiny: on sol1-tip L4–L10 show a **zoom inset** (×4, e.g. a 520×360 box at top-right x 1300–1820, y 90–450) of
  the tip with labels h, h√3, 120°, 30°, 60°, right-angle mark at F; connect it to the tip with a thin leader line.
  The equation rows then go below the inset (y ≥ 480) on the right.
- Checked not to mislead: the 12-gon is genuinely regular (all sides 4√3 − 6, all at distance √3 from O; verify.py
  asserts it); O, F and T are exactly collinear (that's the point of sol1-tip L3); tip angles are exactly 120/30/30.
  The bank's side label "2" sits on the original hexagon's upper-right side (between (2,0) and (1,√3)); keep it there.

## Scenes
- **intro** (0–~8 s): figure from frame 0 (both hexagons, overlap shaded). L1: a red trap chip "36 − 18√3 ?" next to the
  figure, then a red strike/✗ on "It's wrong". L2: chip morphs to "½ of the real overlap" (still red); no actual value.
- **question**: question card (prompt + Tex) with the figure; the 5-choice row (Tex, ≥ 56 px) visible by ~8 s (L1
  "Hi, I'm Vantee." at the latest). L2 the turned hexagon rotates in from the original (0° → 30°, one smooth turn is fine:
  no counting constraint). L4–L6 pulse choices A+B, C+D, E as read.
- **asked**: L1 mark the shared center O (dot) and the side label 2 on both hexagons. L2 pulse the shaded overlap
  (Mark/glow) with the word "BOTH".
- **try1**: pause card, `<Countdown seconds={5}>`, question + figure still visible.
- **sol1-plan** (chapter): L1 the six red tips of the TURNED hexagon (the parts outside the original) light up one by one,
  ~0.15 s apart. L2 the tips lift/fade out leaving the 12-gon; row "overlap = hexagon − 6 tips".
- **sol1-hex**: L1 draw the six spokes of the original hexagon (O to each corner), six equilateral triangles; side 2 label.
  L2 take the TOP triangle O,(−1,√3),(1,√3); cut it along O–F: right triangle O,F,(1,√3) with "2" on O–(1,√3), "1" on
  F–(1,√3), right-angle mark at F. L3 height O–F labelled √3 (green), row `√(4 − 1) = √3`. L4 row
  `½ × 2 × √3 = √3`. L5 all six triangles fill, row `hexagon = 6√3`.
- **sol1-tip**: L1 segment O→T (0,2) in purple labelled 2. L2 segment O→F in green labelled √3 (the same height as before,
  so it reuses the sol1-hex O–F). L3 show the original side's midpoint F and the turned corner T on one vertical line
  (dashed line through O, F, T). L4 the bit F–T in red, label `h = 2 − √3`; open the zoom inset. L5 inset: arc at T
  with 120°. L6 inset: the dashed T–F splits the tip; each half shows 60° at T, 90° at F, 30° at B1/B2. L7 inset label
  h√3 on F–B2, row `half base = h√3`. L8 row `tip = h × h√3 = √3 h²` (the two halves joined = a rectangle-free
  "2 × ½ × h√3 × h" can be shown as a small step row first). L9 row `h² = (2 − √3)² = 4 − 4√3 + 3 = 7 − 4√3`. L10 row
  `tip = √3(7 − 4√3) = 7√3 − 12`, the inset tip pulses "tiny".
- **sol1-total**: L1 row `6 tips = 42√3 − 72` with all six tips flashing. L2 row `6√3 − 42√3 + 72 =` + empty box.
  L3 box fills `72 − 36√3`, choice C ✓ (success green) + chime at line end.
- **sol2** (chapter "Solution 2: a fan of 12 triangles"): L1 number the 12 corners of the overlap 1…12 (counter ticks as
  each corner pops, ~0.2 s apart). L2 for the top edge B1–B2 show it lies on the original top side, and the green
  O–F = √3 drop; then flash one edge lying on a TURNED side (e.g. the edge on x = √3, perpendicular from O to (√3,0)). L3
  spokes O→12 corners drawn one by one; highlight triangle O,B1,B2 with height √3. L4 the top edge is the base of the
  tip at T: label `2 × h√3 = 4√3 − 6`. L5 row `½ × (4√3 − 6) × √3`. L6 row `½(12 − 6√3) = 6 − 3√3`. L7 row
  `12 × (6 − 3√3) = 72 − 36√3` ✓. L8 pill "every edge the same distance from the center → fan".
- **traps** (chapter): trap cards in red, each with its sum:
  - L1–L2 card A: `6 × (6 − 3√3) = 36 − 18√3`; on the figure shade only every OTHER fan triangle (6 of 12): visibly half.
  - L3–L4 card B: `8 × (6 − 3√3) = 48 − 24√3`; a small icon of two squares turned 45° with an 8-sided overlap, then
    "our overlap: 12 sides" with the 12-gon.
  - L5–L6 a number line 0…14: hexagon `6√3 ≈ 10.39` (green tick, label "one whole hexagon"); D `84 − 42√3 ≈ 11.25` and E
    `96 − 48√3 ≈ 12.86` in red to its right, labelled "about 11", "about 13"; "under 10½" bracket. (C ≈ 9.65 may sit
    left of it in green: it has been revealed.)
  - L6 (last line, "too big"): red ✗ on D and E.
- **variant** (chapter "Your turn: a turned triangle"): variant card: "An equilateral triangle with side 6 is turned 60°
  about its center. What is the area covered by both triangles?" Figure: O at px (540, 470), 110 px/unit. Triangle 1
  corners (0, 2√3), (−3, −√3), (3, −√3) (2√3 ≈ 3.464); triangle 2 (turned 60°) corners (−3, √3), (0, −2√3), (3, √3).
  Star of David; overlap = regular hexagon with corners (±2,0), (±1,±√3) (do NOT label its area). Side label 6.
- **try2**: pause card, countdown 5, variant card + figure visible.
- **variant-answer** (chapter "Turned triangle: the answer"): L1 the three tips of triangle 1 outside triangle 2 in red.
  L2 row `√3/4 × 36 = 9√3`. L3 height line from (0,2√3) down to (0,−√3), labelled 3√3, mark O one third of the way up.
  L4 green O–(0,√3) = √3 (to the top side of triangle 2), purple O–(0,2√3) = 2√3. L5 red tip height `2√3 − √3 = √3`.
  L6 tip at (0,2√3), base (−1,√3)–(1,√3): angle 60° at top, then 60° at both base corners. L7 tip side 2, row
  `tip = √3`. L8 row `9√3 − 3√3 = 6√3` ✓ + chime at line end.
- **recap** (chapter): L1 the main figure with tips red; L2 a pill "tip height = center→corner − center→side" with
  the O–F–T line; L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 10 Practice". Hook "What's Shared?" (96 px; shares no word with the title "Hexagon Turned 30°: How Much
Overlaps? | AMC 10 Geometry"). Figure: the two hexagons big on the right (original dark stroke, turned purple), overlap
filled green, the six turned-hexagon tips in red, a small curved arrow "30°" between a pair of corners. No answer,
no 12, no choices.
