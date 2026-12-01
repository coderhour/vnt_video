# Builder brief: 2026-11-30-circle-in-parabola-lens

Question `amc_practice_amc10_mixed_template:c1-672` (AMC 10, level 5). Answer **C, √3/2**.
60 narration lines. Hook pattern: trap-first (tempting answer 1 = choice D). Sign-off: `<SignOff text="Keep exploring!" />` on the last recap line.
`verify.py` asserts every number below (brute-force radius search, table values, discriminant, variant √7/2).

## Figure geometry (use ONE equal-axes scale everywhere: circles must look round and distances honest)
- Original problem: bottom curve y = (x−2)² − 1, top curve y = 1 − (x−2)². Tips (1,0) and (3,0); peak (2,1); lowest point (2,−1). Lens width 2, height 2.
- After the slide (from sol1-setup line 3 on): top y = 1 − x², bottom y = x² − 1, x ∈ [−1, 1]. Centre O = (0,0).
- Suggested screen mapping (left/centre stage): 1 unit = 300 px, origin at screen (640, 470), y up in maths. Lens spans x 340–940, y 170–770 (keep stage above y ≈ 860). Right panel x ≥ 1080 for equation rows / table.
- Key points (maths coords): peak (0,1), tips (±1,0), touch points (±√2/2, ±1/2) ≈ (±0.707, ±0.5) → screen (640±212, 470∓150).
- Answer circle radius √3/2 ≈ 0.866 → 259.8 px. Radius-1 trap circle → 300 px.
- Poke-out check point: x = 3/5: circle (radius 1) height 4/5 → screen y 470−240 = 230; curve height 16/25 = 0.64 → screen y 470−192 = 278. The 48 px gap must be visible (zoom inset fine).
- Nothing in the figure is accidentally special: the touch triangle has legs 1/2 and √2/2 (not equal), so it doesn't look isosceles. Good.
- Variant figure: top y = 2 − x², bottom y = x² − 2, x ∈ [−√2, √2], height 4. Use 1 unit = 150 px (lens 424 px wide, 600 px tall). Answer circle √7/2 ≈ 1.323 → 198 px; touch points (±√(3/2), ±1/2) ≈ (±1.225, ±0.5).

## Scenes
- **intro** (chapter "The question", ≤ 8 s): bank figure (lens, both parabolas, axes) on screen from frame 0. A red dashed radius-1 circle centred at (2,0) pops in with a red "1?" tag and a small red ✗ — the trap. No √3/2 anywhere.
- **question**: full prompt card (KaTeX: y = x² − 4x + 3 and y = −x² + 4x − 3) beside the figure by ~8 s; choice row A 1/2, B √2/2, C √3/2, D 1, E √5/2 (`\dfrac`, ≥ 48 px). Line 1 is the shared name line.
- **asked**: line 1 colour the up-opening curve (bottom) and down-opening curve (top) differently, shade the lens. Line 2: a small circle grows inside the lens and a "no poking out" label; goal pill "largest radius = ?".
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-setup** (chapter "Solution 1: make a table"):
  - L1–L2: equation rows x² − 4x + 3 → x² − 4x + 4 − 1 → (x − 2)² − 1 (show the +4 −1 in-between row).
  - L3: dots + labels at (2,−1) on the bottom curve and (2,1) on the top curve.
  - L4: whole figure slides 2 units left; axes relabel so the lens centre sits on O.
  - L5: label top curve y = 1 − x², tips at −1 and 1.
  - L6: two dashed mirror lines (y-axis and x-axis) through O.
  - L7: an off-centre circle (e.g. centre (0.25, 0.1), radius 0.4) and its mirror twin across the y-axis (−0.25, 0.1).
  - L8: a circle halfway between them, centred on the axis, fades in; then arrow to O, dot at O labelled "centre".
- **sol1-poke**:
  - L1: draw the radius-1 circle at O (red dashed), radius line O→peak labelled 1.
  - L2: vertical line at x = 3/5; 3-4-5 right triangle O–(3/5,0)–(3/5,4/5) with sides 3/5, 4/5, 1 labelled; dot on the circle at height 4/5.
  - L3: dot on the curve at height 16/25 on the same vertical; rows 1 − 9/25 = 16/25 and 16/25 < 20/25 = 4/5. Highlight the small gap (circle above curve) in red, zoom inset ok.
  - L4: shade the red slivers where the radius-1 circle sticks out of the lens near (±0.6, ±0.75); "nearest point ≠ peak".
- **sol1-table**:
  - L1: a point P on the top curve at height y (draw it around (0.6, 0.64) or any non-special spot).
  - L2: horizontal leg from the y-axis to P labelled x, with x² = 1 − y row.
  - L3: right triangle O–(x,0)–P, legs x and y, hypotenuse d; row d² = (1 − y) + y².
  - L4–L7: build a table (right panel), one row per line, while P steps along the curve to each height (step dot to dot, no smooth tween): y = 0 → 16/16 (tip), 1/4 → 13/16, 1/2 → 12/16 (highlight green, smallest), 3/4 → 13/16, 1 → 16/16 (peak). Write all d² as sixteenths so the symmetry shows (on L4 write "1 = 16/16").
  - L8: bracket showing rows mirror around y = 1/2.
  - L9: row y² − y + 1 = (y − 1/2)² + 3/4.
  - L10: underline (y − 1/2)² with "≥ 0", conclude d² ≥ 3/4.
  - L11: mark both touch points at height 1/2 on the top curve and their mirrors on the bottom curve (4 green dots).
  - L12: row r = √(3/4) — do NOT simplify on screen yet.
  - L13 (reveal): green circle radius √3/2 grows at O touching the 4 dots; Answer chip "C √3/2" with chime at end of line; light confetti optional.
- **sol2** (chapter "Solution 2: touch at one height"):
  - L1: circle x² + y² = r² at O (purple), equation row.
  - L2: x² → 1 − y substitution highlight (x² travels/replaced).
  - L3: row y² − y + (1 − r²) = 0.
  - L4: two mini-figures: too big circle crossing the top curve at TWO heights (two horizontal dashed lines marked), just-right circle touching at ONE height.
  - L5: row b² − 4ac = 0, with a = 1, b = −1, c = 1 − r² labelled.
  - L6: rows 1 − 4(1 − r²) = 0 → r² = 3/4.
  - L7: r = √3/2, touch height y = 1/2 marked; "Same answer!" pill.
  - L8: tip card "Circle just touches a curve → exactly one solution".
- **traps** (chapter "Common traps"): figure with the answer circle and ONE touch point (√2/2, 1/2).
  - L1: right triangle O–(√2/2, 0)–(√2/2, 1/2): vertical leg 1/2, horizontal leg √2/2, slanted side = radius.
  - L2: trap card A "1/2" (red border) + highlight the vertical leg red.
  - L3: trap card B "√2/2" + highlight the horizontal leg red.
  - L4: row (1/2)² + (√2/2)² = 1/4 + 1/2 = 3/4 → √3/2; slanted side green.
  - L5: trap card D "1": radius-1 dashed circle again with red poke-out slivers.
  - L6: trap card E "√5/2 > 1": a circle of diameter √5 ≈ 2.24 drawn next to the lens height bar "2" — taller than the lens.
- **variant** (chapter "Your turn: a taller lens"): new figure (variant mapping above), curves y = x² − 2 and y = 2 − x² labelled, tips (±√2, 0) and peak (0, 2) marked. "radius = ?" pill. No circle drawn.
- **try2**: pause card, `<Countdown seconds={5}>`, variant figure visible.
- **variant-answer** (chapter "Taller lens: the answer"):
  - L1: point P on the top curve, row x² = 2 − y.
  - L2: row d² = 2 − y + y².
  - L3: row (y − 1/2)² + 7/4.
  - L4: touch dots at height 1/2; dashed line O→peak labelled 2 (farther).
  - L5: green circle radius √7/2 grows; Answer chip "√7/2" with chime at end of line.
- **recap** (chapter "Recap"): L1 card "Balanced region, no dents → biggest circle in the middle" with the original lens + answer circle; L2 card "radius = SHORTEST distance to the curve" with the radius drawn to a touch point (not the peak); L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`ThumbFrame`)
- Chip "AMC 10 Practice". Hook "Think It's 1?" (96 px, "1?" in red #ef4343). Title is "Biggest Circle Between Two Parabolas | AMC 10 Geometry": no shared key word.
- Figure: the lens (both parabolas, shaded) big on the right, with the radius-1 circle in red dashes visibly poking out through the sides (red slivers) and a red "1" radius line to the peak. Never show √3/2 or the green answer circle.
