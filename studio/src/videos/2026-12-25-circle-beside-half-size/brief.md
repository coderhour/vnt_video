# Builder brief: 2026-12-25-circle-beside-half-size

Question: `amc_practice_amc10_geometry_template:c1-997` (AMC 10, level 4)
Prompt: A circle lies above the x-axis and is tangent to it. It is also tangent to the inside of the circle x²+y²=36 and to the outside of the circle (x−3)²+y²=9, as shown. What is its radius?
Choices: A 2, B 9/4, C 12/5, D 8/3 (correct), E 3.
Core trick: triangle of centers O, M, P with sides 3, 6 − r, 3 + r and height r (two Pythagoras equations, or Heron with the constant perimeter 12).

Hook pattern: trap-first (as assigned). `verify.py` checks every number here and in the narration.
Closest existing video: 2026-12-22-circle-between-arcs (circle touching the PERPENDICULAR radius of a quarter circle; r² cancels at once, second solution is a halfway line). Here the circle touches the diameter line itself, so there are two unknowns, and solution 2 is Heron. Don't copy its scenes' look one to one.

## Global rules
- Don't show 8/3 as the answer, d = 2, P's coordinates or any OP/MP length before the line that finds it. The choice row may list 8/3 like every other choice, with no highlight before sol1-solve L8.
- The figure itself is to scale from frame 0 (the bank's figure is too); show no grid, ticks or measuring marks on it, so nobody reads r off the picture.
- d and r are lengths. The letters r, d stay letters on the figure until solved.
- Colours: big circle ink, smaller circle violet, shaded circle amber fill (light) with a dark amber outline, small triangle O–T–P green, wide triangle M–T–P violet tint, traps red.
- Fractions: `\dfrac`, digits ≥ 48 px. Figure labels ≥ 48 px. Stage above y ≈ 860. Decimals below may be on screen only, never spoken.
- Answer chimes at the END of the line that says the answer.

## Figure (maths coordinates, y up; same as the bank SVG)
- Axis: y = 0 from x = −6.8 to 6.8. Draw only the upper halves of the two given circles, as in the bank figure.
- Big: center O = (0, 0), radius 6. Smaller: center M = (3, 0), radius 3, from (0, 0) to (6, 0). It passes through O: the dot O lies on its left end.
- Shaded: center P = (−2, 8/3), radius 8/3. T = (−2, 0) is the foot on the axis.
- Touch points: T (axis); K = (−3.6, 4.8) (big circle; O, P, K are in line); J = (6/17, 24/17) ≈ (0.353, 1.412) (smaller circle; M, J, P are in line).
- Suggested scale: 90 px/unit for a full-width view (1080 × 540), 65 px/unit for a left-hand figure with rows on the right (780 × 390). Labels under the axis: O, M, 6; keep "d" between T and O and "3" between O and M on a bracket below the axis, with the point letters below that bracket.
- Triangles: O–T–P has legs 2, 8/3 and long side 10/3. M–T–P has legs 5, 8/3 and long side 17/3. Draw the true shapes; T is the shared foot, so the small triangle lies INSIDE the wide one. Pull them apart as two separate copies in the right panel when the voice names each, to avoid a tangle.

## Scenes (L0 = first line)
**intro** full-width figure from frame 0, no labels except a red "3?" in the shaded circle on L0 and "radius 3" on the smaller circle; "3?" is struck with a red ✗ at "wrong". L1: a "r = ?" replaces it.
**question** full prompt as a card (equations in KaTeX) beside the figure, up from the scene's first frame. L0: big circle glows, O and radius 6 drawn, x² + y² = 36 underlined. L1: smaller circle glows, center (3, 0) and radius 3, second equation underlined. L2: axis and touch T pulse. L3: K then J pulse; the goal underlines at "What is its radius". L4: calm. L5, L6: choices appear A–C, then D–E.
**asked** L0: three touch dots light up one by one (T, K, J) with chips "axis", "big circle", "smaller circle". L1: a radius of the shaded circle draws from P to its rim, labelled r (don't draw it to T, K or J yet).
**try1** Countdown 5, question, figure and choices visible.
**sol1-touch** figure left, "distance" rows right. L0: P dot and label. L1: segment PT = r, right-angle mark at T; row "P is r above the axis". L2: line O → P → K draws outward, K pulses. L3: OP and PK colour differently, PK = r; rows "OP + r = 6", "OP = 6 − r". L4: M dot; line M → J → P draws, MJ = 3 and JP = r; row "MP = 3 + r".
**sol1-tri** L0: PT is highlighted again; bracket T–O labelled d. L1: green triangle O–T–P fills, a copy moves right with d, r, 6 − r. L2: bracket O–M = 3 next to d, together "d + 3"; the wide triangle fills. L3: its copy gets d + 3, r, 3 + r. Keep both labelled copies for the next scene.
**sol1-solve** two small labelled triangles at the left, rows at the right (one idea per row, clear older rows as needed).
- L0: d² + r² = (6 − r)².
- L1: d² + r² = 36 − 12r + r², cancel r² on both sides, then 12r = 36 − d² (pin, green).
- L2: (d + 3)² + r² = (3 + r)².
- L3: d² + 6d + 9 + r² = 9 + 6r + r², strike 9 and r² on both sides, then d² + 6d = 6r.
- L4: "× 2": 2d² + 12d = 12r (pin, violet); both 12r glow; row 2d² + 12d = 36 − d².
- L5: 3d² + 12d = 36, then d² + 4d = 12.
- L6: d × (d + 4) = 12, then 2 × 6 = 12, d = 2, small note "d is a length, so d > 0" (the other root, −6, gives r = 0: no circle).
- L7: "d = 2" gets a tag "not the answer yet"; 12r = 36 − 2² = 32.
- L8: r = 32/12 = 8/3, answer badge "D · 8/3", chime, confetti.
**sol2** clean figure, only triangle O–M–P filled; no d anywhere. L0: sides 3, 6 − r, 3 + r. L1: "3 + (6 − r) + (3 + r) = 12", −r and +r struck. L2: chip "Heron's formula", "half the perimeter = 12 ÷ 2 = 6". L3: three rows: 6 − 3 = 3; 6 − (6 − r) = r; 6 − (3 + r) = 3 − r. L4: Area² = 6 · 3 · r · (3 − r) (each factor flies in from its row; the first 6 from the half perimeter), then = 18r(3 − r). L5: base OM = 3 thick, height PT = r dashed with a right angle (T lies on the base line extended left of O, so extend it dashed); Area = ½ · 3 · r = 3r/2. L6: Area² = 9r²/4; row 18r(3 − r) = 9r²/4. L7: "÷ 9r" → 2(3 − r) = r/4 (small note: r isn't 0); "× 4" → 8(3 − r) = r (pin). L8: 24 − 8r = r, 24 = 9r, r = 24/9 = 8/3 ✓, chime. L9: compare chips "perimeter has no r → Heron" / "otherwise → two right triangles".
**traps** one card at a time, choice letter + value in red. L0: the shaded circle redrawn with radius 3, center (0, 3), touching the axis at O and the big circle at (0, 6). L1: triangle O–M–P with legs 3 and 3: "MP² = 3² + 3² = 18", "needs (3 + 3)² = 36"; the overlap with the smaller circle glows red. L2: true figure, bracket d = 2; "d = 2, r = 8/3". L3: "guess d = 3 → 12r = 36 − 9 = 27 → r = 9/4". L4: "d² + 6d = 9 + 18 = 27", "6r = 6 × 9/4 = 13.5", ≠. L5: "8(3 − 12/5) = 8 × 3/5 = 24/5". L6: "24/5 = 2 × 12/5, but it should equal r"; figure with r = 2.4, center (−2.683, 2.4), still on the axis and inside the big circle; the gap to the smaller circle (0.77 units) marked red.
**variant** new figure, big circle the same, smaller circle center (4, 0), radius 2, from (2, 0) to (6, 0). Question text on screen. DON'T draw the true shaded circle here or in try2 (its radius 3 is easy to read, right above O): draw a dashed amber circle with "?" and the note "not to scale", e.g. center (−1.6, 2.7), radius 2.4.
**try2** Countdown 5, question visible.
**variant-answer** keep the sketch until L5. L0: "OM = 6 − 2 = 4", sides 4, 6 − r, 2 + r. L1: "4 + (6 − r) + (2 + r) = 12, half = 6"; 6 − 4 = 2, 6 − (6 − r) = r, 6 − (2 + r) = 4 − r. L2: Area² = 6 · 2 · r · (4 − r) = 12r(4 − r). L3: Area = ½ · 4 · r = 2r, Area² = 4r². L4: 12r(4 − r) = 4r², then 3(4 − r) = r. L5: 12 − 3r = r, 12 = 4r, r = 3, answer badge "3", chime. L6: the true figure: P = (0, 3), radius 3, touches O, (0, 6) and (2.4, 1.2); legs OP = 3 and OM = 4, MP = 5 = 2 + 3 ✓ ("OP = 6 − 3 = 3 = height, so P is straight above O").
**recap** L0: two mini pictures: inside touch "R − r", outside touch "R + r". L1: the main figure with triangle O–M–P, "3 + (6 − r) + (3 + r) = 12" with the r terms struck. L2: `<SignOff text="Now go try the variant again without me!" />`.

## Thumb
Hook "Same / size?" ("size?" in red), chip "AMC 10 Practice". Figure at about 48 px/unit: axis, big half circle, smaller half circle (violet, "3" inside, ≥ 64 px), shaded amber circle with a big red "3?" inside. No 8/3, no choices, no equations.

Title + thumb pairs considered:
1. "The Radius Isn't 3! Tangent Circles | AMC 10 Geometry" + "Same size?" (chosen: names the trap first and keeps the search words "tangent circles"; the runner-up has no trap)
2. "Three Touches, One Circle: How Big? | AMC 10 Geometry" + "Not 3!"
3. "Squeezed Beside a Circle: Not 3! | AMC 10 Geometry" + "Twins?"
4. "Think Both Circles Match? | AMC 10 Geometry" + "Not 3!"
5. "The r's That Cancel Out | AMC 10 Circles" + "How big?"

meta.json: replace the "CHAPTERS" line with the lines tts.py prints. App-first: `"mp4": "pending"`, no mp4 render.
