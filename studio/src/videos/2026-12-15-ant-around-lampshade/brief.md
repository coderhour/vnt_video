# Builder brief: 2026-12-15-ant-around-lampshade

Question `amc_practice_amc10_mock_test_template:c2-121` (AMC 10, level 5). Answer **4√3 + 2π/3** (choice C, correct_index 2), about 9.02.
Lampshade = frustum: bottom radius 2, top radius 1, slant 2 (height √3). Full cone slant 4; unrolled = half ring, radii 4 and 2.
`verify.py` checks everything (3D brute-force polyline on the real surface, the unrolled construction, the squeeze, traps, variant).
60 lines. Hook pattern: real-world setup. Sign-off "Happy solving!".
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4.

Title: "Shortest Lap Around a Lampshade? | AMC 10 Cone Geometry". **Thumb hook: "Think It's 8?"** (no word shared with the title).
Pairs considered: (1) "An Ant Laps a Lampshade: Shortest Walk?" / "Not a Straight Line?" (2) "Why the Straight Line Fails Here" /
"Ant's Shortest Lap?" (3) **"Shortest Lap Around a Lampshade?" / "Think It's 8?"** (4) "Ant on a Cut Cone: Shortest Loop?" / "Unroll It?"
(5) "The Lampshade Ant Puzzle" / "Straight Line = 8?". (3) beat (1): it carries the search words "shortest", "lampshade", "cone"
inside 60 chars, and its thumb names the real trap (choice B) in 3 words.

## Global rules
- Lines are 1-based per scene.
- Never show the green "string" path (tangent–arc–tangent) before `sol1-wrap` L3. Never show 2√3, 60°, 2π/3 as results before
  their lines (L7, L8, L10 of `sol1-wrap`). The answer badge 4√3 + 2π/3 appears only at `sol1-wrap` L12 (the choice row in
  `question` is the one exception). The Thumb never shows the answer or the green path.
- The straight 8 line is always RED (trap) and always drawn through the hole.
- Variant: no flat (unrolled) picture in `variant` / `try2`; 8√2 never before `variant-answer` L5; answer badge at L7.
- No decimals on screen except sol2's number line positions (unlabelled ticks are fine; if you label, use the choice letters only).
- The hole (cut-off tip) is always drawn as a light grey dashed region labelled "hole (cut-off tip)", never filled like the shade.
- Keep the stage above y ≈ 860. Math ≥ 48 px; use `\dfrac{2\pi}{3}`.

## Figures (math units, all to scale, checked)
**Unrolled half ring** (y up on screen), apex O = (0,0): outer radius 4, inner radius 2, angles 0°..180°.
Start copies P = (4, 0), Q = (−4, 0). Tangent points T1 = (1, √3) at 60°, T2 = (−1, √3) at 120°.
px: O at (620, 720), 1 unit = 120 px → P (1100, 720), Q (140, 720), T1 (740, 512), T2 (500, 512); outer arc r = 480 px
(top at y = 240), inner arc r = 240 px (top at y = 480). Right panel x ≥ 1160 for equation rows.
Right triangle O–T1–P: right angle at T1 (OT1 ⟂ T1P), OP = 4 (hypotenuse), OT1 = 2, T1P = 2√3; angle at O = 60°, at P = 30°.
Mirror triangle O–T2–Q. Middle wedge 60°..120° = the wrap arc (radius 2, length 2π/3).
The straight segment P–Q runs along y = 0 THROUGH O (through the hole): it is the base line of the picture, so draw the
half-ring's two straight edges (the cut) as [2,4] and [−4,−2] on y = 0 in the shade colour, and the red 8 line on top of them
across the hole (so the red part inside |x| < 2 is clearly over the grey hole).

**3D lampshade** (oblique, seen slightly from above): bottom circle radius 2 at z = 0, top radius 1 at z = √3 ≈ 1.73.
px (scale 140/unit, ellipse squash 0.25): bottom ellipse centre (480, 700), rx 280, ry 70; top ellipse centre (480, 458), rx 140, ry 35;
side lines (200,700)→(340,458) and (760,700)→(620,458). Back half of the bottom ellipse dashed. Ant + start dot at the front
of the bottom rim (480, 770). Restored tip (sol1-unroll L2): apex at z = 2√3 ≈ 3.46 → (480, 215), dashed extension.
Path on the real shade from a development point (ρ, φ): angle around θ = 2φ (measured from the start, at the front),
radius ρ/2, height (4 − ρ)·√3/2. The answer path: climb to the top rim at θ = 120°, ride the rim to θ = 240° (back side, 1/3 of
the rim), climb down to the start at θ = 360°. Draw parts on the hidden back side dashed.

**Variant quarter ring**: radii 8 and 4, sector 90°, drawn symmetric (angles 45°..135°). O at (620, 820), 1 unit = 60 px →
ends E1 (959, 481), E2 (281, 481); outer r = 480 px (top y = 340), inner r = 240 px (top y = 580). Chord E1–E2 horizontal at
y = 481; its midpoint M (620, 481) is 339 px = 4√2 from O, clearly above the inner arc top (y = 580): visibly misses the hole.
Right-angle mark at O between OE1 and OE2.

## Scenes
- **intro** (0:00, "The question"): 3D lampshade + ant from frame 0. L1: ant pulses; a faint "?" loop arrow around the shade.
  L2: the bottom rim traces once in orange ("works"), then fades to ghost.
- **question**: full prompt card (right) + the 3D figure (left) by ~8 s, labels r = 2 (bottom), r = 1 (top), slant 2 (along the
  right side line). L6–L7: choice row A–E as KaTeX (A 4√3, B 8, C 4√3 + 2π/3, D 4 + 2π, E 4π). "Hi, I'm Vantee." = shared clip.
- **asked**: highlight chips "stay on the curved side · rims OK" (L1, both rims glow) and "once around → back to start" (L2, loop
  arrow + start dot).
- **try1** (pause, hold 5, `<Countdown seconds={5}>`): question + 3D figure stay visible.
- **sol1-unroll** ("Solution 1: unroll the lampshade"): L1 3D figure. L2 restore the tip (dashed extension to the apex).
  L3 side profile (right panel or swap): the slant line from bottom rim to apex with radius ticks: radius 2 at slant 0, 1 at slant 2,
  0 at slant 4 (two equal steps of "−1 per 2"). L4 label "full slant 4", top circle marked halfway. L5 a cut line from the apex
  down through the start dot (red dashed), then the unroll. L6 the outer arc radius 4 appears (dimension O→arc "4"). L7 ghost full
  circle radius 4 dashed with "8π", the outer arc "4π". L8 half ring filled (shade colour), hole grey dashed, labels radii 4 and 2.
  L9 start dot appears at P AND Q (both labelled "start"), the cut edges flash.
- **sol1-wrap**: L1 red straight line P→Q with "8". L2 the red segment inside the hole flashes, "no lampshade here". L3 green
  string path animates P→T1, hugs arc T1→T2, T2→Q. L4 radius OT1 drawn, right-angle mark at T1. L5 triangle O–T1–P tinted,
  OP "4", OT1 "2". L6 row: 4² − 2² = 16 − 4 = 12. L7 row √12 = 2√3, label on T1P. L8 "30-60-90" tag, 60° at O, 30° at P.
  L9 mirror triangle O–T2–Q with 60°, middle wedge "180° − 120° = 60°". L10 row: (1/6)·4π = 2π/3 on the arc. L11 sum row
  2√3 + 2√3 + 2π/3. L12 answer badge **4√3 + 2π/3**, choice C ticked, chime at line end. L13 back to 3D: green path climbs to the
  top rim, rides 1/3 of it (θ 120°→240°), climbs down; "1/3 of the rim" label.
- **sol2** ("Solution 2: squeeze the choices"): number line (≈ 6 to 13) with the five choice letters at their true positions
  (A 6.93, B 8, C 9.02, D 10.28, E 12.57; letters only). L2 small half ring: P–Q "8 apart", "every walk ≥ 8". L3 red wall at 8
  ("> 8"); L4 row 4√3 = √48 < √64 = 8, A and B struck. L5 D and E as real walks (tiny 3D icons), "answer ≤ D", E struck.
  L6 half ring with D's path: P→(2,0) straight in, the WHOLE inner arc, (−2,0)→Q. L7 circle the sharp corners at (±2, 0), then a
  dashed shortcut from P to the rim point at 30° ((√3, 1), px (828, 600)) and the rim from there: shorter; D struck.
  L8 C glows. L9 tag "timed test, choices far apart".
- **traps** ("Common traps"): L1 B: half ring, red P–Q line through the hole. L2 A: only the two tangent pieces in red, gap
  T1…T2 circled ("missing arc"); card "2√3 + 2√3 = 4√3". L3 card D: "2 + 2π + 2 = 4 + 2π" with the 3D path up, the whole top rim,
  down; L4 highlight whole top rim vs the 1/3 the answer uses. L5 E: bottom rim highlighted, card "2π × 2 = 4π".
- **variant** ("Your turn: a taller lampshade"): taller 3D lampshade (radii 2, 1, slant 4, height √15 ≈ 3.87: scale it to fit),
  labels. L2 loop arrow. No unrolled picture.
- **try2** (pause, hold 5).
- **variant-answer** ("Taller lampshade: the answer"): L1 side-profile ticks 2 → 1 → 0 at slants 0, 4, 8. L2 "full slant 8",
  outer arc radius 8. L3 ghost full circle 16π, quarter ring filled, radii 8 and 4, hole grey. L4 right-angle mark at O, chord
  E1–E2 drawn (green, provisional), row √(8² + 8²) = 8√2. L5 dashed OM with "4√2", inner radius "4" for comparison.
  L6 row 4√2 = √32 > √16 = 4; "misses the hole!" L7 badge **8√2**, chime at line end.
- **recap** ("Recap"): L1 card "Unroll → straight line" with the half ring. L2 card "Line hits a hole? Pull it tight: straight,
  hug the edge, straight" with the green path. L3 `<SignOff start={at(recap, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`)
`ThumbFrame`, chip "AMC 10 Practice", hook **"Think It's 8?"** at 96 px with "8" in red. Figure: the unrolled half ring big (hole
grey dashed) with the red straight line P–Q through the hole labelled "8" and a red "?"; a small 3D lampshade + ant to its left
(start dot). No green path, no answer, no choice row.
