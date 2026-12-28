# Build brief: 2026-12-28-opposite-sides-48-and-14

Question `amc_practice_amc10_geometry_template:c1-480` (AMC 10, level 4). Answer **C = 25** (index 2). Variant (AB = 30, CD = 16) answer **radius 17**.
Parent: `2026-12-24-perpendicular-diagonals-slide-arc` (reuse its Composition: circle figure, slide, fold, panels).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>` with question and figure visible, chime at the END of each reveal line
(`sol1-finish` L5, `variant-answer` L4). The bank has no figure. App-first (`"mp4": "pending"`). Replace `CHAPTERS` in meta.json after tts.py.

Prompt (verbatim): "Quadrilateral \(ABCD\) is inscribed in a circle, and its diagonals \(\overline{AC}\) and \(\overline{BD}\) are perpendicular. If \(AB = 48\) and \(CD = 14\), what is the radius of the circle?"
Choices: A \(7\), B \(24\), C \(25\), D \(31\), E \(50\).

## What differs from the parent
- Parent: radius 13 and CD = 10 given, find AB = 24. Here both sides are given and the RADIUS is asked: diameter 50, then halve.
- Every parent number goes: no 13, 26, 10, 12, 69, 576, 676, 776; no "radius 13" label or chip; the "?" sits on the radius, not on AB.
- 24 is a WRONG choice here (B). Never colour it green. All trap cards are new. Sol 2 ends with (7, 24, 25) x 2.
- Variant is new (30, 16 -> 17; the parent's was 16, 12 -> 10). Intro asks a question instead of naming a trap.

## Main figure (screen px, y DOWN; to scale)
Circle O (500, 455), R = 320 (12.8 px per unit). Maths angles (y up): A 200°, B 347.48°, C 87.48°, D 120°, E 20°. Compute points from the angles.
- A (199.3, 564.4), B (812.4, 524.4), C (514.1, 135.3), D (340.0, 177.9); diagonals cross at P (432.9, 246.0).
- E (800.7, 345.6) = far end of the diameter from A. M (505.8, 544.4) = midpoint of AB (traps only).
- AB passes 90 px below O: never draw it through O, and keep the O dot visible with AB. AC and BD also miss O.
- BC, DA, the diagonals and P's position are not given: no lengths or tick marks. Sides are 48, 38.3, 14, 32.1 (don't print the decimals).
- Arcs: CD = 32.52° (120 -> 87.48), AB = 147.48° (200 -> 347.48, through the bottom). Don't print these decimals.
- Colours: AB and its arc `#0cc281`, CD and its arc `#7b61ff`, diagonals grey, diameter AE `#333`, traps `#ef4343`.
- Vertex labels outside the circle (B and E to the right, x <= 880), O label below-right of its dot, P label left of its dot. "48" below AB,
  "14" outside CD. The unknown radius is a dashed segment from O to the rim at 250° with "?"; it crosses AB, so put "48" right of M, "?" above AB.
  Drop that segment once AE appears. Equations panel x 960-1880.

## Not on screen too early
- 50 as the diameter: not before `sol1-finish` L4 (L3 ends at 2500). 25 as the radius, or choice C green: not before L5. The neutral choice row may show them.
- E and AE: not before `sol1-slide` L3 / L5. "14" on EB in solution 2: not before `sol2-fold` L2.
- P label: not before `sol1-angles` L0. The right-angle mark at the crossing is given, so it is there from the start.
- Variant: E not before `variant-answer` L0; 34 not before L3; 17 not before L4.

## Scenes
- **intro**: figure complete from frame 0. L0 "48", "14" and the right-angle mark pulse as each is said. L1 the circle glows, dashed radius with "?".
- **question**: question card (KaTeX) by about 8 s, right panel. L0 four corner dots pop. L1 AC, then BD draw in, right-angle mark. L2 "48" on AB, "14" on CD, then "?" on the radius.
  L3-L4 choice pills as each is spoken. L5 name line, hold.
- **asked**: L0 chips "AB = 48", "CD = 14", "90° crossing" light up with their parts. L1 chip "radius = ?"; AB and CD glow with a gap between them.
- **try1**: pause card.
- **sol1-angles** (as parent): L0 P, triangle APD shaded. L1 90° at P, x at A (angle PAD), y at D (angle ADP), "x + y = 90°". L2 wedge from A onto arc CD (purple), wedge from D onto arc AB (green).
  L3 rule card "angle on the circle = ½ × its arc". L4 "½ arc AB + ½ arc CD = 90°". L5 "arc AB + arc CD = 180°", both arcs thick, "half the circle".
- **sol1-slide** (main motion beat, as parent): L0 arcs pulse apart. L1 copy of arc CD with its chord starts CLOCKWISE around O, faint ghost stays. L2 "14" travels with it.
  L3 rotation ends at exactly **100.00°**: C lands on B, D lands on E; label E. Rotate about O, never tween endpoints in straight lines. L4 one glowing arc A -> bottom -> E.
  L5 AE draws through O, "diameter"; no number.
- **sol1-finish**: L0 triangle ABE shaded, corner B pulses. L1 right-angle mark at B, legs 48 and 14, AE = "diameter". L2 "diameter² = 48² + 14²". L3 "= 2304 + 196 = 2500".
  L4 "50 × 50 = 2500", "diameter = 50". L5 AE splits at O into two equal halves, "radius = 50 ÷ 2 = 25", choice C green, chime, small confetti.
- **sol2-diameter**: reset to the original figure. L0 AE from A through O. L1 rule chip "diameter + third corner on the circle = 90°". L2 CE with a right-angle mark at C (between CA and CE), BE with one at B.
- **sol2-parallel**: L0 AC highlighted, right-angle marks at C and P. L1 parallel arrows on CE and BD, "CE ∥ BD".
- **sol2-fold**: L0 dashed fold line through O, (689.3, 197.0) to (310.7, 713.0) (maths angle 53.74°), 30 px past the rim. L1 "chord" tag (a line across the circle) on CE and BD, equal halves
  marked at the fold line, arrows C -> E and D -> B. L2 copy of CD reflects across the fold line onto EB (signed distance +d to -d), then "14" on EB.
  L3 triangle ABE: "48 = 2 × 24", "14 = 2 × 7". L4 small triangle (7, 24, 25) beside ABE, "× 2". L5 "diameter = 2 × 25", "radius = 25". L6 icons slide / fold.
- **traps**: one card at a time, pill red with a cross, figure on the left. L0 E 50: AE whole, then half of it marked "radius".
  L1 A and B together: "14 ÷ 2 = 7", "48 ÷ 2 = 24", half of CD and half of AB (A to M) thick red. L2 "half a side = radius only if the side is a diameter".
  L3 arcs AB and slid CD fill the half circle together; AB visibly misses O.
  L4 D 31: "(48 + 14) ÷ 2 = 31". L5 path A -> B -> E traced "48 + 14 = 62", then straight AE "50", "50 < 62".
- **variant**: same centre and R = 320 (320/17 px per unit). Angles A 200°, B 323.86°, C 61.86°, D 118° (E 20°):
  A (199.3, 564.4), B (758.4, 643.7), C (650.9, 172.8), D (349.8, 172.5), P (479.2, 321.7), E (800.7, 345.6). L1 "AB = 30", "CD = 16", dashed radius to 160° with "?". No E yet.
- **try2**: pause card with the variant figure and question.
- **variant-answer**: L0 slide arc CD clockwise by 98.00°. L1 triangle ABE, right angle at B, legs 30 and 16, AE = "diameter". L2 "30² + 16² = 900 + 256". L3 "= 1156 = 34 × 34".
  L4 "diameter = 34", then "radius = 17" green, chime.
- **recap**: L0 main figure, both arcs glow, "arc AB + arc CD = half the circle". L1 triangle ABE, "AB² + CD² = diameter²".
  L2 `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A 7: half of CD · B 24: half of AB (neither side is a diameter) · D 31: (48 + 14) ÷ 2, adds the legs instead of their squares · E 50: the diameter.

## Title / thumb
"Sides 48 and 14: How Big Is the Circle? | AMC 10 Geometry" + **"What's the Radius?"** ("Radius?" red): names the numbers, gives no method.
Runner-up "Two Sides Are Enough: Find the Radius | AMC 10 Geometry" + "How Big?" (hides the 90° crossing, so not quite true).
Thumb: `ThumbFrame`, chip "AMC 10 Practice". Main figure big on the right: circle, O dot, ABCD, diagonals, right-angle mark, "48" on AB, "14" on CD, dashed radius with "?".
No E, no diameter line, no 25 or 50, no choices. Check at 0.25 scale.

## As built (deviations)
- Circle centre is O (500, 470) (not 455): lowered 15 px so vertex labels clear the chapter pill; the C label sits 80 px right of C for the same reason.
- The question card and choices already show in `intro` from line 1 (visible by frame 240); `question` keeps them in place and highlights as spoken.
- sol1-angles has no separate "x = ½ arc CD" rows (the shaded wedges and colours carry it); sol2-fold shows a small (7, 24, 25) triangle in the panel.
- The intro / question / asked / try1 / thumb figure (`GQ`) and the variant figure (`GV`) are off scale on purpose (diagonals still perpendicular), so the radius
  can't be measured; sol1-angles eases the main figure to its true shape in the first 20 frames. The variant arc slides 70°.
