# Builder brief: 2026-12-22-four-circles-three-lines

Question `amc_practice_amc10_geometry_template:c5-078` (AMC 10, level 4): every circle tangent to x = 0, y = 0 and 3x + 4y = 12 is drawn; sum of the radii?
Choices A 1, B 6, C 11, **D 12** (correct), E 15. The four circles (all asserted in `verify.py`):
incircle center (1, 1) r 1; across the slanted side center (6, 6) r 6; across the y-axis leg (left) center (−2, 2) r 2; across the x-axis leg (below) center (3, −3) r 3. None in quadrant III.
Points: O = (0, 0), B = (4, 0), A = (0, 3), AB = 5. Label only O, A, B (A on the y-axis, B on the x-axis, exactly as the narration says).
60 lines (~6:40). Hook pattern: **which is bigger / guess first** ("How many circles touch all three lines? Guess a number now.").
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Thumb hook: **"Think It's Just 1?"** (title "How Many Circles Touch All 3 Lines? | AMC 10 Geometry"; no shared key word).

## Figure (maths plane, y up; use one helper `P(x, y)` for all scenes)
- Full view (intro, question, sol1-where, sol1-answer, sol2, traps): unit u = 40 px, origin at screen (320, 590):
  screen = (320 + 40x, 590 − 40y). Visible x −4..12.5, y −6.5..12.5 → screen x 160..820, y 90..850. Equations / cards go in a right panel x 900..1880.
- Draw the three lines as full lines across the visible box (not just the triangle): x-axis, y-axis, and 3x + 4y = 12
  (through (−4, 6) and (12, −6), clip to the box). Triangle OAB lightly filled (mint, 15 %). Right-angle mark at O.
- Circle colours: incircle green `#0cc281`, big (6,6) purple `#7b61ff`, left (−2,2) orange `#f59e0b`, low (3,−3) blue `#3b82f6`. Never red (red = traps).
- Zoomed views for sol1-inside / -big / -left / -low: same plane, u ≈ 55–60, centred on the circle being solved; keep everything above y 860 and left of x 880.
  Check: the big circle (6,6) r 6 spans x 0..12, y 0..12 → at u 40 it touches both axes at (6,0) and (0,6); its touch point on AB is (2.4, 1.2) (on segment AB, verified).
  Left circle touches the y-axis at (0, 2) (between O and A), the x-axis at (−2, 0), and line AB at (−0.8, 3.6), beyond A (verified).
  Low circle touches the x-axis at (3, 0) (between O and B), the y-axis at (0, −3), and line AB at (4.8, −0.6), beyond B (verified).
  Incircle touches the axes at (1, 0), (0, 1) and AB at (1.6, 1.8).
- The figure is to scale and 3-4-5 is honest; nothing misleading. Do not draw any quadrant-III circle except in sol2-cases line 3 / traps line 4 as a dashed grey "can't reach" ghost: center (−1.5, −1.5) r 1.5 with a red ✗.

## Global rules
- Before sol1-inside: show only the incircle (or none). Never show the outside circles before sol1-where line 3 ("That leaves four spots") — on that line show 4 soft glowing "?" spots (inside, across AB = top-right, left, below), not circles.
- Never show a radius value (1, 2, 3, 6) before its own solving line; never show "12" as an answer before sol1-answer. The intro must not show any outside circle (the hook asks the viewer to guess how many).
- Every spoken expression on screen at that moment (KaTeX, ≥ 48 px, `\dfrac` for the /5).

## Scenes
- **intro** (2 lines, ≤ 8 s): figure from frame 0: three lines + triangle + the green incircle. L0: pulse the incircle; big "How many circles touch all 3 lines?" text. L1: a "Guess now!" pill.
- **question**: L0 name line. L1 equations x = 0, y = 0, 3x + 4y = 12 as chips, each line on the figure highlights as named; mark intercepts 4 and 3 on the axes. L2–L3 question card ("Every circle tangent to all three lines is drawn. Sum of the radii?"). L4 choice row A 1 · B 6 · C 11 · D 12 · E 15.
- **asked**: L0 highlight the intercepts (4, 0) = B and (0, 3) = A. L1 side labels 3, 4, 5 on the triangle (3 on OA, 4 on OB, 5 on AB).
- **try1**: pause card, `<Countdown seconds={5}>`, figure still visible.
- **sol1-where**: L1 shade the 7 regions in turn: triangle (mint), three "across a side" pieces (light purple), three corner pieces (light grey). The corner pieces: quadrant III; {x ≤ 0, above line AB} at A; {y ≤ 0, right of line AB} at B. L2 the grey corner pieces get a ✗, show a small circle in one that misses the third line. L3 four "?" spots (see rules).
- **sol1-tools**: L0 zoom on a generic circle in the corner of the axes: center (r, r), dashed r to each axis, a dashed r × r square, both touch points labelled "r from O". L1 a point outside a circle with two tangent segments, equal tick marks.
- **sol1-inside**: L0 incircle, touch points (r,0),(0,r), r-marks. L1 tangent segments from B (along OB: 4 − r) and from A (along OA: 3 − r), the matching equal segments on AB (same colours, tick marks). L2 row `(4 − r) + (3 − r) = 5` → `r = 1`; label the incircle "r = 1".
- **sol1-big**: purple circle (6,6) drawn on L0 (not before). L1 B→(r,0) labelled r − 4, A→(0,r) labelled r − 3, equal partners on AB meeting at (2.4, 1.2). L2 `(r − 4) + (r − 3) = 5`, `2r = 12`, `r = 6`.
- **sol1-left**: orange circle (−2,2). L1 A→(0, r): 3 − r. L2 B→(−r, 0): 4 + r. L3 B→A→touch point (−0.8, 3.6): 5 + (3 − r); row `4 + r = 5 + (3 − r)` → `4 + r = 8 − r` → `r = 2`.
- **sol1-low**: blue circle (3,−3). L1 A→(0, −r): 3 + r. L2 A→B→touch (4.8, −0.6): 5 + (4 − r). L3 `3 + r = 9 − r` → `r = 3`.
- **sol1-answer**: full view, all four circles; sum row `1 + 6 + 2 + 3 = 12`, Answer badge D 12, chime at the END of the line.
- **sol2-setup**: L1 centers (±r, ±r) as four dots on y = x and y = −x (dashed diagonals). L2 dashed perpendicular from a center to AB labelled "= r". L3–L4 formula `distance = |3x + 4y − 12| / 5` (\dfrac).
- **sol2-cases** (right-panel rows, each with its circle lighting up): L0 `(r, r): |7r − 12| = 5r → r = 6 or r = 1`. L1 `(−r, r): |r − 12| = 5r → 12 − r = 5r → r = 2`. L2 `(r, −r): |−r − 12| = 5r → r + 12 = 5r → r = 3`. L3 `(−r, −r): 7r + 12 = 5r → no r > 0` + grey ghost ✗. L4 `1 + 6 + 2 + 3 = 12`.
- **sol2-bonus**: L1 `1 + 2 + 3 + 6 = 12 = 3 + 4 + 5` (perimeter, side labels pulse). L2 card "Every right triangle: 4 radii add up to the perimeter".
- **traps** (red cards, each with its sum): A `1` = inside circle only (only the green circle lit). C `11 = 2 + 3 + 6` (outside circles only, green greyed). B `6 = 1 + 2 + 3` (purple circle greyed). E `15 > 1 + 2 + 3 + 6 = 12`. L4 quadrant-III ghost with ✗.
- **variant**: L0 lines x = 0, y = 0, 5x + 12y = 60, triangle O(0,0), B(12,0), A(0,5) (own scale, e.g. u = 22, show only the triangle, no circles). L1 question text "Sum of the radii?".
- **try2**: pause card, `<Countdown seconds={5}>`, variant figure visible, no circles.
- **variant-answer**: L0 side labels 5, 12, 13. L1 `(12 − r) + (5 − r) = 13 → r = 2`. L2 `(r − 12) + (r − 5) = 13 → r = 15`. L3 `12 + r = 13 + (5 − r) → r = 3` (circle on the left, short leg). L4 `5 + r = 13 + (12 − r) → r = 10` (circle below, long leg). L5 `2 + 15 + 3 + 10 = 30 = 5 + 12 + 13`, chime at line end. Variant circles: (2,2) r 2, (15,15) r 15, (−3,3) r 3, (10,−10) r 10 (whole set needs a small scale; it's fine to show only the equation rows plus the triangle and add each circle as a small thumbnail figure if it won't fit).
- **recap**: L0 card "3 lines → 4 touching circles: 1 inside + 1 across each side". L1 "corner squares + equal tangents". L2 SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook "Think It's Just 1?" (96 px, "1" in red). Figure: the three lines + triangle with the green incircle solid, plus three faint dashed grey circle outlines at the outside positions, each with a "?" inside. No radii values, no 12, no choice row.
