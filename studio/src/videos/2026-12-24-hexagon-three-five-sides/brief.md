# Builder brief: 2026-12-24-hexagon-three-five-sides

Question `amc_practice_amc10_geometry_template:c5-056` (AMC 10, level 4). Answer **C, 47√3/2** (index 2; verify.py solves it blind with a
circle-radius search, then checks both solutions). Variant (sides 2, 4, 2, 4, 2, 4) answer **13√3**. App-first: `"mp4": "pending"`, no mp4.
Replace the `CHAPTERS` line in meta.json with the tts.py chapter list. 60 narration lines: `narration.json` + `verify.py` are the contract
(reword only for TTS, list every reworded line, and move its `captions` key along with it). `at()` is 0-indexed; the L numbers below are 1-based.
Hook: **trap-first** (assigned; fits: choice D treats the hexagon as regular with the average side 4).
Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="Now go try the variant again without me!" />`.
Not a duplicate: checked every video's bank prompt. Nearest: `2026-12-01-snipped-triangle-hexagons` (counts equiangular hexagons),
`2026-12-15-swap-arcs-radius` (radius of a quadrilateral).

## Packaging
- Title: **"Sides 3, 5, 3, 5, 3, 5: What Area? | AMC 10 Hexagon Problem"**. Thumb hook: **"Think It's 24√3?"**.
- Beat the runner-up "Not a Regular Hexagon! | AMC 10 Geometry" + "3, 5, 3, 5…?" because the number pattern is the puzzle itself and the thumb
  names the trap. Others: "Hexagon in a Circle: Find the Area" + "Not Regular!"; "This Hexagon Hides a Triangle" + "Find 7?" (leaks a step);
  "The Average Side Trap" + "Is Every Side 4?".
- **Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook at 96 px, "24√3" in red `#ef4343`. Figure big: light circle, hexagon with a pale fill and dark
  outline, 3-sides purple, 5-sides green, all six side labels. No middle triangle, no big triangle, no answer, no choices.

## Figure (to scale, y down, screen px; same shape as the bank SVG, turned so that a 5-side is level at the bottom)
Corners counter-clockwise from bottom-left: P0…P5 (builder names only, NEVER on screen; the voice uses no letters).
Sides: P0P1 = 5, P1P2 = 3, P2P3 = 5, P3P4 = 3, P4P5 = 5, P5P0 = 3. All six angles are truly 120°.
- **MAIN** (80 px/unit), centre (535, 480), circle R 323.3 (x 212–858, y 157–803):
  P0 (335, 734), P1 (735, 734), P2 (855, 526.2), P3 (655, 179.8), P4 (415, 179.8), P5 (215, 526.2).
  Labels "5" sit between side and arc: (535, 769), (785, 335), (285, 335). Labels "3" sit outside the circle: (842, 657), (535, 125), (228, 657).
  Middle triangle: P0 P2 P4 (side 560 px = 7). Flaps: P0P1P2 (bottom), P2P3P4 (top right), P4P5P0 (left).
- **FLAP ZOOM** (108 px/unit; tween from MAIN, bottom line stays at y = 734; fade everything except the bottom flap):
  P0 (170, 734), P1 (710, 734), P2 (872, 453.4), foot F (872, 734). Right angle at F only.
  P1F = 162 px (3/2), FP2 = 280.6 px (3√3/2), P0F = 702 px (13/2), P0P2 = 756 px (7).
  Labels: "5" (440, 775), "3" left of P1P2 (750, 575), "3/2" (791, 785), "3√3/2" (945, 595), "60°" inside the small triangle by P1, "120°" inside the flap by P1.
- **SOL2** (66 px/unit), centre (535, 570): P0 (370, 779.6), P1 (700, 779.6), P2 (799, 608.1), P3 (634, 322.3), P4 (436, 322.3), P5 (271, 608.1).
  Big triangle: BL (172, 779.6), BR (898, 779.6), top T (535, 150.8). Small triangles: P1-BR-P2, P3-T-P4, P5-BL-P0 (each side 198 px = 3).
  Fade the circle out before the sides stretch (its bottom reaches y = 837).
- **VARIANT** (90 px/unit), centre (535, 570), R 275: corners (355, 777.8), (715, 777.8), (805, 622), (625, 310.2), (445, 310.2), (265, 622),
  sides 4, 2, 4, 2, 4, 2 in that order. Big triangle (175, 777.8), (895, 777.8), (535, 154.3).
Figure left (x < 980), rows and cards on the right panel x 1010–1880, stage above y ≈ 860. Labels and maths ≥ 48 px, `\dfrac`.

## Global rules
- Colours: 3-sides purple `#7b61ff`, 5-sides green `#0cc281`, middle triangle pale green fill, flaps pale purple fill, helper lines dashed grey,
  traps red `#ef4343`, correct `#21c45d`.
- Never show 94, 94√3/4 or 47√3/2 as a result before sol1-add (L2, L3). The choice row is the only exception. No choice is highlighted as right earlier.
- Before the first pause: no middle triangle, flaps, 120°, 7, or stretched sides.
- No length 7 on the middle triangle before sol1-middle L4 (use "?").
- Big triangle appears only from sol2-grow L3. Variant: no big triangle, 8 or 13√3 on variant / try2; 13√3 first on variant-answer L5.
- Stretching sides: each 5-side grows at both ends at once and stops exactly at T / BL / BR.

## Scenes
**intro** (≤ 8 s). MAIN figure with labels from frame 0. L1: on the right, a small regular hexagon, red dashed, side 4 (50 px/unit → 200 px, centre
(1430, 430)), "4" on each side, chip "24√3?". L2: red strike through the chip on "wrong".

**question**. Question card right, bank prompt verbatim, up by L1. L1 pulse the six corners on the circle. L2 pulse sides one by one as read, starting at
P1P2: 3, 5, 3, 5, 3, 5. L3 pale fill of the hexagon + "area = ?". L4–L5 choices light up neutrally as read:
A `\dfrac{45\sqrt3}{4}`, B `\dfrac{49\sqrt3}{4}`, C `\dfrac{47\sqrt3}{2}`, D `24\sqrt3`, E `47\sqrt3`. L6 name line, calm.

**asked**. L1: "short / long" pulse around the ring, corner dots glow. L2: chip "not regular"; a dashed cut line with "?" (not a real diagonal of the solution).

**try1**. `<Countdown seconds={5}>`, question and figure visible.

**sol1-join**. L1 draw P0→P2→P4→P0. L2 fill the middle, then the three flaps, small "×3". L3 trace P0→P1→P2 next to the chord P0P2, tag "3 and 5"; repeat faintly for the
other two. L4 colour the arcs over each side (short purple, long green) for each jump; row "short arc + long arc" three times with =. Then label each jump "120°" as `360° ÷ 3`.
L5 equal tick marks on the three chords, chip "equal arcs → equal chords", tag "equilateral".

**sol1-flap**. L1 spotlight the bottom flap; "5", "3", "?" at P1. L2 (still MAIN) rule card "angle on the circle = half its arc", the two rays from P1 to P0 and P2.
L3 flap's arc P0→P1→P2 faint "1/3"; the REST of the circle from P2 over the top to P0 thick orange, "2/3". L4 row `\tfrac23 \cdot 360° = 240°`, `240° ÷ 2 = 120°`, put 120° at P1.
L5 tween to FLAP ZOOM, dashed P1→F, dashed P2→F, row `180° − 120° = 60°`, right-angle mark at F; ghost the mirrored half (reflect P1P2F over P2F) so the
full equilateral triangle of side 3 is visible for a moment, then remove it. L6 labels 3, 3/2, 3√3/2; side note `3^2 - \left(\tfrac32\right)^2 = \tfrac{27}{4}`,
`\sqrt{\tfrac{27}{4}} = \tfrac{3\sqrt3}{2}`. L7 row `\dfrac12 \cdot 5 \cdot \dfrac{3\sqrt3}{2} = \dfrac{15\sqrt3}{4}`, tag it on the flap.

**sol1-middle** (FLAP ZOOM until L4, then tween back to MAIN). L1 outline right triangle P0-F-P2; P0P2 bold with "?"; flash that it is a side of the middle triangle.
L2 bracket P0F, row `5 + \dfrac32 = \dfrac{13}{2}`. L3 row `\left(\dfrac{13}{2}\right)^2 + \left(\dfrac{3\sqrt3}{2}\right)^2 = \dfrac{169}{4} + \dfrac{27}{4}`.
L4 `\dfrac{196}{4} = 49 = 7^2`, "?" becomes 7. L5 MAIN, rule card `\text{area} = \dfrac{\sqrt3}{4}\cdot \text{side}^2`, small note why: `\tfrac12 \cdot \text{side} \cdot \tfrac{\sqrt3}{2}\,\text{side}`.
L6 `\dfrac{\sqrt3}{4}\cdot 7^2 = \dfrac{49\sqrt3}{4}`, tag the middle triangle.

**sol1-add** (MAIN). L1 the three flaps pulse in turn, `3 \cdot \dfrac{15\sqrt3}{4} = \dfrac{45\sqrt3}{4}`. L2 `\dfrac{49\sqrt3}{4} + \dfrac{45\sqrt3}{4} = \dfrac{94\sqrt3}{4}`.
L3 boxed `\dfrac{47\sqrt3}{2}`, check on C, chime at the END of the line.

**sol2-grow** (SOL2). L1 clean hexagon + circle. L2 "120°" at all six corners, one after another; at one corner echo the orange 2/3 arc and "240° ÷ 2". L3 circle fades, the 5-sides stretch.
L4 small triangles fill; "60°" at P1 and P2 of the bottom-right one (`180° − 120°`). L5 third 60° at BR, "3" on all its sides; the other two copy it.

**sol2-subtract**. L1 60° at BL, BR, T; big outline bold. L2 bracket the bottom side in parts 3, 5, 3, row `3 + 5 + 3 = 11`. L3 rule card again, row `11^2 = 121`,
tag `\dfrac{121\sqrt3}{4}`. L4 `3^2 = 9`, `9 + 9 + 9 = 27` as each small triangle pulses. L5 small triangles drop away, `121 - 27 = 94`,
`\dfrac{94\sqrt3}{4} = \dfrac{47\sqrt3}{2}`, chime at the END. L6 tip card "all angles 120° → stretch the sides".

**traps** (chip row A–E; the current one turns red; MAIN figure).
L1 D: small regular hexagon side 4 (as in the intro) cut into 6 triangles, `(3+5) ÷ 2 = 4`, `6 \cdot \dfrac{\sqrt3}{4}\cdot 4^2 = 24\sqrt3`.
L2 "perimeter 24 = 24 ✓", then `24\sqrt3 - \dfrac{47\sqrt3}{2} = \dfrac{\sqrt3}{2}`. L3 A: only the flaps filled, middle hollow red "?", `3 \cdot \dfrac{15\sqrt3}{4}`.
L4 B: only the middle filled, flaps hollow, `\dfrac{49\sqrt3}{4}`. L5 E: `\dfrac12` struck out in red, `2 \cdot \dfrac{47\sqrt3}{2} = 47\sqrt3`.
L6 `47\sqrt3 \approx 81` vs the big triangle (SOL2 size) `\dfrac{121\sqrt3}{4} \approx 52`, with 81 > 52 in red.

**variant**. VARIANT figure with circle. L1 corners pulse. L2 sides pulse 2, 4, 2, 4, 2, 4 starting at the bottom-right short side; "area = ?".
Labels as in MAIN: "4" between side and arc, "2" outside the circle. **try2**: `<Countdown seconds={5}>`, figure and sides visible.

**variant-answer**. L1 stretch the 4-sides to the big triangle (circle fades). L2 `2 + 4 + 2 = 8`, `8^2 = 64`. L3 `2^2 = 4`, `4 + 4 + 4 = 12`.
L4 `64 - 12 = 52`, `\dfrac{52\sqrt3}{4}`. L5 `52 ÷ 4 = 13`, boxed `13\sqrt3`, chime at the END.

**recap**. L1 mini MAIN with the middle triangle drawn in, equal ticks. L2 two cards side by side: "cut and add" (middle + 3 flaps) and "grow and subtract"
(big triangle − 3 corners). L3 SignOff.
