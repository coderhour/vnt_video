# Build brief: 2026-12-28-circle-c-from-two-equations

Question `amc_practice_amc10_mixed_template:c1-721` (AMC 10, level 4). Answer **B = 144/49** (index 1). Variant answer **9/16**.
Parent: `2026-11-29-circle-in-the-gap` (radii 4 and 9 given, answer 36/25, choice C). Reuse its figure code (`Fig`, `FSeg`, `FLab`, `FBr`, `FRight`), `EqSplit`, trap cards and pause layouts.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 56 px in KaTeX rows,
`\dfrac` never `\tfrac`, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with question and figure visible, chime at the END of each reveal line.

Prompt (verbatim): "Circle \(A\) is \(x^2+(y-9)^2=81\) and circle \(B\) is \((x-24)^2+(y-16)^2=256\). Circle \(C\) lies between them and touches the \(x\)-axis, circle \(A\) and circle \(B\), as shown. What is the radius of circle \(C\)?"
Choices: A \(12/7\), B \(144/49\), C \(49/12\), D \(144/25\), E \(25/4\).

## What differs from the parent
- Radii are NOT given: they are read from equations (new scene `sol1-read`, no 5-12-13 triangle). The span 24 comes from the two centers, not from a triangle.
- Radii 9 and 16, span 24, pieces 6√r and 8√r, right answer is choice **B**, not C. Trap stories C and E are new; choice values are all different.
- sol2 first checks that circles A and B touch (24, 7, 25), because the flip rule needs it. Solution 1 does not.
- The figure has axes: x-axis = the line, y-axis through the center of circle A. Circles are named A, B, C inside the figure.
- Variant is given by equations (radii 1 and 9, touch points 0 and 6), not the parent's radii 1 and 4. No marble and no "Nora".
- Letter clash: circles A, B, C and choices A to E. Circle names use the circle's colour (A green, B blue, C violet); choice letters always sit in a chip with their value. The voice always says "circle A" or "choice A".

## Not on screen too early
- Before the pause (intro, question, asked, try1): no radius labels 9 and 16, no centers' coordinates, no 24 mark on the x-axis, no triangle, no roots. Those numbers show only inside the equations.
- 12/7 as √r not before sol1-solve L1; empty box on L2; 144/49 (outside the choice row) and the tick on chip B not before L3.
- Seven twelfths not before sol2 L7. Variant: radii, 0 and 6 not before variant-answer L0; 3/4 not before L2; 9/16 not before L4.

## Figures (x-axis at y = 800; coordinates printed and checked by verify.py)
The bank figure is to scale, so redraw it.
- **F1, off-scale** (intro, question, asked, try1, Thumb): A center (560, 626) r 174; B (912, 622) r 178; C (735, 756) r 44. All three really touch each other and the axis.
  y-axis at x = 560 from y 400 to 830, x-axis from 340 to 1150, labels x and y at the ends. "not to scale" tag under the axis. No ticks and no 0 or 24.
  Using radius 9 or 16 as a ruler lands nearest 12/7 or 49/12. Measuring across against 24 would give about 3 (true of any such drawing), so never draw or mark that span before the pause.
- **F2, true scale, 16 px per unit** (sol1-read L0 on; morph F1 to F2): A (560, 656) r 144; B (944, 544) r 256; C (724.6, 753) r 47. Touch points x = 560, 724.6, 944.
  Pieces 164.6 px (6√r) and 219.4 px (8√r), total 384 px (24). Top of B y = 288, right edge x = 1200. Equation panel from x = 1250.
- **F3, variant, off-scale** (variant, try2, variant-answer): A (600, 680) r 120; B (885.7, 630) r 170; C (730.4, 764.6) r 35.4; y-axis at x = 600. "not to scale" tag.

## Scenes
- **intro** L0: F1 large from frame 0, the two equations as chips next to circles A and B; circle C rolls in along the axis and settles; pill "How big?".
- **question**: F1 moves left, the full prompt card and the choice row are up by ~8 s (on L0). L1 marks circle A's equation and pulses circle A. L2 the same for B. L3 marks the circle C sentence, pulses C. L4 pulses the choices as read.
- **asked**: L0 arrows from an equation to the words "center" and "how big" (words only, no values). L1 dashed vertical from C's center to the axis, labelled `r`.
- **try1**: prompt, choices and F1 (with the `r`), countdown.
- **sol1-read**: L0 morph to F2, both equations on the right panel. L1 in A's equation mark `y - 9` and `81 = 9^2`; center dot, vertical "9". L2 dot at `0` where A meets the axis. L3 in B's equation mark `x - 24`, `y - 16`; dashed 24 across, 16 up to the center.
  L4 `256 = 16^2`, vertical "16", dot at `24` on the axis. L5 bracket `24` under the axis from 0 to 24.
- **sol1-left**: circle B dimmed. L0 segment A to C labelled `9 + r`. L1 short verticals 9 and r, the difference `9 - r` as the vertical leg: triangle (560, 656), (560, 753), (724.6, 753), right angle at (560, 753). L2 flat leg marked `?`, row `?^2 = (9 + r)^2 - (9 - r)^2`.
  L3 row `(81 + 18r + r^2) - (81 - 18r + r^2)`, strike BOTH 81s and BOTH r^2s, then `= 18r + 18r = 36r`. L4 `\sqrt{36r} = 6\sqrt r`, bracket `6√r` under the left piece.
- **sol1-right**: circle A dimmed, B lit. Triangle (944, 544), (944, 753), (724.6, 753), right angle at (944, 753). L0 `(16 + r)^2 - (16 - r)^2`. L1 `= 32r + 32r = 64r`, `\sqrt{64r} = 8\sqrt r`, bracket `8√r` under the right piece.
- **sol1-solve**: L0 brackets on two levels (pieces above, 24 below), `6√r + 8√r = 24`. L1 `14√r = 24`, `√r = 24/14 = 12/7`. L2 `r = (12/7)^2 =` empty box. L3 `144/49` in the box, chime. L4 chip B green with a tick, "a little less than 3".
- **sol2**: L0 F2 without C's triangles, "do A and B touch?" at the A-B contact point. L1 triangle (560, 656), (944, 656), (944, 544), right angle at (944, 656), legs `24` and `7`, row `576 + 49 = 625`. L2 `√625 = 25`, `9 + 16 = 25`, tick.
  L3 the triangle goes; rule card `gap = 2 × √(one radius) × √(the other)`. L4 small row `(9 + r)^2 - (9 - r)^2 = 4·9·r`. L5 three rows `24 = 2·3·4`, `6√r = 2·3·√r`, `8√r = 2·4·√r`.
  L6 `6√r + 8√r = 24` with every term over `2·3·4·√r`, equal factors cancelled. L7 `1/4 + 1/3 = 1/√r = 7/12`. L8 flip chip, `√r = 12/7`, `r = 144/49`. L9 chip "wedged under two touching circles".
- **traps** (one card each): L0 A, `√r = 12/7`, "square it!". L1 C, `7^2/12 = 49/12` struck, "square both, then flip". L2-L3 D, `1/9 + 1/16 = 25/144`, flip, `144/25` struck; green `1/√9 + 1/√16`. L4 E, `(9 + 16)/4 = 25/4` struck.
  L5 `√r = 5/2`, `14 × 5/2 = 35`; a red bar labelled 35 drawn longer than a green bar labelled 24 (ratio 35 : 24).
- **variant**: F3 and a card with both equations; L0 A's equation, L1 B's, L2 the circle C sentence. No choices. **try2**: same, countdown.
- **variant-answer**: L0 radii `1` and `9`, marks `0` and `6` on the axis. L1 brackets `2√r`, `6√r`, and `6` under both. L2 `8√r = 6`, `√r = 6/8 = 3/4`. L3 `r = (3/4)^2 =` empty box. L4 `9/16`, chime.
- **recap**: L0 F2 with both triangles, no numbers. L1 the rule card. L2 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 12/7: stops at √r. C 49/12: 7/12 with only the 7 squared, not flipped. D 144/25: flip rule without roots. E 25/4: (9 + 16)/4.

## Thumb
Chip "AMC 10 Practice", hook **"How Big Is C?"** ("C?" red). Figure F1 with letters A, B, C, circle C shaded violet. No radii, no 24, no choices. Title: "Two Circle Equations Hide a Third Circle | AMC 10 Geometry" (no shared key word).

## As built (differences from the plan above)
- sol1-read: both equations sit in two rows at the top (B's equation is ~840 px wide), figure below at 0.82 scale; the dashed "24 across" runs at B's centre height, "16 up" from the axis.
- sol1-left / sol1-right: zoomed views (x1.25) so every triangle label fits; right panel at x 1290. sol1-right shows the 6√r bracket from the left piece.
- Pause cards: figure shrunk under the choice row (try1) / under the card (try2); "asked" keeps the question card and choices and puts the annotations in a strip at y 745.
- sol2: figure at 0.6 scale on the left; circle C dimmed and its letter hidden until the rule card (L3). Cancelled fractions use per-factor \cancel.
- traps: cards for A, C, D, E in a 2x2 grid; the test (5/2, 14 x 5/2 = 35, bars 35 vs 24) replaces them at L5.
- After review: choices at y 548 (question, asked); try1 = figure at 0.75 with the choices in two rows beside it; sol1-left's "9" is a dimension line outside circle A;
  sol2 L7-L8 in one row; variant-answer has a "not to scale" tag and bracket labels below.
