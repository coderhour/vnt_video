# Builder brief: 2026-12-25-round-pond-three-roads

Question id: `amc_practice_amc10_mixed_template:c1-714` (AMC 10, level 4)
Prompt: A circle has its center in the region \(0<y<\tfrac43 x\). It is tangent to the lines \(y=0\), \(y=\tfrac43 x\) and \(x=12\). What is the sum of all possible radii?
Choices: A 4, B 8, C 10, D 12, **E 16 (correct)**. Variant: slanted line y = ¾x, same y = 0 and x = 12 → radii 3 and 6, sum **9**.
Core trick: the center is on the bisector y = x/2, so it is (2r, r); the third line can be on either side: 2r + r = 12 or 2r − r = 12.

`verify.py` asserts every number and coordinate below. 58 lines. Line refs = `scene[i]`, 0-based.
Hook pattern: **real-world setup**, as assigned (two roads, a street, a round pond). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Nearest published relative: `2026-12-22-four-circles-three-lines` (all four circles of a 3-4-5 triangle). This one is different: the center is restricted to one angle, only two circles count, and the main method is the middle line. Don't reuse that video's wording or its "sum = perimeter" bonus.

## Title + thumb hook
Title (56): "A Round Pond Touches 3 Roads: How Big? | AMC 10 Geometry". **Thumb hook: "Where does it fit?"**
Pairs considered: (1) the chosen one; (2) "Circle Tangent to 3 Lines: Add the Radii | AMC 10 Geometry" + "Find them all"; (3) "Two Roads, a Street, a Pond | AMC 10 Geometry" + "How big?"; (4) "Fit a Circle Against 3 Lines | AMC 10 Geometry" + "Can you squeeze it?"; (5) "4 or 16? A Circle Touching 3 Lines | AMC 10 Geometry" + "Count again". (1) beats (2) because it is a picture anyone can see, and (2) gives away that there is more than one circle; "tangent to three lines" is in the description for search.

## Figure (maths coords, y up, to scale)
O = (0,0) the town; A = (12,0) flat road meets street; B = (12,16) slanted road meets street. Never speak or label O, A, B: use a small house icon at O and dots elsewhere.
Colours: roads dark grey, 8 px, round caps; street the same grey, slightly lighter; middle line purple `#7b61ff` dashed; small pond green `#0cc281` (fill 20%, thick outline); big pond blue-purple `#7b61ff` fill 15%; r segments `#0cc281`; tangent-length twins share one colour (orange pair, blue pair); traps `#ef4343`; correct `#21c45d`. Labels ≥ 48 px, white halo, own slots. The lines have no width in the maths: circles touch the CENTER line of each road, so draw a thin dark center line in each road, or draw the roads thin (4 px) once the maths starts (from `asked`).

| view | px/unit | O at | A | B | use |
|---|---|---|---|---|---|
| N (near) | 34 | (90,810) | (498,810) | (498,266) | intro to sol1-middle, small pond scenes |
| S (steps) | 110 | (120,810) | off | off | sol1-slope |
| W (wide) | 22 | (70,810) | (334,810) | (334,458) | anything with the big pond |
| V (variant) | 26 | (70,810) | (382,810) | (382,576) | variant, variant-sol |

- Loose "?" pond (intro, question, asked, try1, Thumb): center (8.6, 5.4), r 2.4, dashed; it touches NO road. N: (382,626), r 82.
- Small pond: center (8,4), r 4; touches (8,0), (12,4), (4.8,6.4). N: center (362,674), r 136. W: (246,722), r 88.
- Big pond: center (24,12), r 12; touches (24,0), (12,12), (14.4,19.2). W: center (598,546), r 264, spans x 334–862, y 282–810.
- Roads run past the crossings and fade at the ends ("go on forever"): W: flat to x = 37, slanted to (18.75, 25), street to y = 25.5. The street and slanted road cross at B and both go on.
- S view: stops (5,0) → (670,810) and (3,4) → (450,370); halfway (4,2) → (560,590); middle line on to (6.4,3.2) → (824,458).
- V: small center (9,3) r 3 → (304,732) r 78, touches (9,0), (12,3), (7.2,5.4); big center (18,6) r 6 → (538,654) r 156, touches (18,0), (12,6), (14.4,10.8). Slanted road to (28,21), flat to x = 32, street to y = 21. S view for its steps: stops (5,0) and (4,3) → (560,480), halfway (4.5,1.5) → (615,645), line on to (6.6,2.2).
Equation panel x ≈ 960–1880 throughout. Captions own y > 860; the "12" tick label sits between y 815 and 858.

## Global rules: never show X before line Y
- No middle line before sol1-middle[1]; no "4 across, 2 up" or slope before sol1-slope[4]/[5].
- No second circle, no hint that there are two, before sol1-cases[1]; the big pond is not drawn before sol1-cases[3]. The W view (wide zoom) starts only at sol1-cases[1].
- r = 4 not before sol1-cases[2]; r = 12 not before sol1-cases[3]; 16 as the answer and the lit E chip not before sol1-answer[2] (16 as a street length is only in Solution 2).
- Never animate a growing circle that touches only some roads while solid: while r is changing draw it dashed, with no numeric readout.
- Variant: no "triple", no 3, 6 or 9 before variant-sol says them; the variant figure starts with roads only.

## Scenes
**intro** N view, roads and house on screen from frame 0. [0] the two roads glow from the town outward, then the street sweeps in. [1] the loose "?" pond drops in and bobs gently; touches nothing.
**question** full prompt card on the right by its first line. [0] y = 0 and y = 4/3 x labels appear on their roads; the region between them tints pale; a dot "center" sits in it. [1] the three lines pulse in turn, x = 12 label on the street. [2] "Sum of all possible radii = ?" highlighted. [3] choices light as read. [4] name line, nothing new.
**asked** [0] legend: flat road = "y = 0", slanted road = "y = 4/3 x", street = "x = 12", each pulsing as named. [1] small inset: a circle touching a line at one dot ✓, a circle crossing it ✗. [2] the words "sum of all possible radii" get the highlight sweep.
**try1** `<Countdown seconds={5}>`, figure, prompt and choices visible.

**sol1-middle** N view, prompt card gone. [0] a dashed circle resting on the two roads only (use center (6,3), r 3: it does NOT reach the street, so nothing is spoiled); two radii labelled r drop to (6,0) and (3.6,4.8) with right-angle marks. [1] the purple dashed middle line draws from the town through the center; two equal angle arcs at the town. [2] pull into S view, circle fades, five tick marks appear along each road.
**sol1-slope** S view. [0] a walker dot takes 5 steps on the flat road → stop "(5, 0)". [1] legs 3 across and 4 up draw, "3, 4, 5", the dot takes 5 steps up the slanted road → stop "(3, 4)". [2] THE fold: the slanted side hinges over the middle line and its stop lands on the flat stop; then it folds back; caption chip "same 5 steps". [3] segment joins the stops, equal tick marks on its halves, dot in the middle. [4] "across: halfway between 5 and 3 = 4", then "up: halfway between 0 and 4 = 2"; label "(4, 2)". [5] legs 4 and 2 draw to that point; "across = 2 × up" stays pinned; ghost steps (2,1), (6,3) show it holds all along the line.
**sol1-center** N view, the dashed (6,3) circle back, no numbers. [0] vertical segment from center to flat road labelled r. [1] horizontal arrow along the flat road labelled 2r; "center = (2r, r)" pinned at the top of the panel.
**sol1-cases** [0] street glows, "12"; "distance from center to street = r". [1] smooth zoom to W; the two halves of the angle, left and right of the street, tint in two colours with a "?" on the middle line in each. [2] arrows end to end on the flat road: 2r (0→8) then r (8→12); "2r + r = 12", "3r = 12", "r = 4"; the small pond draws solid and touches all three with three dots. [3] arrow 2r (0→24) and BACK r (24→12) on a second track under or above the first; "2r − r = 12", "r = 12"; the big pond draws solid. This is the strong motion beat.
**sol1-answer** W. [0] three touch dots of the big pond pulse in turn; road ends extend with a fade. [1] "left: r = 4 ✓", "right: r = 12 ✓", nothing else. [2] "4 + 12 = 16", Answer badge "E · 16", chime at the END of the line.

**sol2-setup** N, ponds gone. [0] the triangle between the roads fills pale. [1] "12" on the base, "4/3 × 12 = 16", "16" on the street side. [2] "3, 4, 5 × 4 → 12, 16, 20", "20" on the long side. [3] inset: a point outside a circle, two tangent pieces with equal ticks.
**sol2-in** N, small pond. [0] zoom hint at the square corner (12,0): square (8,0), (12,0), (12,4), (8,4), all four sides labelled r. [1] orange piece (0→8) "12 − r"; blue piece on the street from (12,4) to B "16 − r". [2] twins on the long side: orange from the town to (4.8,6.4), blue from there to B; "(12 − r) + (16 − r) = 20". [3] "28 − 2r = 20", "2r = 8", "r = 4".
**sol2-out** W, big pond. [0] square (12,0), (24,0), (24,12), (12,12), sides r; the flat piece from the town to (24,0) orange "12 + r". [1] on the street, r from the bottom to (12,12), then blue "16 − r" up to B. [2] slanted road: 20 from the town to B, then the blue twin from B to (14.4,19.2) "16 − r"; whole length orange. [3] "12 + r = 20 + 16 − r", then "12 + r = 36 − r". [4] "2r = 24", "r = 12", "4 + 12 = 16 ✓". [5] compare card: "Know the angle → middle line" / "Know all three sides → equal tangents".

**traps** W figure left, one card at a time right. [0] A: big pond ghosted, "only 4"; D: small pond ghosted, "only 12". [1] B: "(4 + 12) ÷ 2 = 8", ÷ 2 struck in red. [2] C: "20 ÷ 2 = 10", the circle through the three corners, center (6,8), r 10, dashed red (W: center (202,634), r 220; clip it at y 850 and x 0). [3] red dots at the three corners; short arcs show it crossing over each road.
**variant** V, roads only. [0] slanted road swings down from 4/3 x to 3/4 x, labels "y = 3/4 x", "x = 12", "y = 0". [1] region tints, "Sum of all possible radii = ?".
**try2** countdown 5, figure and question visible.
**variant-sol** [0] S view: 4 across, 3 up, five steps, stop "(4, 3)"; flat stop "(5, 0)". [1] halfway "(4½, 1½)", "across = 3 × up". [2] V: arrows 3r then r, "3r + r = 12", "4r = 12", "r = 3", pond draws. [3] arrows 3r and BACK r, "3r − r = 12", "2r = 12", "r = 6", big pond draws. [4] "3 + 6 = 9", chime at the end.
**recap** W with both ponds. [0] middle line redraws through both centers. [1] left side then right side of the street pulse. [2] SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", lines "Where does" / "it fit?" ("fit?" in red #ef4343). Figure: N-view roads, thick, with the house at the corner and the loose "?" pond (solid blue-green fill, big white "?") off all three roads; label "12" on the flat road between town and street (≥ 56 px). No middle line, no second pond, no radii.

meta.json: replace the "CHAPTERS" line with the lines tts.py prints. App-first: `"mp4": "pending"`, no mp4 render.
