# Brief: 2026-12-25-tiny-circle-corner-gap

Question `amc_practice_amc10_geometry_template:c2-062` (AMC 10, level 4)
Prompt: Circle \(A\) has radius \(1\) and touches both sides of a right angle. Circle \(B\) is smaller than circle \(A\), touches both sides of the angle and touches circle \(A\). Circle \(C\) is smaller than circle \(B\), lies inside the angle, and touches circle \(A\), circle \(B\) and one side of the angle. What is the radius of circle \(C\)?
Choices: A 17−12√2, B (3−2√2)/2, C (2−√2)/4, D 3−2√2, E (√2−1)/2.
Core trick: the diagonal gives B, r = (√2−1)²; then the touch-point steps 2√p√q along one side add up, and C is exactly half of B.
Answer: B = (3−2√2)/2 ≈ 0.0858. Variant (60° corner) = (2−√3)/2 ≈ 0.1340. Hook pattern: which is bigger / guess first (as assigned). Sign-off: "Now go try the variant again without me!".
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py. `verify.py` proves every number here. If you reword a line, move its `captions` key too. Line numbers are 1-based within a scene.
Related: `2026-11-29-circle-in-the-gap` and `2026-12-25-two-circles-in-the-gap` use the same step rule on a plain line with given radii. Here the corner, the diagonal and "exactly half" are the stars: always draw both sides of the angle, and publish apart from them.

Names: r = radius of circle B, x = radius of circle C, p and q = any two radii (p bigger). Circle names are capital, upright labels; "choice B" is always a choice chip, never the bare letter, so it isn't mixed up with circle B.

## Figure (maths plane, y up, equal axes, exactly to scale; compute from the exact forms)
Corner at (0,0). Sides: the floor y = 0 and the wall x = 0. Right-angle mark at the corner, kept small (under 0.05 units) and off circle B.

| circle | center | radius | floor touch | color |
|---|---|---|---|---|
| A | (1, 1) | 1 | (1, 0) | dark neutral |
| B | (0.17157, 0.17157) | r = 3−2√2 = 0.17157 | (0.17157, 0) | purple #7b61ff |
| C | (0.41421, 0.08579) | x = 0.08579 | (0.41421, 0) | green #0cc281 |

- FULL: x −0.12..2.1, y −0.12..2.1, about 370 px per unit. ZOOM: x −0.05..1.1, y −0.1..0.55, about 1000 px per unit alone, about 850 beside an equation panel; A runs off and is clipped. In FULL, circle C is only about 63 px wide, so always pair it with a ZOOM inset or zoom in, and put its label outside with a short leader.
- Steps are double-headed arrows BELOW the floor: the whole step A–B on the lower row, the pieces C–B and A–C on the row above it.
- Must not mislead: A and B touch at (0.2929, 0.2929) on the diagonal; that point is not above C's floor touch. C's center is not on the diagonal. The three centers are never in one line. C does not touch the wall.
- Red only for traps.

## Never show X before line Y
- Intro, question, asked, try1: only the radius 1 as a number (choices excepted). No decimals of r, x or touch points anywhere, in any scene.
- √2 lengths: not before sol1-diagonal line 3. r = (√2−1)²: not before sol1-r line 3. The expanded 3−2√2: not before sol1-fit line 7 (the choice row in question and try1 excepted, unmarked).
- "half", "r/2" or a two-C's-across-B picture: not before sol1-fit line 5 (the three guess pills in the intro excepted, all equal in weight).
- Choice B highlighted: only on sol1-fit line 8. Choice D is not marked as circle B's radius before traps line 1.
- 2√p√q: not before sol1-rule line 4.
- Variant: 1/3 only on variant-sol line 1; (2−√3)/2 only at the end of line 5.

## Scenes
- intro: frame 0 shows the corner and all three circles with labels A, B, C, in ZOOM. Line 1: quick pulses A, B, C. Line 2: B and C glow, three equal pills "half as wide", "less", "more".
- question: full question text card left, complete from the scene's first frame; FULL figure right with a ZOOM inset. Line 1 (name) calm; line 2 A glows, "radius 1" with a drawn radius, two side touch points; line 3 B, its two side touch points and the A–B touch point; line 4 C, its three touch points; line 5 "?" on C; line 6 the five choices with \dfrac.
- asked (ZOOM): line 1 badges "1st" on B, "2nd" on C; line 2 the word "floor" on the bottom side, three floor touch points pulse.
- try1: question, choices and figure stay visible, `<Countdown seconds={5}>`.
- sol1-diagonal (hide C; FULL left, equations right): line 1 "r" as a radius of B; line 2 the square (0,0), (1,0), (1,1), (0,1) on A shaded, sides 1, right-angle marks at both touch points, then its diagonal; line 3 "√2 · 1" on A's diagonal, then B's small square in the same style, "√2 · r"; line 4 a dot walks the diagonal: corner to B's center "√2 r", on to the A–B touch point "r", on to A's center "1"; equation "√2 r + r + 1 = √2". Put these labels beside the diagonal, each in its own slot, with a ZOOM inset for B.
- sol1-r: line 1 "√2 r + r = √2 − 1", then "(√2 + 1) r = √2 − 1"; line 2 "(√2 − 1)(√2 + 1) r = (√2 − 1)²", left side "(2 − 1) r = r"; line 3 "r = (√2 − 1)²", then boxed "√r = √2 − 1" flies to a "saved" corner and stays there through sol1-fit.
- sol1-rule (a general picture, letters only: p = 4, q = 1.5 in drawing units, touch points 0 and 2√6 ≈ 4.90, floor only): line 1 labels p, q and a "?" step on the floor; line 2 the join "p + q", dashed level line from the smaller center to the taller one's upright radius, "p − q" on the piece above it, right-angle mark; line 3 "(p² + 2pq + q²) − (p² − 2pq + q²)", strike BOTH p² and BOTH q², "= 4pq", with "step² =" in front; line 4 boxed "step = 2√p√q".
- sol1-fit (ZOOM, C back): line 1 "x" on C, arrow A–C on the floor, "2·√1·√x = 2√x"; line 2 arrow C–B "2√x√r", whole arrow A–B "2·√1·√r = 2√r", then "2√x + 2√x√r = 2√r"; line 3 "√x + √x√r = √r", then "√x (1 + √r) = √r"; line 4 the saved box returns, "1 + √r = 1 + √2 − 1 = √2"; line 5 "√x · √2 = √r", "√x = √r/√2", "x = r/2"; line 6 the one strong motion beat: two copies of C (diameter x·2 = r each) slide side by side across B's width 2r, exactly filling it, the "half as wide" pill gets the check; line 7 "r = (√2 − 1)² = 2 − 2√2 + 1 = 3 − 2√2"; line 8 "x = (3 − 2√2)/2", choice chip B, chime at line end.
- sol2-floor (ZOOM, C hidden, no diagonal): line 1 the diagonal from solution 1 fades out; line 2 "1" from the corner to A's touch point, "r" from the corner to B's, "1 − r" between them (show that a circle touching the wall is one radius from it: level radius to the wall); line 3 "1 − r = 2√r", then "r + 2√r = 1"; line 4 "r + 2√r + 1 = 2", then "(1 + √r)² = 2", with a small area square of side 1 + √r cut into 1, √r, √r, r; line 5 "1 + √r = √2", "√r = √2 − 1".
- sol2-flip (C back): line 1 the three floor arrows, "2√x + 2√x√r = 2√r", each term over 2√r√x; line 2 strike matching factors term by term, "1/√r + 1 = 1/√x", swap the sides to read as spoken; line 3 "(√2 − 1)(√2 + 1) = 1, so 1/√r = √2 + 1", then "1/√x = 2 + √2"; line 4 "√x = 1/(2 + √2)", multiply top and bottom by 2 − √2, "(2 + √2)(2 − √2) = 4 − 2 = 2", "√x = (2 − √2)/2"; line 5 "(6 − 4√2)/4 = (3 − 2√2)/2" with a check, chime; line 6 pills "Solution 1: diagonal + floor" and "Solution 2: only the floor".
- traps (red cards, ZOOM figure beside them with the true C in green): line 1 D "r = 3 − 2√2", B glows; line 2 E "√r/2 = (√2 − 1)/2"; line 3 a dashed red circle of radius (√2−1)/2 ≈ 0.207 floating beside B at the same scale, not on the floor beside A, card "E > D, but x < r"; line 4 C "1/r + 1 = 4 + 2√2", "1/(4 + 2√2) = (2 − √2)/4", with "roots?" in red; line 5 A "r² = (3 − 2√2)² = 17 − 12√2", the next corner circle, center (0.02944, 0.02944), radius 0.02944, drawn in red in a deeper zoom (x −0.02..0.36, y −0.02..0.36); line 6 its two side touch points glow, and the gap between it and A is marked.
- variant / try2: new figure, corner (0,0), floor y = 0, slanted side y = √3 x (60° mark). A center (√3, 1), radius 1; B center (√3/3, 1/3), radius 1/3; C center (1, 0.13397), radius (2−√3)/2. View x −0.2..2.9, y −0.25..2.1. Line 1 corner, "60°", A and "radius 1"; line 2 B, then C with touch points; line 3 the dashed middle line, on it the center of A with "2" and a small 30-60-90 triangle (0,0), (√3,0), (√3,1) with 30° at the tip; "?" on C. Label only 1, 60°, 30°, 2. Countdown 5 in try2.
- variant-sol: line 1 walk along the middle line "2r + r + 1 = 2", "3r = 1", "r = 1/3"; line 2 floor arrows (touch points √3, 1, √3/3; don't label them), "√x + √x√r = √r", with "(halved)" beside; line 3 "√r = 1/√3", "√x + √x/√3 = 1/√3", times √3: "(√3 + 1)√x = 1"; line 4 "√x = 1/(√3 + 1) = (√3 − 1)/2", side note "(√3 + 1)(√3 − 1) = 2"; line 5 "x = (4 − 2√3)/4 = (2 − √3)/2", the last form at the end of the line, chime.
- recap: line 1 question figure (ZOOM), three floor touch points and arrows; line 2 "step = 2√p√q", the two small arrows slide onto the big one; line 3 `<SignOff text="Now go try the variant again without me!" />`.

## Thumb
Chip "AMC 10 Practice". Hook "Half? More? Less?". Figure: ZOOM view, big, thick corner lines, A cropped, B purple with a "B", C bright green with a bold "?" pointed at it by an arrow. No numbers except "1" on A, no answer.

Title / thumb pairs considered:
1. "Three Circles Crowd One Corner | AMC 10 Tangent Circles" / "Half? More? Less?" (chosen)
2. "How Small Is the Third Circle? | AMC 10 Geometry" / "Squeezed in!"
3. "Radius 1, Then Two Tiny Circles | AMC 10 Geometry" / "Find the green one"
4. "It's Not 3 − 2√2! Corner Circles | AMC 10 Geometry" / "One more to go"
5. "Circles Stuck in a Right Angle | AMC 10 Geometry" / "Can you fit it?"
Pair 1 beats pair 2: it carries the search words "tangent circles", and its thumb asks the same guess the video opens with.
Searches it answers: "AMC 10 tangent circles", "circles in a right angle radius problem", "circle tangent to two circles and a line".
