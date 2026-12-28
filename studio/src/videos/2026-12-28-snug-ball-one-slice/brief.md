# Build brief: 2026-12-28-snug-ball-one-slice

Question `amc_practice_amc10_mock_test_template:c4-096` (AMC 10, level 4). Answer **B = (√6 − √2)/2 ≈ 0.518** (index 1). Variant (base 10, height 12): **r = 10/3**.
Parent: `2026-12-25-ball-in-equal-edge-pyramid` (same pyramid and ball; its 3D view, slice, five-pyramid split, net and algebra rows can be reused).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`,
badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>` with the question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A pyramid has a square base, and all eight of its edges have length \(2\). A ball inside the pyramid touches the base and all four slanted faces. What is the radius of the ball?"
Choices: A \(\frac{\sqrt2}{3}\), B \(\frac{\sqrt6-\sqrt2}{2}\), C \(\frac{\sqrt3}{3}\), D \(\frac{\sqrt2}{2}\), E \(\frac{\sqrt6}{3}\).

## What differs from the parent (watch for leftovers)
- **Choices moved.** Parent: A √2/4, C √2/2, D √6/3, E 1. Here: A √2/3, C √3/3, D √2/2, E √6/3. There is no quarter-height, tetrahedron or "1" trap here.
- **Order swapped.** Solution 1 is the slice, solved by AREA (½ · r · perimeter), not by similar triangles. No tangent lengths, no √3 − 1 piece on the figure. Solution 2 is the five small pyramids.
- The height √2 comes from the slice (3 − 1 = 2), not from the square's diagonal. No diagonal 2√2 anywhere.
- Trap E is told in the slice (bottom missing from the perimeter), not with the net.
- Variant: 10 and 12 (parent: 6 and 4), solved in the slice. Intro: a guess, no gift box or ribbon. Sign-off "Happy solving!".

## Figures (y up; same scale in x and y; all checked in verify.py)
- **3D view** (orthographic, turned 25°, seen from 20° above): `X = x cos25° − y sin25°`, `Y = z cos20° + (x sin25° + y cos25°) sin20°`.
  Corners: front (−0.484, −0.455), right (1.329, −0.165), back (0.484, 0.455), left (−1.329, 0.165), top (0, 1.329). Ball: true circle, radius 0.518, center (0, 0.486).
  Solid: front–right, left–front, top–front, top–right, top–left. Dashed (hidden): right–back, back–left, top–back. Faces see-through. Don't letter the corners (A–E are choices).
  About 260 px per unit, origin (560, 700) px. The slice in this view: (−0.906, −0.145), (0.906, 0.145), top (0, 1.329).
- **Slice**: (−1, 0), (1, 0), top (0, 1.414); circle center (0, 0.518), radius 0.518; touching points (0, 0) and (±0.423, 0.816). The slanted touching point is 1 up from the
  bottom corner out of 1.732, so NOT the middle of the side. Slanted side √3, never 2. About 420 px per unit, origin (480, 800) px.
- **Side face**: equilateral, side 2; half of it: 1, √3, longest side 2.
- **Variant slice**: (±5, 0), top (0, 12), circle center (0, 3.333), radius 3.333, touching points (0, 0) and (±3.077, 4.615).
  Variant 3D (same projection): front (−2.418, −2.273), right (6.645, −0.827), back (2.418, 2.273), left (−6.645, 0.827), top (0, 11.276), ball center (0, 3.132), radius 3.333.

Colours: r and the ball green `#0cc281`; area and volume purple `#7b61ff`; perimeter and surface area warm orange; traps red `#ef4343`; correct `#21c45d`.

## Not on screen too early
- The radius is labelled `r` only until sol1-solve L5. Before that (√6 − √2)/2 appears only as an un-highlighted choice. No decimals (0.518, 0.37) anywhere in the video.
- Intro: no halfway tick and no ruler on the height; that would answer the guess. The halfway mark first appears at traps L3.
- √3 not before sol1-sides L3; height √2 not before sol1-sides L5; perimeter 2 + 2√3 not before sol1-solve L0; 4 + 4√3 not before sol2-solve L2.
- `area = ½ · r · perimeter` not before sol1-area L3; the volume formula not before sol2-split L3.
- Variant: no 13, 60, 36 or 10/3 before variant-a, each on its own line.

## Scenes
1. **intro**: 3D view with the ball from frame 0; a dot at the ball's center with a "?"; pills "halfway?" and "lower?".
2. **question**: card with the full prompt from the first frame, 3D view right. L0 base flashes, then all 8 edges trace, label 2 on a base edge and a leaning edge. L1 the five touching spots glow.
   L2 "radius = ?". L3 chips A, B. L4 chips C, D, E. L5 name line, calm.
3. **asked**: L0 one side face lifted out flat, three sides labelled 2. L1 pulse the floor, then the 4 side faces; radius segment `r`.
4. **try1**: pause, question and choices visible.
5. **sol1-slice**: L0 a plane cuts the 3D view through the top and two base-side midpoints. L1 center line of all four side faces, touching dots on them. L2 the two lines in the cut stay bright, the other
   two fade; cross-fade to the flat slice, circle with 3 touching dots. L3 center dot; radius `r` drawn in both the ball and the circle.
6. **sol1-sides**: L0 bottom labelled 2, linked to the 3D base edge. L1 slanted side pulses with "?"; the lifted-out side face beside it with its center line in the same colour (edge 2 is NOT this line).
   L2 that face cut in half: 1 and 2. L3 `2^2 - 1^2 = 4 - 1 = 3`, then `\sqrt3` on the face and on both slanted sides. L4 right half of the slice shaded: 1, √3, height "?". L5 `(\sqrt3)^2 - 1^2 = 3 - 1 = 2`, height `\sqrt2`.
7. **sol1-area**: L0 `\dfrac12 \cdot 2 \cdot \sqrt2 = \sqrt2`. L1 three segments from the circle's center to the corners, three tints. L2 three radii to the touching points, right-angle marks, `r` on each.
   L3 `\dfrac12 r \cdot 2 + \dfrac12 r \cdot \sqrt3 + \dfrac12 r \cdot \sqrt3` gathers into `\text{area} = \dfrac12 \cdot r \cdot \text{perimeter}`. The strong motion beat.
8. **sol1-solve**: L0 `2 + \sqrt3 + \sqrt3 = 2 + 2\sqrt3`. L1 `\dfrac12(2 + 2\sqrt3) = 1 + \sqrt3`, then `r(1 + \sqrt3) = \sqrt2`. L2 `r = \dfrac{\sqrt2}{1 + \sqrt3}`, choices small at the side, no match.
   L3 times `\dfrac{\sqrt3 - 1}{\sqrt3 - 1}`. L4 bottom `(\sqrt3 + 1)(\sqrt3 - 1) = 3 - 1 = 2` (show −√3 and +√3 cancelling), top `\sqrt2 \cdot \sqrt3 - \sqrt2 = \sqrt6 - \sqrt2`. L5 `r = \dfrac{\sqrt6 - \sqrt2}{2}`, B green, chime.
9. **sol2-split**: L0 3D view, segments from the ball's center to the 5 corners. L1 five pieces drift apart, five tints, count 1–5. L2 radius to a face with a right-angle mark, `height = r` on all five.
   L3 `\text{pyramid} = \dfrac13 \cdot \text{base area} \cdot \text{height}`. L4 pieces slide back; `\text{volume} = \dfrac13 \cdot r \cdot \text{surface area}`, small `\dfrac12 \cdot r \cdot \text{perimeter}` beside it as the flat twin.
10. **sol2-solve**: L0 slice inside the 3D view, height √2 shared; `2 \cdot 2 = 4`, `\dfrac13 \cdot 4 \cdot \sqrt2`. L1 one side face, base 2, height √3, `\dfrac12 \cdot 2 \cdot \sqrt3 = \sqrt3`. L2 net: square 4 and four √3 triangles, `4 + 4\sqrt3`.
    L3 `\dfrac13 \cdot r \cdot (4 + 4\sqrt3) = \dfrac13 \cdot 4\sqrt2`. L4 `4 + 4\sqrt3 = 4(1 + \sqrt3)`, strike 1/3 and 4 on BOTH sides, `r(1 + \sqrt3) = \sqrt2`.
    L5 the same row from Solution 1 lines up with it, then `r = \dfrac{\sqrt6 - \sqrt2}{2}`, B badge, chime. L6 chips "nice slice → Solution 1", "touches every face, no nice slice → Solution 2".
11. **traps** (red cards, each with the slice and the wrong circle to scale, resting on the floor unless noted):
    - A (L0–L1): `\dfrac13 \cdot \sqrt2 = \dfrac{\sqrt2}{3}`; L0 a small equilateral triangle with its circle, center one third up. L1 our slice (2, √3, √3), circle radius 0.471, visible gap to both slanted sides (0.073 units, about 31 px at 420 px per unit).
    - C (L2): a triangle with sides 2, 2, 2 and its circle, `r = \dfrac{\sqrt3}{3}`; then the slanted 2s crossed and replaced by √3.
    - D (L3–L5): L3 `\dfrac12 \cdot \sqrt2 = \dfrac{\sqrt2}{2}`, circle radius 0.707 centered at the halfway mark, its top exactly at the pyramid's top. L4 the parts outside the slanted sides turn red. L5 the true circle returns, its center below the halfway mark; pill "lower" from the intro gets a tick.
    - E (L6): `\sqrt2 = \dfrac12 \cdot r \cdot 2\sqrt3`, so `r = \dfrac{\sqrt2}{\sqrt3} = \dfrac{\sqrt6}{3}`; the bottom side is missing from the outline, then drops back in.
12. **variant-q**: new 3D view, base side 10, dashed vertical 12 to the square's center. 13. **try2**: pause, variant visible, "radius = ?".
14. **variant-a**: L0 slice, 5 and 12, `5^2 + 12^2 = 13^2`, slanted 13. L1 `\dfrac12 \cdot 10 \cdot 12 = 60`. L2 `10 + 13 + 13 = 36`. L3 `\dfrac12 \cdot r \cdot 36 = 18r = 60`, `r = \dfrac{60}{18} = \dfrac{10}{3}`, chime.
15. **recap**: L0 3D view, the plane cuts, ball becomes circle. L1 `\text{area} = \dfrac12 \cdot r \cdot \text{perimeter}` on the slice. L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`. The chapter must last >= 10 s.

## Title and Thumb
Title: "Snug Ball in a Pyramid: How Big Is It? | AMC 10 Geometry" (56).
Chip "AMC 10 Practice", hook **"Halfway or Lower?"** on two lines ("Lower?" red). Figure: the 3D view, big, green ball with a center dot and a "?", label 2 on one edge. No slice, no halfway tick, no √ values, no choices.

## As built (differences from the plan above)
- All five choices show with the card (question L0) and get a green ring as they are read; the asked and pause cards show them in one row. sol1-solve L0-L1 keeps the slice (2, √3, √3) at the right, then the choices in two rows. sol2-solve L5 shows the Solution 1 row next to the Solution 2 row.
- sol1-sides: the 3D base edge (small view) is replaced by the lifted-out face at L1. Traps: A first picture is an equilateral slice of the same height (center one third up); D shows a "halfway" label and a "lower ✓" pill.
- Everything that appears on a spoken word is keyed to words.json via `wf()`.
