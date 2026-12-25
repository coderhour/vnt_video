# Builder brief: 2026-12-24-triangle-outside-inside-band

Question `amc_practice_amc10_geometry_template:c2-021` (AMC 10, level 4): area of all points at most 1 unit from the sides of a
5-12-13 right triangle. Answer **105/2 + π = choice C** (A 30+π · B 45+π · C 105/2+π · D 60+π · E 75+π).
Variant: 9-12-15, distance 1 → **66 + π**. Checks: `verify.py` (grid brute force from the definition, exact pieces, corners, traps, variant).
Hook pattern: **which is bigger / guess first** (pays off in sol1-total L1). Sign-off: `SignOff text="Now go try the variant again without me!"`.
59 lines. Line numbers below are 0-based.

Closest existing videos: `2026-12-14-coin-band-triangle` (outside only, 3-4-5), `2026-11-17-coin-inside-triangle` (path length on the
smaller triangle). Neither is the same problem: here both sides count and the hole's AREA is the crux.

Title + thumb-hook pairs considered:
1. **"5-12-13 Triangle: Which Band Is Bigger? | AMC 10 Geometry" + "Outside or Inside?"** (chosen)
2. "Think It's 60 + π? Look Inside! | AMC 10 Geometry" + "Don't Fill It!"
3. "Every Point Within 1 of a Triangle | AMC 10 Geometry" + "Spot the Hole"
4. "Half the Size, Half the Area? | AMC 10 Triangle Area" + "Not 45 + π!"
5. "Two Strips, One Triangle: Total Area? | AMC 10 Geometry" + "Same Width?"
#1 beats #2: the viewer can guess without reading a formula, and it doesn't give away that the middle is missing.

## Global conventions
- **Main figure** (same place in every scene unless stated), maths coordinates with y up, 70 px per unit, origin (right angle) at px
  (150, 740): px = (150 + 70x, 740 − 70y). Triangle (0,0), (12,0), (0,5) → px (150,740), (990,740), (150,390). With the outside
  strip it spans x 80–1060, y 320–810. To scale; right-angle mark at (0,0), ~22 px. Right panel x 1120–1860 for equations.
- Side labels ≥ 48 px. No strips shown: 12 under the bottom side, 5 left of the vertical side, 13 above the hypotenuse's middle, off
  the line. Once strips are drawn (from sol1-outside), put 5, 12 and 13 inside their rectangles.
- Colors: outside strip = purple #7b61ff at ~30% fill; inside strip = amber #f5a524 at ~35%; hole = white with a dashed #333 edge;
  triangle outline #333, 5 px. Red #ef4343 only for traps and "too far"; success #21c45d only for the answer.
- **Outside strip pieces**: rectangles, corners in order: bottom (0,0),(12,0),(12,−1),(0,−1); left (0,0),(0,5),(−1,5),(−1,0);
  hypotenuse (12,0),(0,5),(5/13, 5+12/13),(12+5/13, 12/13). Slices of radius 1, angles counter-clockwise from +x:
  at (0,0) 180°→270° (90°); at (12,0) −90°→67.38° (157.38°); at (0,5) 67.38°→180° (112.62°). They sum to 360°.
- **Hole**: (1,1), (7,1), (1,3.5) → px (220,670), (640,670), (220,495); legs 6 and 2.5, hypotenuse 6.5. It shares the
  right angle's direction, and it is NOT centered in the triangle: draw it at these coordinates, never by scaling about the centroid.
- **Middle point** (incenter) M = (2,2) → px (290,600). Feet: (2,0), (0,2), (2+10/13, 2+24/13) ≈ (2.77, 3.85). M is 1 from each hole side
  (feet (2,1), (1,2), (2+5/13, 2+12/13) ≈ (2.38, 2.92)).
- KaTeX: `\dfrac`, digits ≥ 48 px, one idea per row, rows end before x 1880. Stage above y 860.

### Never show X before line Y
- The full strips, rounded corners or the hole: not in intro, question, asked or try1. (Intro shows strip fragments only.) First
  rounded corner: sol1-outside L3. The hole: sol1-middle L4 at the earliest (as a "?" spot), its exact triangle on sol1-hole L0.
- 7.5: sol1-hole L4. 22.5: sol1-total L0. 52.5 + π: sol1-total L2. Choice C highlight: sol1-total L3.
- "r = 2": sol1-middle L3 (label the point's distances "r" before that).
- Sol 2 coordinates 7 and 3.5: sol2-corners L1 and L3; legs 6 and 2.5: sol2-area L0.
- Variant: 36 + π, r = 3, 2/3, 24, 66 + π each only on their variant-ans line.

## Scenes
**intro** (chapter "The question", ≤ 8–9 s, figure from frame 0): the plain triangle at main position, and along the MIDDLE part of
the hypotenuse only (from (9, 1.25) to (3, 3.75)) a purple strip fragment outside and an amber one inside, each 1 unit wide, their
ends faded so no corner or hole is hinted at. L0: purple glows on "Outside", amber on "inside"; right panel "Outside" vs "Inside" as two big
cards with a "?" between. L1: a "1" width tick across each fragment.

**question**: fragments gone. Question card right (must be up by ~8–10 s): "A right triangle has sides 5, 12 and 13. A point is *close* if it is
at most 1 unit from some point on the triangle's three sides. What is the area of the set of all close points?" L0: 5, 12, 13
light as read. L1: mark "at most 1 unit". L2: mark "area". L3–L4: choices row, each lights as read (A, B, C, then D, E). L5: name line.

**asked**: L0: purple dot at (8, −0.5) with a 0.5 tick up to the bottom side, green ✓. L1: amber dot at (5, 0.5) with a 0.5 tick down
to the bottom side, ✓. Nothing else shaded.

**try1**: `<Countdown seconds={5}>`, question card, triangle and choices visible.

**sol1-outside** (chapter "Solution 1: two strips"): L0: each side slides outward leaving a purple rectangle, one after another, width
tick "1". L1: labels 5, 12, 13 light in the rectangles as said; panel `5 + 12 + 13 = 30`. L2: the three corner gaps pulse with
"?". L3: at the (12,0) corner draw a radius-1 arm from the corner, then the slice; then fill the other two slices.

**sol1-corners**: L0: a small walker dot goes counter-clockwise along the sides: (0,0) → (12,0) → (0,5) → (0,0). Its arm is a 1-unit segment
pointing outward (to the walker's RIGHT), perpendicular to the side. L1: at (12,0) the walker stops and the arm turns
157.38°, painting that slice; then (0,5) and, at the end of the lap, (0,0). L2: the three slices (keep their orientation, translate only) fly to the
right panel and lock into one full circle, radius ~110 px, center (1480, 420). L3: "π × 1² = π" under it; row `30 + π` in
purple with tag "outside strip".

**sol1-middle**: purple strip dims to ~12%; the triangle's interior turns light grey. L0: `½ × 12 × 5 = 30`. L1: M appears with three equal
dashed perpendiculars to its feet (right-angle ticks). L2: segments from M to the three corners; three triangles tinted differently (tag bases
5, 12, 13; each height "r"). L3: rows `½·r·(5+12+13) = 30`, `15r = 30`, `r = 2`. L4: distance labels become "2", red "2 > 1: too
far", and M's spot gets a "hole?" pulse.

**sol1-hole**: L0: each side slides IN by 1 unit (amber sweeps behind it), the three lines trim to the hole; interior goes white with a dashed edge.
L1: parallel marks (>, >>, >>>) on matching side pairs. L2: from M, segment 2 to an old side beside segment 1 to the parallel new side, for all
three; M is the one center of both. L3: panel "1 is half of 2" → `each length × ½`; label 12→6, 5→2.5 ONLY as "×½" (the numbers 6 and 2.5
stay for solution 2). L4: `½ × ½ = ¼`, `30 ÷ 4 = 7.5`, "7.5" also written in the hole.

**sol1-total**: L0: amber strip glows, `30 − 7.5 = 22.5`. L1: two bars to scale: outside `30 + π ≈ 33.1`, inside `22.5`, purple bar
crowned (the ≈ value is on-screen only). L2: `30 + π + 22.5 = 52.5 + π`, both strips shown at full color. L3: `52.5 = 105/2`, then the
answer chip "C  105/2 + π" (success green, chime at the END of the line). The one strong motion beat is here.

**sol2-rule** (chapter "Solution 2: the hole's corners"): triangle with the hole only as a faint dashed outline, no strip fill.
L1: sample point P = (4, 2) (deliberately not M: its distances are 4, 2 and 16/13 ≈ 1.23): perpendicular x to the LEFT side (length 5),
y to the BOTTOM side (length 12), d to the hypotenuse (foot (4+80/169, 2+192/169) ≈ (4.47, 3.14)). L2: segments P to corners, three tinted triangles, row
`½·5x + ½·12y + ½·13d = 30`. L3: row `5x + 12y + 13d = 60`, boxed; stays for the next scene. Color x, y, d consistently.

**sol2-corners**: L0: the three hole corners light up; each hole side tagged "1 away". L1: corner (7,1): `5x + 12(1) + 13(1) = 60`,
`5x = 35`, `x = 7`. L2: corner (1,3.5), the TOP one: `5(1) + 12y + 13(1) = 60`, `12y = 42`. L3: `y = 3.5`. Write the found coordinate next to its corner.

**sol2-area**: L0: corner (1,1) marked; `7 − 1 = 6` on the bottom leg, `3.5 − 1 = 2.5` on the left leg. L1: `½ × 6 × 2.5 = 7.5`, green
✓ "same hole". L2: two small cards: "corners = check", "shrinking = speed".

**traps** (chapter "Common traps"): four red-bordered cards, a mini figure (20 px per unit) and a sum on each, one per line:
- L0: A `30 + π`: only the purple strip; whole triangle white and crossed out.
- L1: B `60 − 15 + π = 45 + π`: hole tagged "15" struck red, "7.5" beside it, and `½ × ½ = ¼`.
- L2: D `30 + 30 + π = 60 + π`: triangle filled solid, the middle pulses red "too far".
- L3: E `75 + π > 60 + π`: the same filled shape with "even filled in: 60 + π". On-screen note: "60 + 15: added instead of cut".

**variant** (chapter "Your turn: a variant"): triangle (0,0), (12,0), (0,9), 45 px per unit, origin px (170, 740); spans y 290–785. Labels 9
(left), 12 (bottom), 15 (hypotenuse). L1: "at most 1 unit" and "area = ?".

**try2**: `<Countdown seconds={5}>`, variant still visible, no strips.

**variant-ans**: L0: purple strip, `9 + 12 + 15 = 36` → `36 + π`. L1: `½ × 12 × 9 = 54`; `½·r·36 = 54`, `18r = 54`, `r = 3`; middle point (3,3).
L2: hole (1,1), (9,1), (1,7); at (3,3) segments 3 and 2; `2/3`. L3: `2/3 × 2/3 = 4/9`, `4/9 × 54 = 24`. L4: `54 − 24 = 30`,
`36 + π + 30 = 66 + π` (green, chime at end).

**recap** (chapter "Recap"): main figure, both strips. L0: purple glows, card "perimeter × width + full circle (radius = width)". L1: amber strip and white hole, card
"− smaller copy". L2: `<SignOff start={at('recap scene', 2, 0.1)} text="Now go try the variant again without me!" />` (pass the scene object).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook "Outside or Inside?" at 96 px in two lines, "Outside" purple, "or Inside?" amber (darken it if contrast is weak).
Figure: the triangle, big (~46 px per unit), both full strips in their colors, strong fills (~70%), white hole, bold outline. No numbers, no answer, no choices, no caption.
