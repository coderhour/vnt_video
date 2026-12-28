# Build brief: 2026-12-28-circles-on-axes-and-slanted-line

Question `amc_practice_amc10_mock_test_template:c4-119` (AMC 10, level 4). Answer **E = 12** (index 4). Variant (8x + 15y = 120) answer **40**.
Parent (TWIN): `2026-12-22-four-circles-three-lines`. Copy its `Composition.tsx` and apply the changes below.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the figure and question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Some circles touch both coordinate axes and also touch the line \(3x+4y=12\). What is the sum of the radii of all such circles?"
Choices: A \(1\), B \(6\), C \(7\), D \(10\), E \(12\).

## What differs from the parent (check every one)
- Choices are now 1, 6, 7, 10, 12 and the answer letter is **E** (parent: 1, 6, 11, 12, 15 and D).
- Wording: "touch both axes and the line", not three equations and not "is drawn". `question` has 4 lines (parent 5), so every line index there shifts down by one. `traps` has 4 lines (parent 5).
- Traps are B (two stories), C 7 and D 10. The parent's C 11 and E 15 cards and the bottom-left ghost in `traps` go away.
- Variant: 8x + 15y = 120 (parent 5x + 12y = 60). Sign-off: "Keep that pencil moving!". New Thumb hook and figure.
- Unchanged: the main figure (moved down 8 px), all of solution 1 and 2, and the bonus.

## Figure (maths plane, y up; to scale)
- Full view: 40 px per unit, origin at screen (320, 598): screen = (320 + 40x, 598 - 40y). Clip box x 160..820, y 114..850. (The parent uses oy 590, where its CLIP top, y 114, cuts the big circle's top.) Right panel from x = 900.
- O (0, 0), A (0, 3) on the y-axis, B (4, 0) on the x-axis, AB = 5. Right-angle mark at O. Three full lines, not only the triangle.
- Circles (centre, radius; touch points on the x-axis, y-axis, slanted line):
  - inside, green: (1, 1), 1; (1, 0), (0, 1), (1.6, 1.8)
  - big, purple: (6, 6), 6; (6, 0), (0, 6), (2.4, 1.2), on segment AB
  - left, orange: (-2, 2), 2; (-2, 0), (0, 2), (-0.8, 3.6), beyond A
  - low, blue: (3, -3), 3; (3, 0), (0, -3), (4.8, -0.6), beyond B
- Red is for traps only.

## Not on screen too early
- Only the inside circle until sol1-big (sol1-where L3 shows four "?" spots, not circles). No word or picture that gives the count "4" before sol1-where L3.
- No radius before its own solving line. The sum 12 not before sol1-answer (the 12 in the line's equation and in the choice row is fine).
- The perimeter link not before sol2-bonus L1. In the variant, no circles before variant-answer, each circle only on its own line, 40 only on L5.

## Scenes
- **intro**: L0 figure from frame 0, inside circle pulses, "How many circles touch all 3 lines?". L1 pill "Guess now!".
- **question**: L0 name line; the question card (prompt text above) and the choice row are already up by ~8 s. L1 highlight both axes (labelled x-axis, y-axis), then the slanted line with the chip `3x + 4y = 12`. L2 highlight "sum of the radii". L3 choices light as read: A 1, B 6, C 7, D 10, E 12.
- **asked**: L0 dots and labels at (4, 0) = B, then (0, 3) = A. L1 side labels 3 (OA), 4 (OB), 5 (AB).
- **try1**: pause card, prompt "Sum of the radii of all circles touching both axes and the line?", figure with the inside circle.
- **sol1-where**: L1 shade the 7 regions in turn: triangle (mint), 3 across a side (light purple), 3 corners (grey). L2 grey corners crossed, a small circle in one that misses the third line. L3 four "?" spots: inside, across AB, left, below.
- **sol1-tools**: L0 circle in the corner of the axes, dashed r by r square, both touch points r from O. L1 a point with two tangent segments, equal ticks.
- **sol1-inside**: L1 tangent pieces from B (4 - r) and A (3 - r), equal partners on AB. L2 `(4 - r) + (3 - r) = 5`, `7 - 2r = 5`, `r = 1`.
- **sol1-big**: L0 purple circle draws. L1 `r - 4` from B, `r - 3` from A, partners meet at (2.4, 1.2). L2 `(r - 4) + (r - 3) = 5`, `2r = 12`, `r = 6`.
- **sol1-left**: L0 orange circle. L1 A to (0, r): `3 - r`. L2 B to (-r, 0): `4 + r`. L3 B to A to (-0.8, 3.6): `5 + (3 - r)`; `4 + r = 8 - r`; `r = 2`.
- **sol1-low**: L0 blue circle. L1 A to (0, -r): `3 + r`. L2 A to B to (4.8, -0.6): `5 + (4 - r)`. L3 `3 + r = 9 - r`; `r = 3`.
- **sol1-answer**: all four circles with their radii as spoken, `1 + 6 + 2 + 3 = 12`, Answer badge **E** (12) at the end of the line.
- **sol2-setup**: L1 centres (r, r), (-r, r), (r, -r), (-r, -r) on the dashed diagonals. L2 dashed perpendicular from a centre to the line, labelled `= r`. L3 `distance = |3x + 4y - 12| / 5` with `\dfrac`; on "divide by five" show `5 = \sqrt{3^2 + 4^2}`, the 3 and 4 linked to 3x and 4y (the voice doesn't say where the 5 comes from).
- **sol2-cases** (each row lights its circle):
  - L0 `|7r - 12| = 5r`; show both signs: `7r - 12 = 5r -> r = 6` and `12 - 7r = 5r -> r = 1`.
  - L1 `|r - 12| = 5r`; `12 - r = 5r -> r = 2` (small note, >= 48 px: the other sign gives `r = -3`, not a radius).
  - L2 `r + 12 = 5r -> r = 3`. L3 `7r + 12 = 5r -> no r > 0`, with a dashed grey ghost circle, centre (-1.5, -1.5), r 1.5, and a cross. L4 `1 + 6 + 2 + 3 = 12`.
- **sol2-bonus**: L0 "Hard to draw? Trust the formula." L1 `1 + 2 + 3 + 6 = 12 = 3 + 4 + 5`, the side labels pulse. L2 card "Every right triangle: the 4 radii add up to the perimeter".
- **traps** (red cards; circles not in the sum fade to 0.15):
  - L0 `A: 1 = inside only`, green lit.
  - L1 `B: 6`, purple alone lit; then on "the other three" swap to green, orange, blue and show `1 + 2 + 3 = 6`.
  - L2 `C: 1 + 6 = 7`, green and purple lit, tag "centre (r, r) only".
  - L3 `D: 1 + 6 + 3 = 10`, orange circle faded with a dashed red outline and `r = 2`.
- **variant**: triangle O (0, 0), B (15, 0), A (0, 8); about 26 px per unit, origin (250, 560); intercept labels 15 and 8, no circles. L0 chip `8x + 15y = 120`. L1 question text.
- **try2**: pause card, same figure, no circles.
- **variant-answer**: 11 px per unit, origin (300, 570): the whole set fits x 190..740, y 130..834. L0 side labels 8, 15, 17 (fade them before the circles draw, they would collide). Rows, each with its circle:
  - L1 `(15 - r) + (8 - r) = 17 -> r = 3`, (3, 3)
  - L2 `(r - 15) + (r - 8) = 17 -> r = 20`, (20, 20)
  - L3 `15 + r = 17 + (8 - r) -> r = 5`, (-5, 5), across the short leg (y-axis)
  - L4 `8 + r = 17 + (15 - r) -> r = 12`, (12, -12), across the long leg (x-axis)
  - L5 `3 + 20 + 5 + 12 = 40 = 8 + 15 + 17`, badge 40 at the end of the line
- **recap**: L0 card "3 lines -> 4 touching circles: 1 inside + 1 across each side". L1 card "r from the corner + equal tangents". L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />` (called the way the parent calls it).

## Traps in one line each
A 1: inside circle only · B 6: big circle only, or 1 + 2 + 3 without it · C 7: 1 + 6, only centres (r, r) · D 10: 1 + 6 + 3, left circle (r = 2) missed.

## Thumb
Chip "AMC 10 Practice", hook **"Spot Them All"** ("All" red). Figure: both axes, the slanted line, the lightly filled triangle, the solid green inside circle. No other circles or outlines (they give away where to look), no radii, no 12, no choice row.
Title: "Can You Sum the Radii of These Circles? | AMC 10 Geometry" (challenge pattern; no shared key word with the hook).

## As built
Reveals are keyed to words.json (`wf` / `lineEnd`). `asked` and both pause cards carry the question text (the main pause also the choices; the countdown is scaled 0.78). sol2-cases rows are 56 px (sign rows split, r = -3 note in grey); traps cards are stacked 135 px apart with the C and D tags inside the cards; variant-answer puts each result on its own row under its equation. Thumb: "Spot Them / All".
Review: sol1-big figure is origin (240, 735), 46 px per unit; O/A/B labels only where the voice or equations use them; sol2-cases shows the plugged-in center (3r + 4r − 12) before each simplified row.
