# Builder brief: 2026-12-28-same-distance-three-lines

Question `amc_practice_amc10_geometry_template:c1-914` (AMC 10, level 4). Answer **E = 12** (index 4). Variant (7x + 24y = 168) answer **56**.
Parent: `2026-12-22-four-circles-three-lines`. Same three lines, same four circles, same colours and equal-tangent drawings.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Consider every point that is the same distance \(d\) from all three lines \(x=0\), \(y=0\) and \(3x+4y=12\). What is the sum of \(d\) over all such points?"
Choices: A \(1\), B \(6\), C \(7\), D \(11\), E \(12\).

## What differs from the parent
- It asks about POINTS and their distance d, not circles. Intro and question show a point with three equal dashed perpendiculars, **no circle**. The circle first appears in the new scene `sol1-circle`, which links d to r.
- Choices and letters: C is 7 (new trap), 11 is now D, 12 is now **E**; there is no 15. The parent's fifth trap line (bottom-left corner) is gone.
- `sol1-where` has 3 lines, not 4 (its "where can it sit" line is `sol1-circle` L2). `sol1-inside` has 2 lines, `sol2-setup` 3, `sol2-cases` 4 (sum moved to `sol2-bonus` L0), so shift the parent's line indexes.
- `sol2-bonus` order: sum + perimeter, "no accident", then "pick this way".
- Variant is 7-24-25, recap and sign-off are new.

## Figure (maths plane, y up; one helper `P(x, y)`)
- O = (0, 0), A = (0, 3) on the y-axis, B = (4, 0) on the x-axis, AB = 5. Label only O, A, B. Triangle lightly filled mint, right-angle mark at O.
- Close view (intro, question, asked): u = 130 px, origin at screen (340, 640): screen = (340 + 130x, 640 - 130y). A is at (340, 250), B at (860, 640), inside point (1, 1) at (470, 510).
- Full view (sol1-circle L2 on, sol1-where, sol1-answer, sol2, traps): u = 40 px, origin (320, 590), visible x -4..12.5, y -6.5..12.5 (screen x 160..820, y 90..850). Right panel x 900..1880. Draw the three FULL lines, clipped to the box, not just the triangle.
- Points, distance, touch points (all asserted in `verify.py`):
  - inside (1, 1), 1, green `#0cc281`: touches (1, 0), (0, 1), (1.6, 1.8)
  - across the slanted side (6, 6), 6, purple `#7b61ff`: touches (6, 0), (0, 6), (2.4, 1.2) on segment AB
  - left (-2, 2), 2, orange `#f59e0b`: touches (-2, 0), (0, 2), (-0.8, 3.6) beyond A
  - below (3, -3), 3, blue `#3b82f6`: touches (3, 0), (0, -3), (4.8, -0.6) beyond B
- Never red for a circle (red = traps). Zoomed views for the single-circle scenes: u 55-60, centred on the circle being solved, above y 860 and left of x 880.
- To scale, nothing misleading.

## Not on screen too early
- No outside point or circle before sol1-where L2 (and there only four soft "?" spots, no dots or circles). Intro asks "how many": no count anywhere.
- No circle at all before sol1-circle L0. The word "radius" and the letter r not before sol1-circle.
- Values 1, 6, 2, 3 each only on their own solving line; 12 as a sum not before sol1-answer (the 12 in the equation is fine). No coordinates printed for the points before sol2.
- "perimeter" not before sol2-bonus L0. Variant: no circles before their own answer lines; 56 not before variant-answer L5.

## Scenes
- **intro**: close view from frame 0: three lines, triangle, green dot at (1, 1). L0 three dashed perpendiculars grow to (1, 0), (0, 1), (1.6, 1.8), each with the same tick mark and a right-angle mark; text "How many points can do that?". L1 pill "Guess now!".
- **question**: L0 name line. L1 chips `x = 0`, `y = 0`, `3x + 4y = 12`, each line lights up as named. L2 the three perpendiculars labelled d, d, d; question card text. L3 "Sum of d over all such points = ?". L4 choice row A 1 · B 6 · C 7 · D 11 · E 12, as read.
- **asked**: L0 mark intercepts 4 (B) and 3 (A). L1 side labels 3 on OA, 4 on OB, 5 on AB.
- **try1**: pause card, figure and question card visible.
- **sol1-circle**: L0 circle of radius d swells from the green dot until it just meets the three lines at the feet of the perpendiculars. L1 card "center of a touching circle <-> equally far from all 3 lines", arrows both ways. L2 `d = r`; pull back to the full view.
- **sol1-where**: L0 the seven pieces shade in turn: triangle (mint), 3 across the sides (light purple), 3 corners (light grey: bottom-left at O; left of the y-axis and above line AB at A; below the x-axis and right of line AB at B). L1 grey pieces get an x, a small grey circle in one meets two lines and misses the third. L2 four "?" spots.
- **sol1-tools**: L0 generic circle in the corner of the axes: center, two dashed radii making an r by r square, both touch points marked "r from O". L1 a point outside a circle, two tangent segments with equal ticks.
- **sol1-inside**: L0 touch points marked r from O; from B along OB `4 - r`, from A along OA `3 - r`, equal partners on AB in the same colours. L1 `(4 - r) + (3 - r) = 5` -> `7 - 2r = 5` -> `r = 1`.
- **sol1-big**: L0 purple circle. L1 B to (r, 0) = `r - 4`, A to (0, r) = `r - 3`, partners on AB meet at (2.4, 1.2). L2 `(r - 4) + (r - 3) = 5`, `2r = 12`, `r = 6`.
- **sol1-left**: L0 orange circle. L1 A to (0, r) = `3 - r`. L2 B to (-r, 0) = `4 + r`. L3 B to A to (-0.8, 3.6) = `5 + (3 - r)`; `4 + r = 8 - r`, `r = 2`.
- **sol1-low**: L0 blue circle. L1 A to (0, -r) = `3 + r`. L2 A to B to (4.8, -0.6) = `5 + (4 - r)`. L3 `3 + r = 9 - r`, `r = 3`.
- **sol1-answer**: full view, all four circles faint with their CENTER DOTS strong (the question is about the points); `1 + 6 + 2 + 3 = 12`, Answer badge E 12, chime.
- **sol2-setup**: L0 the diagonals y = x and y = -x dashed, four labels `(±r, ±r)`, one per quadrant. L1 a dashed perpendicular to the slanted line labelled `= r`. L2 `\dfrac{|3x + 4y - 12|}{5} = r`, small note `5 = \sqrt{3^2 + 4^2}`.
- **sol2-cases** (right-panel rows, each point lights up): L0 `(r, r): |7r - 12| = 5r`, `r = 6 or 1`. L1 `(-r, r): |r - 12| = 5r`, `12 - r = 5r`, `r = 2`. L2 `(r, -r): |-r - 12| = 5r`, `r + 12 = 5r`, `r = 3`. L3 `(-r, -r): |-7r - 12| = 5r`, `7r + 12 = 5r`, "no positive r", x on the bottom-left.
- **sol2-bonus**: L0 `1 + 6 + 2 + 3 = 12`, then `3 + 4 + 5 = 12`, sides pulse. L1 card "Every right triangle: 4 radii add up to the perimeter". L2 chip "Hard to draw? Use the formula".
- **traps** (red cards, one per line): L0 A `1`: only green lit. L1 B `1 + 2 + 3 = 6`: purple greyed. L2 C `1 + 6 = 7`: orange and blue greyed. L3 D `2 + 3 + 6 = 11`: green greyed.
- **variant**: lines x = 0, y = 0, `7x + 24y = 168`; O (0, 0), B (24, 0), A (0, 7), triangle only. View u = 26, origin (200, 560). L1 "Sum of d = ?".
- **try2**: pause card, triangle visible.
- **variant-answer**: L0 side labels 7, 24, 25. Then the view changes to u = 8, origin (200, 500) (all four circles fit: x 136..648, y 52..836), rows on the right, each circle on its line.
  L1 `(24 - r) + (7 - r) = 25`, `r = 3`, center (3, 3). L2 `(r - 24) + (r - 7) = 25`, `r = 28`, center (28, 28). L3 `24 + r = 25 + (7 - r)`, `r = 4`, center (-4, 4). L4 `7 + r = 25 + (24 - r)`, `r = 21`, center (21, -21).
  L5 `3 + 28 + 4 + 21 = 56 = 7 + 24 + 25`, chime.
- **recap**: L0 one dot, three equal d's, its circle. L1 the 3-4-5 full view with four dots: 1 inside + 3 across. L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 1: only the inside point · B 6: `1 + 2 + 3`, big circle missed · C 7: `1 + 6`, the two across the shorter sides missed · D 11: `2 + 3 + 6`, inside one left out.

## Thumb
Chip "AMC 10 Practice", hook **"How Many Spots?"** ("Spots?" red). Figure: the three full lines with the triangle, one green dot at (1, 1) and its three equal dashed perpendiculars. No circles, no other dots, no numbers.

## Built (differences)
- Pause scenes: countdown top right, one-line question card, choices under it. sol2-setup dots at (5,5), (-3.5,3.5), (-2.5,-2.5), (4,-4). Traps: struck chip + reason. variant-answer rows are sized to fit above y 850.
