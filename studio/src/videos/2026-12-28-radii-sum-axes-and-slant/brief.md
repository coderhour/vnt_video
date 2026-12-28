# Build brief: 2026-12-28-radii-sum-axes-and-slant

Question `amc_practice_amc10_mixed_template:c4-086` (AMC 10, level 4), answer **E = 12** (index 4). Variant (8x + 15y = 120) answer **40**.
Parent: `2026-12-22-four-circles-three-lines`. Same three lines, same circles, same scene ids: reuse its Composition.tsx for the figure and both solutions.
`narration.json` and `verify.py` are the contract. 58 lines, 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}`, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "What is the sum of the radii of all circles that are tangent to the x-axis, the y-axis and the line \(3x + 4y = 12\)?"
Choices: A \(1\), B \(6\), C \(7\), D \(11\), E \(12\).

## What differs from the parent (leftovers to hunt for)
- Choices: the parent has A 1, B 6, C 11, D 12, E 15. Here 12 is **E**, 11 is **D**, 7 is new (C), and there is NO 15 as a choice.
- question: names the axes (parent: x = 0, y = 0), 4 lines instead of 5 (no "is drawn" line). Show the prompt verbatim.
- sol2-setup has a new L4 (where the 5 comes from). sol2-cases has no "same sum" line (4 lines).
- sol2-bonus is reordered: L0 the sum and the perimeter, L1 every right triangle, L2 when to pick this way.
- traps: 4 lines, in order A, B, C, D. No E card and no bottom-left-corner line.
- variant is 8-15-17 (parent 5-12-13, sum 30). Sign-off is "You have got this!".

## Figure (maths plane, y up; one helper `P(x, y)`)
- O (0, 0), B (4, 0) on the x-axis, A (0, 3) on the y-axis, AB = 5. Label only O, A, B. Right-angle mark at O, triangle lightly mint.
- Full view: u = 40 px, origin at screen (328, 598), so screen = (328 + 40x, 598 - 40y). Clip box x 160..820, y 114..850. (The parent uses oy 590, where its CLIP top, y 114, cuts the big circle's top.) Right panel x 900..1880.
- Draw full lines, clipped to the box, not just the triangle.
- Circles (centre, r, touch on AB): inside green `#0cc281` (1, 1), 1, (1.6, 1.8). Big purple `#7b61ff` (6, 6), 6, (2.4, 1.2).
  Left orange `#f59e0b` (-2, 2), 2, (-0.8, 3.6), beyond A. Low blue `#3b82f6` (3, -3), 3, (4.8, -0.6), beyond B. Never red (red = traps).
- Each circle touches the axes at (x of centre, 0) and (0, y of centre). To scale, nothing misleading; all asserted in verify.py.
- Zoomed views for sol1-inside / -left / -low at u 55-60, centred on the circle; sol1-big stays at u = 40.
- Variant: O, B (15, 0), A (0, 8). Triangle view u = 40, origin (200, 620), for variant, try2 and variant-answer L0. Full view with circles: u = 11, origin (290, 560).
  Circles: (3, 3) r 3, (20, 20) r 20, (-5, 5) r 5, (12, -12) r 12.

## Not on screen too early
- Only the inside circle before sol1-where. The other three: "?" spots at sol1-where L3, each circle itself only from its own scene's L0.
- No radius value before its solving line (r = 1 sol1-inside L2, 6 sol1-big L2, 2 sol1-left L3, 3 sol1-low L3).
- 12 as a sum not before sol1-answer (it is in the equation and in the choice row, unmarked). 3 + 4 + 5 = 12 not before sol2-bonus L0.
- Variant: no circles and no radii before variant-answer; 40 not before L5. No perimeter hint on the variant card.

## Scenes
- **intro**: three lines, triangle and green circle from frame 0. L0 big "How many circles touch all 3 lines?". L1 pill "Guess now!".
- **question**: L0 name line, prompt card already up. L1 each line lights up as named, chips `x-axis`, `y-axis`, `3x + 4y = 12`. L2 "sum of the radii" marked; small inset, a circle just touching a line, "tangent". L3 choice row A 1, B 6, C 7, D 11, E 12.
- **asked**: L0 points (4, 0) = B and (0, 3) = A light up. L1 side labels OA 3, OB 4, AB 5.
- **try1**: countdown, question and figure visible, green circle only.
- **sol1-where**: L1 shade the 7 pieces in turn: triangle, 3 corner pieces (grey), 3 across the sides (light purple). L2 corners get a cross, small circle in one missing the third line. L3 four "?" spots.
  Corner pieces: x < 0 and y < 0; x < 0 and above line AB; y < 0 and above line AB.
- **sol1-tools**: L0 generic circle in the corner of the axes, dashed r x r square. L1 outside point, two touching segments with equal ticks.
- **sol1-inside**: L0 touch points (r, 0), (0, r). L1 `4 - r` from B, `3 - r` from A, equal partners on AB. L2 `(4 - r) + (3 - r) = 5`, `7 - 2r = 5`, `r = 1`.
- **sol1-big**: L0 purple circle draws. L1 `r - 4` beyond B, `r - 3` beyond A, equal partners meeting on AB. L2 `(r - 4) + (r - 3) = 5`, `2r = 12`, `r = 6`.
- **sol1-left**: L0 orange circle. L1 A to (0, r): `3 - r`. L2 B to (-r, 0): `4 + r`. L3 B to A to the touch point: `5 + (3 - r)`; `4 + r = 8 - r`, `r = 2`.
- **sol1-low**: L0 blue circle. L1 A to (0, -r): `3 + r`. L2 A to B to the touch point: `5 + (4 - r)`. L3 `3 + r = 9 - r`, `r = 3`.
- **sol1-answer**: full view, all four circles, `1 + 6 + 2 + 3 = 12`, badge E 12.
- **sol2-setup**: L0 title "distance to a line". L1 centres (±r, ±r) on dashed diagonals. L2 dashed perpendicular from a centre to AB, `= r`. L3 `distance = \dfrac{|3x + 4y - 12|}{5}`, "drop the sign" on the bars. L4 `5 = \sqrt{3^2 + 4^2}`, the 3 and 4 linked to 3x and 4y.
- **sol2-cases** (rows; matching circle lights up):
  L0 `(r, r): |7r - 12| = 5r`, then `7r - 12 = 5r -> r = 6` and `12 - 7r = 5r -> r = 1`.
  L1 `(-r, r): |r - 12| = 5r`, `12 - r = 5r -> r = 2` (small grey: `r - 12 = 5r` gives r = -3, not a radius).
  L2 `(r, -r): |-r - 12| = 5r`, `r + 12 = 5r -> r = 3`. L3 `(-r, -r): 7r + 12 = 5r`, no positive r, cross; dashed grey ghost circle centre (-1.5, -1.5) r 1.5 with a cross.
- **sol2-bonus**: L0 `1 + 6 + 2 + 3 = 12` and `3 + 4 + 5 = 12`, sides pulse. L1 card "Every right triangle: the 4 radii add up to the perimeter". L2 pill "Hard to draw? Use the distance formula".
- **traps** (red cards, mini figure, missed circles greyed): L0 A `1`, inside only. L1 B `1 + 2 + 3 = 6`, purple greyed. L2 C `1 + 6 = 7`, orange and blue greyed. L3 D `2 + 3 + 6 = 11`, green greyed.
- **variant**: L0 the two axes and `8x + 15y = 120`, triangle without lengths (8 and 15 are first shown in variant-answer L0, with where they come from), no circles. L1 "Sum of the radii?". **try2**: countdown, same card.
- **variant-answer**: L0 sides 8, 15, 17. L1 `(15 - r) + (8 - r) = 17 -> r = 3`. L2 `(r - 15) + (r - 8) = 17 -> r = 20`. L3 `15 + r = 17 + (8 - r) -> r = 5` (left circle). L4 `8 + r = 17 + (15 - r) -> r = 12` (low circle).
  L5 full view u = 11 with all four, `3 + 20 + 5 + 12 = 40 = 8 + 15 + 17`.
- **recap**: L0 "3 lines making a triangle -> 4 touching circles: 1 inside + 1 across each side". L1 corner square + equal ticks. L2 `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 1: inside circle only · B 6: misses the big circle (1 + 2 + 3) · C 7: misses the two across the legs (1 + 6) · D 11: misses the inside one (2 + 3 + 6).

## Thumb
Chip "AMC 10 Practice", hook **"What Touches All Three?"** ("Three?" red); no key word shared with the title "Two Axes, One Line: Add Up the Radii".
Figure: the three lines, triangle lightly filled, and the green circle, big. No radii, no other circles or "?" spots, no choice row. (Parent's "Think It's Just 1?" rules out the trap: don't reuse it.)

## As built (differences from the plan above)
- Choice row and question card are on question, asked and both pause cards (pause: countdown shrunk with `SmallCountdown`, label "Pause!"); the variant card is on try2.
- sol1-where: inside circle drawn at L3 "inside", "?" spots at "across"; sol2-cases: 9 rows (the grey `r - 12 = 5r -> r = -3` row is there), no sum row; extra rows `7 - 2r = 5`, `2r - 7 = 5`, `= 9 - r` so no step is skipped.
- Reveals are keyed to `words.json` (`wf`, throws when a phrase is missing); variant circles are drawn when their radius is spoken.
- Thumb: "What Touches / All Three?" with the three lines, the triangle and the green circle (u = 60).
