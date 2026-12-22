# Builder brief: 2026-12-21-lasers-graze-the-bowl

Question `amc_practice_amc10_mixed_template:c1-657` (AMC 10, level 5). Answer **E = 16**.
P = (−1, −2), parabola y = x² + 2x + 3 = (x + 1)² + 2, vertex V = (−1, 2). Tangent slopes m = ±4.
Touch points A = (−3, 6) (left, slope −4), B = (1, 6) (right, slope +4). Base AB = 4, height 6 − (−2) = 8, area ½·4·8 = 16.
Choices on screen: A 4, B 6, C 8, D 12, E 16 (≥ 48 px).
60 lines. Hook pattern: **real-world setup** (laser beams grazing a bowl). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
verify.py asserts every number below: `python3 studio/src/videos/2026-12-21-lasers-graze-the-bowl/verify.py`.

## Title / thumb
- Title: "Two Lines Just Graze This Parabola: Area? | AMC 10 Algebra" (58 chars).
  Pairs considered: (1) this + "Only One Touch?"; (2) "Tangent Lines From (-1,-2): Triangle Area? | AMC 10 Algebra" + "Just Grazing!";
  (3) "Think the Height Is 6? Look Again | AMC 10 Parabola Tangents" + "Measure From Where?"; (4) "Two Lasers Graze a Parabola:
  Find the Area | AMC 10 Algebra" + "Touch Once?"; (5) "2 Tangents From P: How Big Is the Triangle? | AMC 10 Algebra" + "Height = ?".
  Chosen (1) over (2): same promise, but (1) reads as a picture in the first 40 chars, while a coordinate pair is a grey smear
  on a phone; "tangent" is in description lines 1 and 3 for search.
- **Thumb hook: "Only One Touch?"** (shares no word with the title). Chip "AMC 10 Practice".
  Figure (big, right 60 % of the thumb): the parabola in primary green `#0cc281` (thick, 10 px), point P as a big dark dot
  labelled "P" below the bowl, the two tangent lines in secondary purple `#7b61ff` from P up past the curve, small dots at the
  two touch points, the triangle PAB filled light purple (25 % opacity) with a big "?" in its middle. No coordinates, no numbers,
  no axes labels, no answer. Hook text 96 px, left side.

## Drawing conventions
- Math plane, y UP, equal x/y scale. Main figure: x ∈ [−5, 3], y ∈ [−3, 9], 60 px per unit, left panel:
  `px = 120 + (x + 5)·60`, `py = 80 + (9 − y)·60` → P (360, 740), V (360, 500), A (240, 260), B (480, 260),
  origin (420, 620). Plane fits x 120–600, y 80–800 (above the caption zone at 860). Equations go on a right panel (x ≈ 700–1860).
- Parabola: sample x from −3.6 to 1.6 (y up to 8.76). Tangent lines: through P with slopes ±4, drawn from y = −2.8 up to
  y = 8.6 (left line ends near (−3.65, 8.6), right near (1.65, 8.6)), so each visibly crosses the bowl's outline only at its
  touch point and stays outside (below/beside) the curve everywhere else. ∠APB is NOT a right angle (verify.py checks), don't mark one.
- Axes with tick marks every unit; number only the ticks as they are spoken (x = −1 and y = −2 from the question; y = 6, x = −3, x = 1
  when found; y = 2 at the vertex in sol2).
- Laser look for the intro only: the two lines drawn as glowing purple beams from P; afterwards plain purple lines.
- Colours: parabola green, tangent lines purple, triangle fill light purple, traps red `#ef4343`, correct green `#21c45d`.

## Global "never before" rules
- Never show coordinates of A or B before sol1-points line 3 (B = (1, 6)) and line 5 (A = (−3, 6)).
- Never show m = ±4 before sol1-disc line 5.
- Never show 16 as a result before sol1-area line 3; highlight choice E only on sol1-area line 4 (chime at the END of that line).
- Never show the trap sums before their trap line.
- Variant: never show A/B coordinates before variant-sol line 4, never 54 before variant-sol line 5.

## Scenes
- **intro** (L0–1): figure on screen from frame 0: parabola, P, two beams sweeping up from P and stopping as they graze the curve
  (animate the beams growing from P, not rotating through cutting positions). L1: soft pulse on the two touch points, faint "?" in the triangle.
- **question** (L0–4): full question card on the right: "Two lines through P = (−1, −2) are tangent to y = x² + 2x + 3 at A and B.
  What is the area of triangle PAB?" + choice row (A 4, B 6, C 8, D 12, E 16). Card up during L0 (≤ 8 s). L0: label P (−1, −2) on the figure.
  L1: label A (left touch point) and B (right). L3: choices pop in one by one with the voice.
- **asked** (L0–1): L0: zoom/hilite one touch point: the line touches and stays outside the curve (small "touches once" tag).
  L1: goal chips "find A and B" → "area of △PAB".
- **try1**: pause card, `<Countdown seconds={5}>`, figure + question still visible.
- **sol1-line** (L0–2): L0: a purple line pivots around P (show a few slopes as faint ghosts: one crossing the bowl twice, one missing it),
  label "slope m". L1: row `y = m(x + 1) − 2`; flash P. L2: row `x² + 2x + 3 = m(x + 1) − 2`.
- **sol1-eq** (L0–2): L0: row `x² + 2x + 3 = mx + m − 2`. L1: terms travel left → `x² + (2 − m)x + (5 − m) = 0`
  (show the travel: mx and m and −2 move with sign flips; 3 + 2 = 5). L2: tag "one meeting point ⇒ double root".
- **sol1-disc** (L0–4): L0: `b² − 4ac = 0`, then `a = 1, b = 2 − m, c = 5 − m` with b and c coloured.
  L1: `(2 − m)² − 4(5 − m) = 0`. L2: `m² − 4m + 4 − 20 + 4m`. L3: strike BOTH −4m and +4m with `\cancel`, then `m² − 16 = 0`.
  L4: `m = 4` or `m = −4`; the two tangent lines on the figure get labels "slope 4" (right line) and "slope −4" (left line).
- **sol1-points** (L0–4): L0: `x = −b / (2a)` (use `\dfrac`). L1: `m = 4: b = −2, x = 2/2 = 1`. L2: `1 + 2 + 3 = 6`, label B (1, 6) on the figure.
  L3: `m = −4: b = 6, x = −6/2 = −3`. L4: `9 − 6 + 3 = 6`, label A (−3, 6).
- **sol1-area** (L0–3): L0: segment AB glows, a horizontal dashed guide at y = 6, brace under AB "4" (from x = −3 to x = 1).
  L1: vertical dashed drop from (−1, 6) to P, bracket labelled in two parts later; for now arrow from 6 down to −2.
  L2: bracket "6 + 2 = 8" (the x-axis splits it: 6 above, 2 below), row `½ · 4 · 8 = 16`, triangle fills.
  L3: Answer badge "E · 16", choice E green, chime at end of line.
- **sol2-shift** (L0–4): L0: title chip. L1: row `x² + 2x + 3 = (x + 1)² + 2`. L2: dot V at (−1, 2), label "vertex (−1, 2)", dashed
  vertical center line x = −1 through V and P. L3: label "u = x + 1" with arrows showing u measured left/right from the center line.
  L4: rows `y = u² + 2` and `y = mu − 2`.
- **sol2-square** (L0–4): L0: `u² + 2 = mu − 2` → `u² − mu + 4 = 0` (both rows). L1: tag "perfect square". L2: `(u − 2)² = u² − 4u + 4` and
  `(u + 2)² = u² + 4u + 4`, the "+4" highlighted in both. L3: `u = 2` or `u = −2`: two arrows of 2 units from the center line to B and A.
  L4: `y = 2² + 2 = 6`; A and B flash.
- **sol2-mirror** (L0–2): L0: bracket P→V labelled "4" (from −2 up to 2) and bracket V→AB labelled "4" (from 2 up to 6), same colour,
  then "4 + 4 = 8". L1: a small general sketch or tag "point k below the vertex ⇒ touch points k above". L2: chip "point under the vertex".
- **traps** (L0–5), one trap card per choice, on the main figure:
  - L0: A = 4: red bracket from P up to the x-axis "2", card `½ · 4 · 2 = 4` ✗.
  - L1: D = 12: red bracket from the x-axis up to AB "6", card `½ · 4 · 6 = 12` ✗.
  - L2: green full bracket from P to AB "6 + 2 = 8".
  - L3: C = 8: red bracket from V (−1, 2) up to AB "4", card `½ · 4 · 4 = 8` ✗ (triangle VAB outlined red dashed).
  - L4: B = 6: the "+3" in `x² + 2x + 3` highlighted red, a red ghost dot at (−1, 3) labelled "vertex at 3?", bracket "3",
    card `½ · 4 · 3 = 6` ✗.
  - L5: green row `(x + 1)² + 2` with the "+2" green, real vertex V (−1, 2) green; ghost dot fades.
- **variant** (L0–1): new card "P = (2, −6), y = x² − 4x + 7, area of △PAB?" and a new figure: x ∈ [−2, 6], y ∈ [−7, 14],
  about 34 px per unit (plane ~272 × 714 px, keep above y 860). Parabola from x = −1.3 to 5.3 (y up to 13.9), P, two tangent lines (slopes ±6),
  NO coordinates of the touch points.
- **try2**: pause card, `<Countdown seconds={5}>`.
- **variant-sol** (L0–4): L0: `x² − 4x + 7 = (x − 2)² + 3`, V (2, 3). L1: bracket P→V "9", bracket V→AB "9", "height 12" line at y = 12.
  L2: small label `u = x − 2`, rows `u² − 6u + 9 = (u − 3)²` (and "m = 6"). L3: A (−1, 12), B (5, 12), brace "6".
  L4: bracket "12 + 6 = 18", row `½ · 6 · 18 = 54`, green badge 54, chime at end of line.
- **recap** (L0–2): L0: card "tangent ⇒ exactly one meeting point ⇒ double root". L1: card "touch points → base; height all the way
  down to the point" with the main figure small beside it. L2: SignOff.
