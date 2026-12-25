# Builder brief: 2026-12-25-two-circles-one-touch-point

Question id: `amc_practice_amc10_geometry_template:c1-998` (AMC 10, level 4)
Prompt: Two different circles are tangent to the line \(3x-4y=0\) at the point \((4,3)\), and both are also tangent to the \(x\)-axis. What is the sum of their radii?
Choices: A 35/3, B 40/3, **C 50/3 (correct)**, D 55/3, E 70/3. Variant: line 4x − 3y = 0, dot (3, 4) → radii 5/2 and 10, sum **25/2**.
Core trick: centers lie on the perpendicular to the tangent line at the touch point; height above the axis = radius (one circle on each side of the line). Faster: equal tangents from the origin put the axis touch points at (5, 0) and (−5, 0).

`verify.py` asserts every number and coordinate below. 56 lines. Line refs = `scene[i]`, 0-based. Captions use digits (`caption_digits` + `captions` overrides); don't change them.
Hook pattern: **guess first**, as assigned (how many times as wide is the big circle? 9, paid off in sol1-answer[1]). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Relatives: `2026-12-22-four-circles-three-lines`, `2026-12-01-slanted-tangent-circles`, `2026-12-25-round-pond-three-roads`. Different problem (the touch point is given, two lines only); don't reuse their wording.

## Title + thumb hook
Title (56): "2 Circles, 1 Shared Dot: Add the Radii | AMC 10 Geometry". **Thumb hook: "How much wider?"**
Pairs considered: (1) the chosen one; (2) "Two Circles Touch a Line at One Dot | AMC 10 Geometry" + "Guess the giant"; (3) "A Giant Circle Shares This Dot | AMC 10 Geometry" + "How big?"; (4) "Can You Find Both Tangent Circles? | AMC 10 Geometry" + "Same dot"; (5) "Tangent to 2 Lines: Find Both Circles | AMC 10 Geometry" + "One is hiding". (1) beats (2) because it states the actual task and the 2-versus-1 contrast; the thumb adds the size guess.

## Figure (maths coords, y up, to scale)
Slanted line y = 3/4 x, x-axis, dot T = (4, 3). Never speak or label T; it is "the dot".
Small circle: center (5, 5/3), r 5/3, touches (4, 3) and (5, 0). Big circle: center (−5, 15), r 15, touches (4, 3) and (−5, 0). They touch each other at the dot, from opposite sides of the slanted line; the two centers and the dot are on one line.
Variant: dot (3, 4); small center (5, 5/2), r 5/2; big center (−5, 10), r 10; axis touch points again (5, 0) and (−5, 0).

| view | px/unit | (0,0) at | dot | small center, r | big center, r | axis touches | slanted line runs to |
|---|---|---|---|---|---|---|---|
| N (near) | 110 | (150,780) | (590,450) | (700,597), 183 | off screen | (700,780) | (920,202) |
| W (wide) | 23 | (570,800) | (662,731) | (685,762), 38 | (455,455), 345 | (685,800), (455,800) | (892,558) |
| V (variant) | 34 | (570,800) | (672,664) | (740,715), 85 | (400,460), 340 | (740,800), (400,800) | (842,437) |

In every view both lines also run on a little past the origin and fade ("go on"). Clip to y ≤ 850.
Equation panel x ≈ 980–1880. Captions own y > 860. The chapter pill is top-left (top 44): in W the big circle's top is y 110, in V y 120, both clear.
Colours: lines dark grey; small circle green `#0cc281`; big circle purple `#7b61ff` (fill 10–15%); the dot dark with a white ring; perpendicular line orange dashed; r segments in the circle's colour; traps `#ef4343`; correct `#21c45d`. Labels ≥ 48 px with a white halo. In W the small circle is only 76 px wide: whenever its parts matter, use N.

## Global rules: never show X before line Y
- The big circle is NOT drawn (not even its arc) before sol1-big[2]. Until then a "?" badge above the slanted line stands for it. W view starts only at sol1-big[0].
- No perpendicular line, no center dots before sol1-where[1]. No (5, 0) or (−5, 0) label before sol2-spots[3].
- r = 5/3 not before sol1-small[2]; r = 15 not before sol1-big[2]; 50/3 as the answer and the lit C chip not before sol1-answer[0]; "×9" not before sol1-answer[1]. No side-by-side size comparison before that.
- Variant: lines and dot only until variant-sol; no 5/2, 10 or 25/2 before its line; no axis touch points before variant-sol[0].
- While r is unknown, label it r only, with no numeric readout.

## Scenes
**intro** N, from frame 0: both lines, dot, small circle. [0] circle pulses, then its two touch spots; on "this same dot" the dot pulses and a "?" badge pops above the slanted line. [1] "? × as wide" next to the badge.
**question** N left (circle fades to an outline), full prompt card right by its first line. [0] slanted line glows, label "3x − 4y = 0". [1] dot label "(4, 3)", then the x-axis glows. [2] "sum of their radii" gets the highlight. [3] choices light as read. [4] name line, nothing new.
**asked** N. [0] legs: 4 along the axis (150→590 at y 780), 3 up (780→450), labels 4 and 3; label "(0, 0)". [1] inset: circle touching a line at one dot ✓, circle crossing it ✗. [2] panel "r (one circle) + r (other circle) = ?".
**try1** `<Countdown seconds={5}>`, figure, prompt and choices visible.

**sol1-where** N, prompt card gone, small circle as a dashed outline. [0] inset circle with a tangent line, the radius and a right-angle mark. [1] orange dashed line through the dot at a right angle to the slanted line (direction 3 across, 4 down; from (1.75, 6) to (6.25, 0)), right-angle mark. [2] halves of the orange line pulse: "below", then "above" with the "?" badge.
**sol1-tilt** N. [0] triangle (0,0), (4,0), (4,3) fills, sides 4, 3, 5. [1] a copy moves to the panel and turns a quarter turn CLOCKWISE there: 3 across, 4 down, long side 5, same tilt as the orange line (in the figure it would poke below the axis, so keep it in the panel). [2] panel: "move 5 → height changes 4", "move r → height changes 4/5 r". [3] the x-axis glows; from the small dashed center a vertical r drops to the axis: "height of center = r". Pin it.
**sol1-small** N, small circle solid. [0] vertical 3 from the axis to the dot (x = 4); radius r from dot to center; vertical drop beside it "4/5 r" (from y = 3 to y = 5/3 at x = 4). [1] rows "3 − 4/5 r = r", "3 = r + 4/5 r", "3 = 9/5 r". [2] bar of 9 equal blocks labelled 3 in total; each block 1/3; 5 blocks braced "r = 5/3".
**sol1-big** [0] smooth zoom N → W; along the orange line an arrow climbs up-left from the dot, "+ 4/5 r". [1] rows "3 + 4/5 r = r"; bar of 5 blocks = r, four labelled "4/5 r", the fifth "3". [2] "1/5 r = 3", "r = 15"; the big circle draws itself, touching the dot and the axis. The one strong motion beat.
**sol1-answer** W. [0] "15 = 45/3", "45/3 + 5/3 = 50/3", badge "C · 50/3", chime at the END of the line. [1] "9 × 5/3 = 15"; nine small green circles in a row fit exactly across the big circle's diameter (9 × 76 px ≈ 690 px); "9 × as wide".

**sol2-spots** N, circles gone, lines and dot. [0] (0,0) pulses. [1] inset: outside point, circle, two tangent pieces with equal ticks. [2] piece (0,0)→dot labelled 5; an equal copy hinges down to the axis. [3] zoom to W: ticks 5 each way, dots "5" at (685,800) and "−5" at (455,800).
**sol2-small** N, small circle. [0] vertical from (5,0) to the center, "r". [1] right triangle center (5,5/3), (4,5/3), dot (4,3): legs "1" and "3 − r", long side "r". [2] "1 + (3 − r)² = r²". [3] "1 + 9 − 6r + r² = r²". [4] strike BOTH r²; "10 − 6r = 0", "6r = 10", "r = 10/6 = 5/3".
**sol2-big** W, big circle. [0] right triangle center (−5,15), (−5,3), dot (4,3) → (455,455), (455,731), (662,731): legs "r − 3" down and "9" across, long side "r". [1] "81 + (r − 3)² = r²". [2] show the middle row "81 + r² − 6r + 9 = r²", strike both r², "90 = 6r", "r = 15". [3] "5/3 + 15 = 50/3 ✓". [4] compare card: "Touch point given → follow the radius" / "Lines cross at a known point → equal tangents".

**traps** W left, one card at a time right, sums in red. [0] small only "5/3 ✗", then big only "15 ✗". [1] B: "15 − 5/3 = 40/3". [2] A: "35/3 < 45/3 = 15". [3] D: "15 + 10/3 = 55/3", 10/3 on the small circle's diameter. [4] E: "70/3 − 45/3 = 25/3", "25/3 = 5 × 5/3".
**variant** V, lines only. [0] slanted line swings up to "4x − 3y = 0", dot "(3, 4)". [1] "sum of their radii = ?".
**try2** countdown 5, figure and question visible.
**variant-sol** V. [0] legs 3 and 4, long side 5; ticks at 5 and −5. [1] small circle's triangle: legs 2 and 4 − r, "4 + (4 − r)² = r²". [2] middle row "4 + 16 − 8r + r² = r²", strike both r², "20 = 8r", "r = 5/2". [3] big circle, legs 8 and r − 4: "64 + (r − 4)² = r²", "64 + 16 = 8r", "r = 10". [4] "10 + 5/2 = 25/2", chime at the end.
**recap** W with both circles. [0] right-angle mark at the dot, then r out to each center. [1] each side of the slanted line tints in turn. [2] SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", lines "How much" / "wider?" ("wider?" in red #ef4343), 1280×720. Figure at 40 px/unit, (0,0) at (760,640): dot (920,520), small circle center (960,573) r 67 solid green, big circle center (560,40) r 600 purple outline with 10% fill, cropped by the frame's top and left. Both lines thick, dot pulsing-size (r 16). Hook text sits inside the big circle at x 64–640, y 170–420. No radii, no centers, no perpendicular, no numbers.

meta.json: replace the "CHAPTERS" line with the lines tts.py prints. App-first: `"mp4": "pending"`, no mp4 render.
