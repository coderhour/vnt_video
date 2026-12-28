# Build brief: 2026-12-28-small-ball-between-three

Question `amc_practice_amc10_geometry_template:c5-089` (AMC 10, level 4). Answer **1/3** (choice C, index 2). Variant (radii 9 and 4) answer **12**.
`narration.json` (57 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line.
The bank has no figure. App only: do NOT render video.mp4.

Prompt (verbatim): "Three balls of radius \(1\) rest on a flat table, each touching the other two. A smaller ball also rests on the table and touches all three of them. What is the radius of the smaller ball?"
Choices: A \(\frac{2\sqrt3-3}{3}\), B \(\frac14\), C \(\frac13\), D \(\frac12\), E \(\frac23\).

## Parent: `2026-12-15-ball-under-ball-on-top`. What differs
Its 3D stack, top view and side slice can be adapted: the same pixel sizes work, because only the unit changes (its 6 = our 1).
- Big radius is **1**, not 6. There is **no ball on top**: remove it, its triangle, the center-to-center bracket and the mirror scene.
- We ask for the small radius itself (its answer was the distance 8). No 2, 4, 8, 10, 12 or 48 as lengths from the parent's figure.
- New: the check in `sol1-side` L9-L10, all of `sol2` (4Rr shortcut), all traps, the variant.
- `captions` in `narration.json` overrides fraction and equation captions: use the timeline's `caption`, not the parent's.

## Not on screen too early
- The choice row is allowed in `question` and the try1 card. Otherwise no 1/3 and no green C before `sol1-side` L8.
- 4/3 not before `sol1-top` L8. The tool "4Rr" not before `sol2` L3.
- Small radius is labeled "r" (never a number) in `sol1-side` L1-L7. Intro, question and Thumb show no r value.
- Variant: 13 not before `variant-answer` L1, 5 not before L2, 144 not before L3, 12 not before L5 (L3-L4 label the gap "?").

## Figures (to scale, checked)
**3D view** (intro, question, pause, Thumb): circles, big r 240 px, small r 80 px. Centers A (1220, 489), B (912, 609, front), C (748, 462, back),
small ball (960, 680). Draw back to front: C, A, small ball, B. B covers the WHOLE small ball in this view, so B must be see-through (parent: `bAlpha` 0.5). Table = light ellipse under all.
If a card needs the right half, scale and move the whole group together.

**Top view** (1 unit = 192 px): middle O (560, 470); A (782, 470), B (449, 278), C (449, 662); big disks r 192. Midpoint M of BC = (449, 470).
AM is the height (√3), AO = 2/3 of AM = 2/√3. Show the small ball as a dot at O: its disk would overlap the big ones from above and mislead.
Rows go right of x = 1000.

**Side slice** (1 unit = 300 px): table y = 800; big center A (766, 500) r 300; small center L (420, 700) r 100; corner K (766, 700).
Legs LK (346 px, square 4/3) and KA (200 px, 1 − r); slanted LA (400 px, 1 + r); touching point (507, 650), 100 px from L along LA.
Draw only ONE big ball here: this slice does not pass through the other two centers.
Rows go right of x = 1120.

**Variant** (1 unit = 28 px): table y = 760; small center (500, 648) r 112; big center (836, 508) r 252; corner (836, 648);
table points (500, 760) and (836, 760), 336 px apart. Rows go right of x = 1130.

## Scenes
- **intro**: 3D view from frame 0. L0 pulse the small ball. L1 a "?" beside it.
- **question**: question card + 3D view by about 8 s. L1 label "radius 1" on a big ball. L2 flash the three touching points. L3 highlight the small ball.
  L4 "radius = ?". L5 choice A appears. L6 choices B, C, D, E appear as read (letters visible).
- **asked**: L0 a big and a small ball on a table line, each with an upright arrow "its own radius" (generic: R and r). L1 two touching circles, centers joined, "R + r".
- **try1**: countdown, prompt and choices visible.
- **sol1-top**: 3D view turns into the top view. L1 chip "all centers at height 1". L2 AB = 1 + 1 = 2. L3 triangle ABC, "side 2". L4 dot at O.
  L5 height AM drawn, right angle at M, "AO = ?". L6 BA = 2, half side BM = 1; row `height² = 2² − 1² = 3`. L7 AO = 2/3 of AM with tick marks at the thirds.
  L8 rows `(2/3)² = 4/9`, `4/9 × 3 = 4/3`, label `AO² = 4/3`.
- **sol1-side**: small top view with the cut line A-O, then the slice. L1 r on the small ball and as the height of L. L2 leg KA `1 − r`. L3 leg LK `(gap)² = 4/3`.
  L4 LA `1 + r` through the touching point. L5 `(1 + r)² = (1 − r)² + 4/3`. L6 `1 + 2r + r² = 1 − 2r + r² + 4/3`, strike 1 and r² on BOTH sides.
  L7 `2r = 4/3 − 2r`, then `4r = 4/3`. L8 `r = 1/3`, green, badge C. L9 LA relabeled `1 + 1/3 = 4/3`, `(4/3)² = 16/9`.
  L10 KA relabeled `2/3`; `4/3 = 12/9`, `(2/3)² = 4/9`, `12/9 + 4/9 = 16/9`, tick.
- **sol2**: L0 two unequal balls on a table (reuse the slice, labels R and r). L1 slanted `R + r`. L2 leg `R − r`; row `gap² = (R + r)² − (R − r)²`.
  L3 `= (R² + 2Rr + r²) − (R² − 2Rr + r²)`, strike the R² and r² pairs, `gap² = 4Rr` in a box. L4 two big balls: `4 × 1 × 1 = 4 = 2²`, tick.
  L5 `4 × 1 × r = 4/3`, `r = 1/3`; a note "4/3 from the top view". L6 tip chip "touching balls, same table".
- **traps**: one red card at a time, each with a small figure.
  - L0-L1 **A**: L0 top view with a flat coin r 30 px in the gap (192 px per unit), `2/√3 − 1 = (2√3 − 3)/3`. L1 the slice again: touching point at height 1/2, big ball's middle at height 1.
  - L2-L3 **B**: `4r = 1² → r = 1/4`. L3 top view, two big disks and the small center halfway between them.
  - L4 **D**: four big disks in a square, center to corner √2, `4r = 2 → r = 1/2`.
  - L5 **E**: the small ball with its width marked, `2 × 1/3 = 2/3`.
- **variant**: L0 variant figure, radii 9 and 4 labeled. L1 the two table points pulse, "?" between them. **try2**: countdown, figure and question visible.
- **variant-answer**: L0 upright lines from centers to table points; the gap copied up to the leg. L1 `9 + 4 = 13`. L2 `9 − 4 = 5`.
  L3 `13² − 5² = 169 − 25 = 144`. L4 `4 × 9 × 4 = 144`. L5 `12 × 12 = 144`, gap = **12**, green.
- **recap**: L0 two touching circles, `R + r`. L1 the slice triangle. L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A: flat coins · B: side-to-side gap 1 (between two balls) · D: gap √2 (four balls in a square) · E: the diameter, not the radius.

## Thumb
Chip "AMC 10 Practice", hook **"Guess the Radius"** ("Radius" red). Figure: the 3D view, big, small ball bright, a "?" on it. No r value, triangle or choices.
Title "3 Big Balls Hide a Small One. How Small?" beat "How Big Is the Ball Hiding Inside?": it draws the picture in words and starts with a number.

## As built (Composition.tsx)
Top view uses 1 unit = 170 px with O (560, 480) so the disks clear the chapter pill. The sol1-side slice rows are two-line (expanded form) and fade out at "the small radius"; the check rows (`4^2/3^2` form) and the C badge (top right, 1730, 270) follow. Sol2 figure uses 220 px per unit, rows at x 800. Traps show one red card at a time (right) with its figure (left). Try1 has the question, choices, a small 3D figure and the countdown.

After review: before the pauses the 3D small ball is off scale (62 px against 240) and the variant figure too (150 and 230 px), both marked "figure not to scale" and asserted in verify.py; the exact 1/3 and 9 : 4 figures start in sol1-side and variant-answer. Question card and choices show from the first question frame (233), and stay in asked and try1. Intro lines shortened to fit 8 s. C badge is at (1755, 580).
