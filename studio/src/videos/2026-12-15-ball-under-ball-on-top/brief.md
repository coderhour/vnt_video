# Builder brief: 2026-12-15-ball-under-ball-on-top

Question `amc_practice_amc10_geometry_template:c2-004` (AMC 10, level 5). Answer **8** (choice C, correct_index 2).
r = 2 (small radius), big-center level 6, low small center at height 2, top small center at height 10.
`verify.py` checks everything (3D bisection + exact steps + traps + variant). 58 lines. Hook pattern: real-world setup.
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4.

## Global rules
- Lines are 1-based. No "r = 2" anywhere before `sol1-low` L8; the small radius is "r" until then.
  No answer 8 before `sol1-high` L6 (the badge). Exceptions: the choice row 4/6/8/10/12 in `question`, and the hypotenuse
  label "2 + 6 = 8" from `sol1-high` L1 (a slanted length, not the answer; keep it on the slanted side, never on the T–L bracket).
- Never show **15** (variant answer) before `variant-answer` line 5; r = 3 not before `variant-answer` line 3.
- Thumb never shows 8.
- Side-view slice shows ONLY ball A (the one the slice passes through) + the two small balls. Do NOT draw the other two big
  balls in the slice (a true vertical slice through the axis and A only grazes B and C; drawing their projections would overlap
  the small balls and mislead).
- In the top view, draw the small balls as a single center dot (plus a faint r-circle at most); their disk overlaps the big
  disks in projection, which is correct (above / below) but reads as overlap, so keep it a dot.
- Math units → px: 1 unit = 50 px in the slice; keep everything above y ≈ 860.

## Figures (math units, all to scale, checked)
**Top view** (x right, y up on screen), center of the triangle O = (0,0):
A (6.93, 0), B (−3.46, 6), C (−3.46, −6); big disks radius 6 touch pairwise (sides 12). O→corner = 4√3 ≈ 6.93.
Suggested px: O at (560, 470), 1 unit = 32 px → A (782, 470), B (449, 278), C (449, 662), disks r 192 px. Right panel x > 1000 for rows.
Height of triangle: from A to midpoint M of BC = (−3.46, 0); |AM| = 6√3 ≈ 10.39; O is 2/3 of the way from A to M.

**Side slice** (x = horizontal distance from the axis, h = height): table h = 0, axis x = 0.
Big ball A center (6.93, 6) r 6; low small center L (0, 2) r 2; top small center T (0, 10) r 2.
|LA| = |TA| = 8 = 6 + 2 (both tangent, drawn honestly). Big ball's top at h = 12 = top ball's top (bonus line).
px: table line y = 800, axis x = 420, 1 unit = 50 px → A (766, 500) r 300; L (420, 700) r 100; T (420, 300) r 100; top h=12 at y = 200.
Lower right triangle: L (0,2) → (6.93, 2) → A (6.93, 6). Legs: horizontal √48, vertical 6 − r (= 4), hypotenuse 6 + r (= 8).
Upper right triangle: T (0,10) → (6.93, 10) → A (6.93, 6). Same legs. Equation rows go right of x ≈ 1150.

**3D establishing view** (intro, question, Thumb): oblique projection, top view rotated −20°, sx = 960 + 40·x′, sy = 760 − 40·h + 13·y′
→ A (1220, 489), B (912, 609, front), C (748, 462, back), low ball (960, 680), top ball (960, 360); big r ≈ 240 px, small ≈ 80 px.
Draw back to front (C, A, low, B, top). B sits in front of the low ball: draw B semi-transparent (or x-ray outline) so the hidden
low ball is visible. Table = a light ellipse/plane under all.

## Scenes
- **intro** (0:00, "The question"): 3D stack on screen from frame 0. L1: pulse the low ball ("hides in the middle"). L2: top ball
  drops into place; a dashed vertical between the two small centers with a "?" .
- **question**: full prompt card + the 3D figure by ~8 s. L2 label "radius 6" on a big ball. L4 highlight low ball, L5 top ball,
  L6 the dashed center-to-center segment, L7 choice row A 4 / B 6 / C 8 / D 10 / E 12 (`<Tex>`).
- **asked**: L1 two chips: "small radius = r (unknown)" and "goal: center to center" (cross out a faint top-to-bottom arrow).
  L2 rule card: two touching circles, center segment labeled "R + r".
- **try1**: pause card, `<Countdown seconds={5}>`, 3D figure stays visible.
- **sol1-top** ("Solution 1: a side-view right triangle"): morph to the top view. L2 label "all centers at height 6". L3 mark
  segment AB = 6 + 6 = 12. L4 draw triangle ABC, "side 12". L5 dot at O (small balls, above/below). L6–7 draw altitude AM,
  row "height² = 12² − 6² = 144 − 36 = 108". L8 tick marks: AO = 2/3 of AM. L9 row "(2/3)² = 4/9", "4/9 × 108 = 48", label AO² = 48.
- **sol1-low**: switch to the side slice (only ball A + low ball; the top ball faded or hidden). L2 "r" radius + height r of L.
  L3 vertical leg (A down to h = 2) labeled "6 − r". L4 horizontal leg labeled "√48" (or "²=48"). L5 hypotenuse LA labeled
  "6 + r" (through the touching point). L6 row (6 + r)² = 48 + (6 − r)². L7 expanded rows
  36 + 12r + r² = 48 + 36 − 12r + r², strike 36 and r² on BOTH sides (`\cancel` every one). L8 rows 12r = 48 − 12r → 24r = 48 → r = 2 (green).
- **sol1-high**: bring in the top ball. L1 hypotenuse TA labeled "2 + 6 = 8". L2 horizontal leg √48 again. L3 row
  "up-down² = 64 − 48 = 16", leg labeled 4. L4 height ruler: T at 6 + 4 = 10. L5 L at 2, same vertical line. L6 bracket T–L,
  "10 − 2 = 8", answer badge 8 (chime at END of line).
- **sol2** ("Solution 2: the mirror"): slice with BOTH triangles. L1 highlight both. L2 both hypotenuses "6 + r". L3 both
  horizontals same; flash the two vertical legs equal. L4 dashed mirror line at h = 6 (big-centers level), flip the lower triangle
  up onto the upper. L5 "4 + 4 = 8". L6 dashed line at h = 12 touching top of ball A and top of the top ball. L7 tip pill
  "Same-size balls, same neighbours → mirror".
- **traps** ("Common traps"): side slice + one red trap card per line, each showing the measured segment on the figure:
  A: "6 − 2 = 4" (L to the h = 6 level only); B: "10 − 4 = 6" (T down to the TOP of the low ball, h = 4);
  D: "10 − 0 = 10" (T down to the table; correct: L is at 2); E: "12 − 0 = 12" (table to the top of the top ball).
- **variant** ("Your turn: bigger balls"): same 3D figure, label "radius 9", "?" on the top small center's height above the table.
- **try2**: pause card 5 s, figure visible.
- **variant-answer** ("Bigger balls: the answer"): rows: L1 "18² − 9² = 324 − 81 = 243"; L2 "4/9 × 243 = 108";
  L3 "(9 + r)² = 108 + (9 − r)²"; L4 "36r = 108 → r = 3"; L5 "9 − 3 = 6" with mirror sketch; L6 "9 + 6 = 15" (green, chime at end).
  Optional small slice (scale R = 9: A (10.39, 9), L (0,3), T (0,15)).
- **recap**: L1 rule card (touching circles, "centers R + r apart"), L2 the right-triangle slice icon, L3
  `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb
ThumbFrame, chip "AMC 10 Practice", hook **"Think It's 10?"** ("10" in red; 10 = the tempting top-center height) — shares no
word with the title. Figure: the 3D stack big (three big balls, front one semi-transparent, low small ball visible in the
middle, top ball on top), dashed red segment between the two small centers with a "?". No 8, no captions, no choice row.
Title/thumb candidates considered: (1) "One Ball Under, One Ball On Top | AMC 10 3D Geometry" + "Think It's 10?" (chosen);
(2) "Three Balls of Radius 6: Find the Gap | AMC 10 Geometry" + "Center to Center?"; (3) "Think It's 10? Balls on a Table
| AMC 10 Geometry" + "How Far Apart?"; (4) "The Hidden Right Triangle in a Ball Stack | AMC 10 Geometry" + "Twin Balls?";
(5) "Two Small Balls, Three Big Ones | AMC 10 Geometry" + "Not 10!". (1) wins: the picture-in-words title reads alone in 31 chars
and leaves the trap number for the thumb; (2) is plainer and repeats "radius 6" the thumb can't show.
