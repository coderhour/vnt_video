# Build brief: 2026-12-28-altitudes-meet-13-20-21

Question `amc_practice_amc10_geometry_template:c1-430` (level 4). Answer **B = 16/3** (index 1). Variant (AB 25, AC 17, BC 28) answer **13/3**.
Parent: `2026-11-30-orthocenter-corner-sum` (AH + BH + CH, sides 25-40-39). `narration.json` (55 lines) and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Triangle \(ABC\) has \(AB=13\), \(AC=20\) and \(BC=21\). Its altitudes meet at \(H\). What is \(AH\)?"
Choices: A \(\frac{8}{3}\), B \(\frac{16}{3}\), C \(\frac{20}{3}\), D \(\frac{65}{6}\), E \(\frac{65}{3}\).

## What differs from the parent
- **Labels moved:** A is the TOP corner, B bottom left, C bottom right. D is the foot of the altitude from A on BC (the parent drops it from B onto CA).
- Only ONE distance is asked (AH). Never draw BH or CH as goals, never "AH + BH + CH", never a sum row.
- Triangles 5-12-13 and 12-16-20 (the parent: 7-24-25 and 24-32-40). The slopes -3/4 and 4/3 are the same as the parent's, truly so.
- New: a "which piece?" beat (DH or AH) in sol1-dist, all four trap stories, the variant.

## Not on screen too early
- Before sol1-split: no D, no 12, no split of BC, no O or M, no grid. Prompt and choices are the only numbers.
- Height of H: "?" until sol1-h L5. 16/3 and a tick on B not before the end of sol1-dist L2 (L1 shows `36/3` only; L2 shows `(36 - 20)/3` first).
- `OM = 16/6` not before sol2-calc L4. 8/3 as a length not before traps L1.
- Variant: 15, 20 | 8 not before variant-answer L0; 32/3 not before L3; 13/3 not before L5 (L4 shows `45 - 32 = 13` only).

## Figures
**Fig 1, before the pause (intro, question, asked, try1): OFF SCALE, px, y down.** A (526, 282), B (250, 780), C (850, 780), H (526, 600).
H is the true meeting point of this drawn triangle. Any side label used as a ruler gives AH about 7.3, 10.7 or 11.1, never nearest 16/3 (asserted). Small "not to scale" tag.
Scale it as one piece if it must shrink. Foot of the altitude from A stays unlabelled.

**Fig 2, solution 1 and traps: to scale, 42 px per unit, y up, D at px (300, 780).** D (0, 0), A (0, 12) -> (300, 276), B (-5, 0) -> (90, 780), C (16, 0) -> (972, 780),
H (0, 20/3) -> (300, 500). Foot from B on AC (2.56, 10.08); foot from C on AB (-1.89, 7.46). Right panel from x ~ 1060.

**Fig 3, solution 2: same triangle, 32 px per unit, D at px (330, 585)** so the circle fits. A (330, 201), B (170, 585), C (842, 585), H (330, 372),
O (5.5, 8/3) -> (506, 500), M mid BC (5.5, 0) -> (506, 585), N mid AC (8, 6) -> (586, 393), P mid AB (-2.5, 6) -> (250, 393). R = 65/6 -> 347 px (circle y 153 to 847).

**Fig 4, variant-answer: to scale, 30 px per unit, D at px (680, 760).** A (0, 15) -> (680, 310), B (-20, 0) -> (80, 760), C (8, 0) -> (920, 760), H (0, 32/3) -> (680, 440).

Angle A is about 76 degrees and H is inside; the only right angles are at the feet of altitudes and at M, N, P. Mark those only.
Label H to the right of AD and D below BC; O to the right of its dot.

## Scenes
- **intro** (L0): Fig 1 from frame 0, three dashed altitudes, H pulses, a "?" on AH. No side labels yet.
- **question**: L0 full question card and choice row are up. L1 labels 13, 20, 21 pop as said. L2 altitudes redraw to H, AH glows, `AH = ?`. L3-L5 light each choice as read, all in one neutral colour.
- **asked**: L0 only the altitude from A, with its right-angle mark. L1 all three meet at H, tag "orthocenter"; AH glows.
- **try1**: pause card.
- **sol1-split**: L0 Fig 2, altitude AD draws, label D, right-angle mark. L1 shade ABD green and ADC purple, AD bold. L2 two loose cards `(5, 12, 13)` and `(12, 16, 20)`, small note "= (3, 4, 5) x 4" on the second.
  L3 they slide together on the leg 12; base `5 + 16 = 21`. L4 labels AD 12, BD 5, DC 16 lock onto Fig 2; note "3 sides fix a triangle".
- **sol1-h**: L0 light grid, D at the origin, ticks -5, 16, 12. L1 H on AD with a "?" height. L2 altitude from B draws to AC, right-angle mark there.
  L3 run/rise on AC: 16 across, 12 down; row `-12/16 = -3/4`. L4 row `slope 4/3`. L5 step triangle from B: 5 across, climb `5 x 4/3 = 20/3`; H locks in.
  L6 altitude from C draws through the same H, green check; label DH 20/3.
- **sol1-dist**: L0 AD splits at H: lower piece DH tagged 20/3, upper piece AH tagged "?". L1 brace on AD, `12 = 36/3`. L2 `AH = (36 - 20)/3 = 16/3`, B green, chime.
- **sol2-copy**: Fig 3, no grid. L0 O with three equal radii. L1 M, N, P, joined as the upside-down copy (purple). L2 perpendicular lines through M, N, P meet at O.
  L3 parallel pairs NP and BC, MP and AC, MN and AB; the same lines get right-angle marks on the copy's sides. L4 tag "O = orthocenter of the copy", curved arrow A to M.
  L5 AH and OM in one colour, row `AH = 2 OM`.
- **sol2-calc**: L0 circle, radius R. L1 `Area = 1/2 x 21 x 12 = 126`. L2 `R = (13 x 20 x 21)/(4 x 126) = 65/6`. L3 triangle OMB: right angle at M, OB = 65/6, MB = `21/2 = 63/6`.
  L4 `65^2 - 63^2 = 16^2`, `OM = 16/6`. L5 `AH = 2 x 16/6 = 32/6 = 16/3`, "matches" check. L6 pill "no nice grid? use O".
- **traps**: choice row plus Fig 2 with O and M added (px O (531, 668), M (531, 780)); each wrong chip turns red with its length drawn. L0 DH = 20/3. L1 OM = 16/6 = 8/3. L2 AO = R = 65/6. L3 `2R = 65/3` (twice AO). B stays green at the end.
- **variant**: text card only, no figure: AB = 25, AC = 17, BC = 28, `AH = ?`. **try2**: pause card with it.
- **variant-answer**: Fig 4. L0 AD 15, BD 20, DC 8. L1 cards `(15, 20, 25)` and `(8, 15, 17)`, base `20 + 8 = 28`. L2 AC: 8 across, 15 down, slope `-15/8`, then `8/15`.
  L3 `20 x 8/15 = 160/15 = 32/3`, H locks in. L4 `15 = 45/3`, `45 - 32 = 13`. L5 `AH = 13/3`, green, chime.
- **recap**: L0 mini Fig 2 with the height arrow of H. L1 AH and DH in two colours. L2 rule card `AH = 2 OM` with O and M. L3 `<SignOff text="You have got this!" />`.

## Traps in one line each
A 8/3: OM, not doubled · C 20/3: DH, H's height above BC · D 65/6: the circumradius R = AO · E 65/3: 2R instead of 2 OM.

## Thumb
Chip "AMC 10 Practice", hook **"How Far Down?"** ("Down?" red). Fig 1 big with labels 13, 20, 21, dashed altitudes, bold H, "?" on AH. No D, no 12, no choices.
Title: "A 13-20-21 Triangle: Where Is H? | AMC 10 Orthocenter" (no shared key word). Runner-up "Three Altitudes, One Crossing: Find AH" was too close to `2026-12-25-altitudes-cross-radius-13`.

## As built (differences from the plan above)
- Fig 2 is drawn with D at px (328, 766) and Fig 4 with D at (720, 760) (everything else unchanged), so the B labels stay inside x >= 40.
- Choices and question card are visible from frame 0 of `question`, `asked` and both pauses; the pause shows Fig 1 scaled to 0.62 (labels grown to stay 48 px+) so the countdown fits.
- Tags for DH / AH sit to the right of AD (never on the AB edge); sol1-dist has no brace, only the tick "12" at A and the row `12 = 36/3`.
- Wrong-choice figures in `traps`: DH (violet), OM (blue, with O and M), AO (amber); the 2R trap is the row only (2R would leave the stage).
- All reveals are keyed to `words.json` through `wf(...)` (throws when a phrase is missing). Thumb: "How Far Down?" as planned.
- After review: sol1-h ends on a `DH = 20/3` box; in sol1-dist the 16/3 tag sits outside AC with a leader line; in sol2-copy O's label moves outside the copy; the pause has no "?" on AH but has the "not to scale" tag.
