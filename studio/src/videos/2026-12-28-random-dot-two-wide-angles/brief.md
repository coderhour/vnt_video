# Build brief: 2026-12-28-random-dot-two-wide-angles

Question `amc_practice_amc10_counting_template:c1-937` (level 4). Answer **D = π/3 − √3/4** (index 3). Variant (at least one obtuse) answer **π/6 + √3/4**.
Parent: `2026-11-30-obtuse-lens` (AB = 8, BC = 4√3, an AREA). Same two circles, chord, segments and rhombus.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "Rectangle \(ABCD\) has \(AB = 4\) and \(BC = 2\), as shown. A point \(P\) is chosen at random inside the rectangle. What is the probability that both \(\angle APB\) and \(\angle CPD\) are greater than \(90^\circ\)?"
Choices: A `\dfrac{\pi}{3}-\dfrac{\sqrt3}{2}`, B `\dfrac{\pi}{6}-\dfrac{\sqrt3}{8}`, C `\dfrac{\pi}{4}-\dfrac{\sqrt3}{8}`, D `\dfrac{\pi}{3}-\dfrac{\sqrt3}{4}`, E `\dfrac{\pi}{3}-\dfrac{\sqrt3}{8}`.

## What differs from the parent (don't copy its drawing blindly)
- **Slices are 120°, not 60°**, and the triangles M1XY, M2XY are NOT equilateral (sides 2, 2, 2√3). The equilateral ones are M1 M2 X and M1 M2 Y.
- **Solution 2 is turned around.** In the parent the two slices overlap in the lens and cover the rhombus. Here the two slices together ARE the lens, and they overlap in the rhombus, which lies INSIDE the lens.
- The centers are one radius apart, so each circle passes through the other's center. The lens is as tall as the rectangle.
- It is a probability: the lens is divided by the rectangle's area, 8. No choice is an area.
- New trap stories, new variant. No 8-by-4√3 rectangle, no 16π/3, no "choice B" as the answer.

## Figure (to scale, 190 px per unit, left part of the stage; y up in maths, `x_s = 120 + 190x`, `y_s = 720 - 190y`)
- A (120, 720), B (880, 720), C (880, 340), D (120, 340). Labels outside the corners; "4" under AB, "2" right of BC.
- M1 (500, 720), midpoint of AB; M2 (500, 340), midpoint of CD. Both radii 380 px. Clip each circle to the rectangle (its half circle just fits: the arc on AB touches CD at M2).
- Chord y = 530; X (170.9, 530), Y (829.1, 530). Lens: x 170.9 to 829.1, y 340 to 720. It touches AB only at M1 and CD only at M2.
- Sample P for intro, question, asked, variant: maths (2, 1) = (500, 530); both angles obtuse.
- P for sol1-circle, all on the vertical line x = 0.4: on the circle (0.4, 1.2) = (196, 492); inside (0.4, 0.5) = (196, 625); outside (0.4, 1.8) = (196, 378). More points on the circle: (0.8, 1.6) = (272, 416) and (3.2, 1.6) = (728, 416).
  Move P in steps between these, never sweep. No readout of degrees other than 90.
- Colours: circle on AB and its slice/segment `#0cc281`; circle on CD and its slice/segment `#7b61ff`; lens gold; traps `#ef4343`; correct `#21c45d`.
- Equation rows on a right panel, x 960 to 1880.

## Not on screen too early
- Circles, lens, the word "circle", 60°, 120°: not before sol1-circle L1 (circle) and sol1-lens L4-L5 (angles).
- Rhombus fill: not before sol2 L2 (sol1-lens L4 shows only the left equilateral triangle M1 M2 X, L5 adds M1 M2 Y as a faint outline).
- π/3 − √3/4 as a result, a tick on D, 61%: not before sol1-answer L1 / L2. L0 ends on `=` and an empty box.
- Variant answer: not before variant-answer L4. Lens or circles not on the variant / try2 cards.

## Scenes
- **intro**: L0 the figure big, P with a green wedge APB and a purple wedge CPD, a small square corner next to it for comparison; tags "likely?" and "unlikely?".
- **question**: the card and the choice row are both up by L1. L1 marks AB = 4, BC = 2. L2 P drops in "at random". L3 marks both angles "> 90°". L4-L6 chips pulse as read.
- **asked**: L0 "obtuse = more than 90°", wedge APB opens. L1 wedge CPD opens; row `P = good area / whole area` in words ("probability = ..."; P is the point).
- **try1**: countdown, card and figure visible.
- **sol1-circle**: L0 P at (0.4, 1.2) with a right-angle box, "90°". L1 the arc on diameter AB draws; P steps to the two other on-circle points, label "Thales". L2 P inside, "> 90°". L3 P outside, "< 90°". L4 half circle on AB fills light green.
  L5 half circle on CD draws and fills light purple; overlap glows. L6 M1, M2 dots and a radius "2" in each, "half of 4". L7 M1M2 labelled 2; the arcs pulse at M2 and at M1. L8 lens gold, label "lens", height bracket = rectangle's height.
- **sol1-lens**: L0 chord XY. L1 M1 to the chord labelled 1, right-angle box at (500, 530). L2 radius M1Y labelled 2. L3 `2^2 - 1^2 = 3`, half chord `\sqrt3`. L4 triangle M1 M2 X outlined, all sides 2.
  L5 60° at M1 on the left, 60° on the right, then one arc 120°. L6 the lens splits along XY: the UPPER piece belongs to circle 1 (center M1, green), the LOWER one to circle 2 (purple). L7 picture: slice M1XY minus triangle M1XY = upper segment.
  L8 `4\pi`, then `\dfrac13 \cdot 4\pi = \dfrac{4\pi}{3}`. L9 base `2\sqrt3`, height 1, `\dfrac12 \cdot 2\sqrt3 \cdot 1 = \sqrt3`. L10 `\dfrac{4\pi}{3} - \sqrt3`, then `\times 2 = \dfrac{8\pi}{3} - 2\sqrt3`.
- **sol1-answer**: L0 `4 \times 2 = 8`; `\dfrac{8\pi}{3} \div 8` and `2\sqrt3 \div 8` as unfinished rows, then an empty box. L1 the rows finish (`\dfrac{\pi}{3}`, `\dfrac{\sqrt3}{4}`), box fills, D green. L2 "about 61%", lens against the rectangle, "more likely than not".
- **sol2**: L0 green slice from M1 (opens up), purple slice from M2 (opens down), 120° each. L1 their union outline = the lens. L2 rhombus M1 X M2 Y darkens, corners dot one by one. L3 `lens = slice + slice - rhombus`.
  L4 rhombus = triangles M1 M2 X and M1 M2 Y, side 2, height `\sqrt3` each, area `\sqrt3` each, together `2\sqrt3`. L5 `\dfrac{8\pi}{3} - 2\sqrt3`, `\div 8`, "same answer". L6-L7 card "overlap? add, then take away what they share".
- **traps**: L0 E: two slices, one triangle still red, `(\dfrac{8\pi}{3} - \sqrt3) \div 8`. L1 B: only the upper segment, lower one dashed. L2 A: `2\sqrt3 \cdot 1` with the ½ missing in red, `(\dfrac{8\pi}{3} - 4\sqrt3) \div 8`.
  L3 C: the whole half circle on AB minus triangle M1XY, `(2\pi - \sqrt3) \div 8`. L4 180° crossed, 120° ticked; both segments shown.
- **variant**: rectangle, P, two wedges, "at least one obtuse". **try2**: countdown, card visible.
- **variant-answer**: L0 both half circles fill, each labelled `2\pi`. L1 `2\pi + 2\pi = 4\pi`, lens flashes "counted twice", `4\pi - (\dfrac{8\pi}{3} - 2\sqrt3)`. L2 `4\pi - \dfrac{8\pi}{3} = \dfrac{4\pi}{3}`. L3 `-(-2\sqrt3) = +2\sqrt3`.
  L4 `\div 8`, empty box, then at the end `\dfrac{\pi}{6} + \dfrac{\sqrt3}{4}`.
- **recap**: L0 half circle on AB, rule card. L1 lens over rectangle, "overlap ÷ whole area". L2 `<SignOff text="Keep exploring!" />`.

## Traps in one line each (each × 8 = the area it stands for)
A `8π/3 − 4√3`: triangle area without the ½ · B `4π/3 − √3`: one segment · C `2π − √3`: a half circle minus one triangle · E `8π/3 − √3`: only one triangle taken away. Only B is in the bank's notes; the others are "what you'd get".

## Thumb
Chip "AMC 10 Practice", hook **"Likely or Not?"** ("Not?" red). Figure: the 4 by 2 rectangle with its labels, P at the middle, green and purple wedges. No circles, no lens, no 120°.

## As built (Composition.tsx)
Question/asked/pause scenes: card top-left (y 108), small figure (95 px/unit) under it, choice chips at y 694, the "4" label under AB. Pause scenes use a shorter card text and the countdown at x 1640. Sol 1 and 2, traps and variant-answer use the 190 px/unit figure with rows at x 1020. sol1-answer uses the small figure, three rows, the answer box on the right and the chips with D ticked. Cues come from words.json (`wf`, throws if a phrase is missing). Thumb: "Likely or Not?".
