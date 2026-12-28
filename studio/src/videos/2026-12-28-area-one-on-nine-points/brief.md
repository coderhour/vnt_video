# Build brief: 2026-12-28-area-one-on-nine-points

Question `amc_practice_amc10_geometry_template:c5-088` (AMC 10, level 4). Answer **D = 32** (index 3). Variant (same 9 points, area exactly 2) answer **8**.
Parent: `2026-12-14-tic-tac-toe-triangles` (same problem and choices, AMC 8, level 5). `narration.json` (50 lines) and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, KaTeX rows >= 56 px, `\dfrac` only.
Badge "AMC 10-style · Level 4". Both pauses `Countdown seconds={5}` with the question visible. Chime at the END of each reveal line. `caption_digits` is on.

Prompt (verbatim): "The \(9\) points of a \(3\times3\) square grid are shown, with neighbouring points \(1\) apart. How many triangles with all three corners among these points have area exactly \(1\)?"
Choices: A \(16\), B \(24\), C \(28\), D \(32\), E \(36\).

## What differs from the parent
- question L0-L1 (new wording, prompt card text above), badge and thumb chip (AMC 10), variant, try2 figure, variant-answer, recap L1 and the sign-off.
- Every other line and scene is the parent's, true here word for word. Copy those scenes from its `Composition.tsx` as built (its `review.md` fixes are already in).
- LEFTOVERS to remove: "AMC 8", "Level 5", the parent's prompt text, the 2x4 board, "two rows of four", "eight dots", "2 x 2 x 4", variant answer 16, "Go look for a shelf!", thumb hook "Skinny Ones Count?".

## Figure
Point (gx, gy), (0,0) = top left, gy DOWN -> screen (420 + 200 gx, 200 + 200 gy): x 420/620/820, y 200/400/600, dot r 14, `#333`.
Faint tic-tac-toe lines at x 520/720 and y 300/500 (15 %). Right panel x 1000-1880. The dot spacing is given by the problem, so the grid is drawn true.
Colours: family 1 (legs 1 and 2) `#0cc281`, family 2 (roofs) `#7b61ff`, family 3 (skinny) `#f59e0b`; traps `#ef4343`; correct `#21c45d`. Shelf = 12 px green bar.
Triangles draw side by side from dot to dot; copies STEP from spot to spot with ghosts and a xn counter, never slide or pop in all at once.

## Not on screen too early
- Before the pause (intro, question, asked, try1): no family colours, shelves, counts or area values on example triangles.
- 16 / 8 / 8 only at the end of each family's scene. 32 and a tick on D not before sol1-total L1. `24 + 24 - 16` not before sol2-upright L2, `= 32` on L3.
- Variant: no shelf bars in variant / try2. First 6 on variant-answer L2, second 6 on L3, 4 on L4, `6 + 6 - 4` on L5, `= 8` only on L6.

## Scenes
- **intro** L0: board from frame 0, tag "Sage"; crosses on (0,0), (0,2), (1,2), then a triangle through them; chip "area = 1 ?". No count.
- **question**: L0 crosses become dots; prompt card and all five chips A-E appear together (by frame 240); unit marks "1" on (0,0)-(1,0) and (0,0)-(0,1). L1 highlight "area exactly 1". L2 chips pulse as read. L3 hold.
- **asked**: L0 middle row flashes red "on one line" (no triangle), then (0,0), (1,0), (1,1) draws with a "triangle" tick. L1 "Keep: area = 1 square unit".
- **try1**: pause card, prompt, chips and board visible.
- **sol1-legs**: L0 `Area = \dfrac12 x base x height`, boxed `base x height = 2`. L1 box (0,0)-(2,1) with one diagonal, legs 1 and 2, `\dfrac12 x 1 x 2 = 1`. L2 the second diagonal, four half-boxes in turn, x4. L3 the box steps through lying (0,0)-(2,1), (0,1)-(2,2) and standing (0,0)-(1,2), (1,0)-(2,2); `4 x 4 = 16`, "Family 1: 16".
- **sol1-roofs**: L0 roof (0,0), (2,0), (1,1), long side 2. L1 dashed height (1,1)-(1,0) = 1, `\dfrac12 x 2 x 1 = 1`. L2 rows 1 + 2 + 1 (top row tip down, middle row tip up and tip down, bottom row tip up), then four sideways roofs on the columns; "Family 2: 8".
- **sol1-skinny**: L0 diagonal (0,0)-(2,2) thick. L1 third dot (1,0): base (0,0)-(1,0) = 1, dashed height from (2,2) up to the top row's line = 2, `\dfrac12 x 1 x 2 = 1`. L2 third dots (1,0), (0,1), (2,1), (1,2), x4, then the four for diagonal (2,0)-(0,2) (third dots (1,0), (2,1), (0,1), (1,2)); `4 x 2 = 8`, "Family 3: 8".
- **sol1-total**: L0 `16 + 8 + 8`. L1 `= 32`, D green with a tick.
- **sol2-noshelf**: L0 bars on both legs of (0,0), (2,0), (0,1), tag "shelf". L1 dots (0,0), (1,2), (2,1): one per row, one per column. L2 six mini boards, two straight diagonals marked flat, four triangles. L3 triangle (0,0), (1,2), (2,1) in the 2x2 box, corner areas 1, 1/2, 1; `1 + \dfrac12 + 1 = \dfrac52` and `4 - \dfrac52 = \dfrac32` as two rows.
- **sol2-level**: L0 "not 1" on 3/2, title "Level shelves". L1 bar (0,0)-(2,0), middle-row dots glow, "height 1". L2 `3 + 3 + 3 + 3 = 12` (keep it up through L3). L3 short shelves, two in the top row and two in the bottom row, far row glows, `2 x 2 x 3 = 12`.
- **sol2-upright**: L0 "level: 24", the board turns 90 degrees, "upright: 24". L1 a legs-1-and-2 triangle with both bars, "16 counted twice". L2 `24 + 24 - 16`. L3 `= 32`. L4 cards "Families" / "Shelves".
- **traps**: one card per line. L0 A 16. L1 B 24. L2 C 28. L3 E 36. L4 the four no-shelf triangles tagged `\dfrac32`. D stays green.
- **variant**: the SAME 3x3 board and coordinates, card "Same 9 dots. How many triangles have area exactly 2?" with "2" marked; no choices, no example triangle. **try2**: the same card with the countdown.
- **variant-answer**:
  - L0 the triangle (0,0), (1,2), (2,1) small, tag "no shelf: `\dfrac32`", crossed; then "needs a shelf".
  - L1 `base x height = 4`, then "shelf 2, height 2".
  - L2 bar (0,0)-(2,0), bottom-row dots glow, three triangles step through (third dot (0,2), (1,2), (2,2)), x3; then bar (0,2)-(2,2) with the top-row dots, up to x6; "level: 6".
  - L3 bar (0,1)-(2,1) with "height only 1", crossed; the board turns 90 degrees, "upright: 6".
  - L4 the four triangles on three of the four outer corners step through, each with one level and one upright bar; "4 counted twice".
  - L5 `6 + 6 - 4`. L6 `= 8`, green, chime at the end.
- **recap**: L0 "Area 1: base x height = 2" and "Sort by shape or by shelf, fix double counts". L1 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 16: only the right triangles with legs 1 and 2 · B 24: families 1 and 2, i.e. only triangles with a side of 2 along a row or column (bank note), no skinny ones ·
C 28: `32 - 4`, the four sideways roofs missed · E 36: `32 + 4`, the four no-shelf triangles (area 3/2) added.

## Thumb
Chip "AMC 10 Practice", hook **"Miss None?"** ("None?" red). Figure: the 9 dots with one purple roof (0,0), (2,0), (1,1). No shelf bar, area, count or choices.
Shares no word with the title "Hunt Every Area 1 Triangle on 9 Points".

## As built
Variant and try2 use the same 3x3 board (card "Same 9 dots ... area exactly 2", `QCard v`). Variant-answer: no-shelf 3/2 triangle, shelf 2 x height 2, 3+3 level shelves, board turns 90 degrees (upright 6), four corner triangles counted twice, 6 + 6 - 4 = 8. Thumb hook "Miss None?" with a purple roof.
