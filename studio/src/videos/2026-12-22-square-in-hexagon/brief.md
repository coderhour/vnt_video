# Builder brief: 2026-12-22-square-in-hexagon

Question `amc_practice_amc10_mock_test_template:c2-029` (AMC 10, level 5). Answer **B, 3 − √3** (verify.py passes; LP brute force over every tilt and position).
Largest square inside a regular hexagon with side 1. Hexagon lying flat (top/bottom sides level), square upright and centred,
half side h: its corners touch the four slanted sides; 30-60-90 triangle with legs h (long) and 1 − h (short) at the hexagon's
right corner → h = √3(1 − h) → 2h = 2√3/(√3+1) = 3 − √3. Solution 2: width at height y is 2 − 2y/√3; s = 2 − s/√3.
Hook: **trap-first** as assigned ("The tempting answer is root three, the hexagon's height. It's wrong!").
Not a duplicate: no existing video or 2026-12-22 sibling has a square inside a hexagon (checked `videos/*/meta.json` prompts,
`2026-12-15-hexagon-corner-hug`, `2026-11-30-turned-hexagon-overlap`, `2026-12-01-largest-square-in-cube`).
60 narration lines. `tilt.json` (written by verify.py) = [tilt degrees, biggest side] for 0..30°, for the sol1-tilt graph.

## Packaging
- Title: **"How Big a Square Fits in a Hexagon? | AMC 10 Geometry"** (53 chars). Beat "Largest Square That Fits in a Hexagon" because the
  question form is the puzzle itself and leaves the trap to the thumb; "largest square" is in description line 1 for search.
- **Thumb hook: "Think It's √3?"** (96 px, "√3" in red `#ef4343`). Shares no word with the title.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 10 Practice". Hook "Think It's √3?".
- Figure, big: the flat hexagon (dark outline, light fill) with a RED dashed square of side √3 centred in it (its top and bottom edges lie on the
  hexagon's top/bottom sides, its four corners poke out left and right well past the slanted sides; shade the four poking-out corner bits red),
  plus a vertical double arrow from the bottom side to the top side labelled "√3". No green square, no 3 − √3, no choices.

## Figure coordinates (screen px, y down; 1 unit = 300 px; checked)
Hexagon centre O = (500, 480). Maths (x, y) → screen (500 + 300x, 480 − 300y).
- Corners: R (800, 480), UR (650, 220.2), UL (350, 220.2), L (200, 480), LL (350, 739.8), LR (650, 739.8).
- Middle line (long diagonal) L–R: y = 480. Top side y = 220.2, bottom side y = 739.8 (height √3 = 519.6 px).
- **Answer square** (half side h = 0.6340 → 190.2 px): corners (309.8, 289.8), (690.2, 289.8), (690.2, 670.2), (309.8, 670.2).
  Its corners lie exactly on the slanted sides. Gap to the top side = 69.6 px (visible "still room").
- 30-60-90 triangle (sol1): top-right corner P (690.2, 289.8), foot F (690.2, 480), hexagon corner R (800, 480).
  FR = 109.8 px (1 − h), PF = 190.2 px (h), angle at R = 60° (arc + "60°"), right-angle mark at F. Full 120° corner at R between R–UR and R–LR.
- Trap squares (all centred, upright): A √3/2 → half 129.9 px: (370.1, 350.1)–(629.9, 609.9) (fits, visibly small).
  C √2 → half 212.1: (287.9, 267.9)–(712.1, 692.1), corners poke ~35 px past the slanted sides; circumcircle r = 300 px through the six corners.
  D 2√3 − 2 → half 219.6: (280.4, 260.4)–(719.6, 699.6), corners poke out. E √3 → half 259.8: (240.2, 220.2)–(759.8, 739.8): top edge 520 px
  long on a top side only 300 px long.
- Figure stays left (x 200–800); equation rows on the right panel x ≥ 900, ending before 1880. Stage above y ≈ 860.
- Variant triangle (side 2, same 300 px/unit): B (200, 780), C (800, 780), A (500, 260.4). Square s = 0.9282 → 278.5 px on the base:
  (360.8, 501.5)–(639.2, 780). Width at height y: from 600 px at the base to 0 at A.

## Global rules
- Never show 3 − √3, "2√3/(√3+1)" or highlight choice B before sol1-solve line 7 ("…three minus root three. That's choice B!").
- No size readout or number on the square while it grows (sol1-grow line 2): it would pass through √3/2 (choice A). Grow smoothly from small
  to exactly the touching size, never past it (no invalid state).
- Tilt graph values only in sol1-tilt (after the reveal). Never show 4√3 − 6 (variant) before variant-answer line 5.
- Trap squares that don't fit are red, dashed, with the poking-out bits shaded red; the answer square is green `#21c45d`.
- Every spoken expression on screen at that moment (KaTeX, `\dfrac`, ≥ 48 px). Captions: optionally map "root three" → "√3" etc. via `captions`.

## Scenes
**intro** (≤ 8 s). Hexagon from frame 0. L1: red dashed √3 square pops in centred + vertical arrow bottom→top labelled "√3"; a "√3 ?" red chip.
L2: shade the four poking-out corner bits red and wobble them; then the red square fades to a ghost and a "?" appears in the middle.

**question**. Question card on the right: "Regular hexagon, side length 1. Side of the largest square that fits inside?" + choices row
A √3/2, B 3 − √3, C √2, D 2√3 − 2, E √3 (neutral; light up each choice as it is read on L3–L4). L1: label one side "1". L5 name line.

**asked**. L1: label all six sides "1" and one corner "120°" (arc), maybe all six arcs. L2: chips "inside (touching OK)" and "goal: largest side".

**try1** pause card, `<Countdown seconds={5}>`, question + hexagon visible.

**sol1-grow** (chapter "Solution 1: a 30-60-90 triangle"). L1: hexagon flat, top/bottom sides highlighted level. L2: a small green square at O grows
(eased) to the touching size, reaching it at the start of L3. L3: four corner contact dots pulse; the gap above/below gets a small bracket "room".
L4: draw the six equilateral triangles (spokes from O to every corner, faint), label O–R "1".

**sol1-triangle**. L1: label half side "h" twice (O to the square's right side along the middle line, and up the side), P marked.
L2: drop P→F (dashed), right-angle mark at F, label PF "h". L3: FR highlighted, label "1 − h" (OR = 1 minus OF = h). L4: middle line glows as a
mirror; 120° arc at R splits into two 60° arcs. L5: the small triangle P-F-R filled, tag "30-60-90". L6: legs coloured: PF "long = h", FR "short = 1 − h";
row `\text{long} = \sqrt3 \times \text{short}`. L7: row `h = \sqrt3\,(1 - h)`.

**sol1-solve** (right panel rows, one per line). L1 `h = \sqrt3 - \sqrt3\,h`. L2 `h + \sqrt3\,h = \sqrt3`. L3 `h(\sqrt3 + 1) = \sqrt3`, then
`h = \dfrac{\sqrt3}{\sqrt3+1}`. L4 `2h = \dfrac{2\sqrt3}{\sqrt3+1}`. L5 `\dfrac{2\sqrt3}{\sqrt3+1}\cdot\dfrac{\sqrt3-1}{\sqrt3-1}`.
L6 bottom `(\sqrt3+1)(\sqrt3-1) = 3 - 1 = 2`, top `2\sqrt3(\sqrt3-1) = 6 - 2\sqrt3`. L7 `\dfrac{6-2\sqrt3}{2} = 3 - \sqrt3` boxed green, choice B lights,
chime at the END of L7.

**sol1-tilt**. L1: small hexagon + the green square starts to rotate. L2: graph on the right: x = tilt 0°–30°, y = biggest side, from `tilt.json`
(y axis 1.20–1.28 is fine; a dashed level line labelled "3 − √3" at the top); a cursor sweeps 0→15→30 while the mini square (centred, side from the
data) rotates in sync; the curve dips in the middle. Axis tick labels: only "0°", "15°", "30°" (no decimals on the y axis; label the axis "biggest side").
Rotate the square counterclockwise as seen on screen. L3: at 30°, two of the square's sides are parallel to hexagon sides R–UR and L–LL:
highlight that pair (and the matching square sides); the square is the same size as the 0° one (its corners touch the other four sides). L4: back to 0°, shift the square right ~15 px: its right corners poke out, shaded red; then slide back.

**sol2** (chapter "Solution 2: the shrinking width"). L1: horizontal chords across the hexagon at several heights (like a ladder).
L2: middle chord L–R labelled "2", top side labelled "1". L3: at height y (pick y = 0.4 → screen y = 360), the chord's right end sits in from
the corner's x by y/√3 (= 69.3 px): small 30-60-90 triangle with vertical leg "y" and horizontal leg "y/√3" at R. L4: row
`\text{width}(y) = 2 - \dfrac{2y}{\sqrt3}`. L5: an upright square of side s, top edge at height s/2 (bracket "s/2"), its top edge laid along the
chord at that height. L6 `s = 2 - \dfrac{s}{\sqrt3}` (note on screen: `\tfrac{2}{\sqrt3}\cdot\tfrac{s}{2} = \tfrac{s}{\sqrt3}`). L7 `\sqrt3\,s = 2\sqrt3 - s`.
L8 `s(\sqrt3+1) = 2\sqrt3` with the earlier `\dfrac{2\sqrt3}{\sqrt3+1}` echoed. L9 `s = 3 - \sqrt3` (green). L10: tip card "Shape narrows steadily → width at each height".

**traps** (chapter "Common traps"). Each trap: its choice chip red + its square on the hexagon.
L1–L2 E: √3 square (coords above), height arrow "√3"; top edge "√3" vs hexagon top "1", poking corners red.
L3 A: √3/2 square inside, then the green answer square grows around it ("room to grow").
L4–L5 C: draw the circumcircle (r = 1) through the six corners, √2 square with corners on it; shade the four circle-bulge slivers between
hexagon sides and circle, the square's corners sit in them, red.
L6–L7 D: row `\dfrac{2\sqrt3}{\sqrt3+1} \ne 2\sqrt3 - 2` (red ≠), then the D square: corners poke out (red). No decimals on screen.

**variant** (chapter "Your turn: a variant"). Triangle side 2 (label "2"), a "?" square sitting on the base (outline only, size not exact: draw it at the
true size is fine as long as no number shows). L2: "sits on the bottom side" tag.

**try2** pause card, `<Countdown seconds={5}>`, triangle visible.

**variant-answer**. L1: base labelled "2"; at the square's top height, small 30-60-90 at each base corner with legs "y" and "y/√3".
L2: square on the base, top edge at height s; row `s = 2 - \dfrac{2s}{\sqrt3}`. L3 rows `\sqrt3\,s = 2\sqrt3 - 2s` then `s(2+\sqrt3) = 2\sqrt3`.
L4 `\dfrac{2\sqrt3}{2+\sqrt3}\cdot\dfrac{2-\sqrt3}{2-\sqrt3}`, bottom `4 - 3 = 1`. L5 `s = 4\sqrt3 - 6` boxed green, chime at the end.

**recap** (chapter "Recap"). Card 1: hexagon + green square + contact dots: "Most balanced spot → grow until the corners touch".
Card 2: the 30-60-90 triangle and the width ladder side by side: "one equation". L3: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
