# Build brief: 2026-12-28-six-blocked-points-grid-paths

Question `amc_practice_amc10_mixed_template:c1-468` (level 4). Answer **C = 207** (index 2). Variant (wall y = x - 1) answer **132**.
Parent: `2026-11-19-paths-under-diagonal` (reuse `lat.tsx`, `bits.tsx`, `parts.tsx` and its scene layouts).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question and figure visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A path goes from \((0,0)\) to \((5,5)\). Each step moves \(1\) unit right or \(1\) unit up. The path never goes below the line \(y = x - 2\). How many such paths are there?"
Choices: A \(42\), B \(45\), C \(207\), D \(210\), E \(252\).

## What differs from the parent
- The forbidden side is BELOW the line (bottom-right corner), not above the diagonal. Wall y = x - 2, dashed mirror y = x - 3 (parent: y = x and y = x + 1).
- Twins end at (8, 2), outside the grid to the RIGHT (parent: (4, 6), above). There are 45 bad paths, not 210.
- On the wall a point copies the number on its LEFT (parent: the number below). The table has six full rows; the answer is only at (5, 5).
- Choices, traps and variant are all new. Leftovers to grep for: "(4, 6)", "(3, 7)", "(6, 4)", "x + 1", 14, 32, 126, 168, "Choice C ... forty-two", "above the diagonal", "AMC 8". (42 and 210 are here only as traps A and D.)

## Figure (maths plane, y UP, all checked in verify.py)
- Lattice 0..5 by 0..5, plain unit grid, axis ticks 0-5, start (0, 0), end (5, 5).
- **Wall** y = x - 2, solid green `#0cc281`, from (2, 0) to (5, 3). Points on it, (2,0) (3,1) (4,2) (5,3), are ALLOWED: normal dots.
- **Blocked**: exactly six points (3,0) (4,0) (5,0) (4,1) (5,1) (5,2), dimmed. Shade the triangle (2,0) (5,0) (5,3) grey, tag "off limits".
- **Dashed line** y = x - 3, purple `#7b61ff`, through (3,0) (4,1) (5,2) (6,3); only from sol2-flip L0. For sol2-flip widen the lattice to x = 8
  (columns 6-8 faint, unit ~ 100 px, clear of the right panel).
- Good path green, bad path red `#ef4343`, flipped part purple. Paths step dot to dot, never cut across a cell.
- Table numbers in round badges at the points, >= 48 px where they fit (207 needs a wider badge); blocked points show a grey 0.
- Rows of KaTeX: `\dfrac`, no binomial notation, no "choose".

## Not on screen too early
- 6 "blocked" count: fine from the intro. No path counts before sol1-rule. 45 and 207 only inside the choice row until their lines.
- 117 not before sol1-fill L7, where (5,5) shows "?" and `117 + 90 = ?`. 207 or a tick on C not before sol1-fill L8.
- Dashed line and (8, 2) not before sol2-flip L0 / L3. In sol2-flip L2 the landing point has no label.
- Variant: no dashed line, 252, (7, 3) or 120 before variant-answer L0 / L1 / L2 / L4. 132 not before L6 (L5 shows `252 - 120 = ?`).

## Scenes
- **intro**: L0 grid, wall and shaded corner from frame 0; the six blocked dots pulse on "six points"; a green path walks up the left part.
- **question**: L0 corners pulse. L1 card with the rule; wall labelled `y = x - 2`. L2 "How many such paths are there?" and the five choices (the card AND choices must already be readable by frame 240; pulse them here). L3 nothing new.
- **asked**: L0 "10 steps = 5 right + 5 up" with R / U chips. L1 from the corner (0,0) two steps right to (2,0), then stair ticks (1 across, 1 up) along the wall.
  L2 green path R R U R U R U U U R, touches at (2,0) (3,1) (4,2), tick; then red path R R R U U R U U R U, its step to (3,0) flashes, cross. L3 goal card "stay on or above the line".
- **sol1-rule**: L0 "?" badge at (2,3), title "number = good paths that reach this point". L1 arrows into it from (1,3) and (2,2). L2 rule `point = left + below`.
  L3 six grey 0s. L4 bottom row (0,0) (1,0) (2,0) = 1, 1, 1; left column = 1 six times. L5 at (3,1): the 0 below at (3,0) flashes, arrow from (2,1); rule box adds "on the line: copy the left number" (badges empty, no 3 yet).
- **sol1-fill**: fill left to right on the spoken words, with the mini sum beside the grid.
  L0 row 1: 1, 2, 3, copy 3. L1 row 2: 1, 3, 6, 9, copy 9. L2-L3 row 3: 1, 4, 10, 19, 28, copy 28. L4-L5 row 4: 1, 5, 15, 34, 62, 90.
  L6-L7 row 5: 1, 6, 21, 55, 117, "?". L8 `117 + 90 = 207`, corner badge grows, C green, chime.
- **sol2-all**: as parent. L0 boxes `all - bad = good`. L1 ten step chips, 5 marked up. L2 top of the fraction. L3 `(10*9*8*7*6)/(5*4*3*2*1) = 252` into the "all" box.
- **sol2-flip**: L0 red path R R U R R U U R U U = (0,0) (1,0) (2,0) (2,1) (3,1) (4,1) (4,2) (4,3) (5,3) (5,4) (5,5); its step (3,1) to (4,1) flashes, dashed line draws, ring at (4,1).
  L1 the rest flips to purple (4,1) (5,1) (6,1) (6,2) (7,2) (8,2), chip "R -> U, U -> R". L2 dotted segment (5,5) to (8,2), square to the dashed line, crossing it at (6.5, 3.5); arrows "3 right", "3 down".
  L3 label `(8, 2)`, tag "twin". L4 fresh purple path R R R U R R R R U R = (0,0) (1,0) (2,0) (3,0) (3,1) (4,1) (5,1) (6,1) (7,1) (7,2) (8,2); tags "starts above" at (0,0), "ends below" at (8,2).
  L5 ring at (3,0); the rest flips back to red (3,0) (4,0) (4,1) (4,2) (4,3) (4,4) (5,4) (5,5); "bad path <-> path to (8, 2)".
- **sol2-count**: L0 ten chips, 2 marked up. L1 `(10*9)/(2*1) = 45` into the "bad" box. L2 `252 - 45 = 207`. L3 "table" vs "mirror" chips, "huge grid? use the mirror".
- **traps**: one card per line, grid on the left. L0 A 42: the diagonal y = x drawn red from corner to corner next to the real green wall. L1 B 45: `bad paths = 45`, box "252 - 45" with the missing step marked.
  L2 D 210: diagonal again, a red path dipping under it but on or above the wall (R U R R U U R U R U dips to (3,1), which is allowed); `252 - 42 = 210` as a side note.
  L3 E 252: wall and shading fade, "ignored the line". L4 habit card: a path touching the wall with a tick, the dashed line one step lower labelled "flip here".
- **variant**: L0 same grid, wall slides from y = x - 2 to y = x - 1, from (1,0) to (5,4); no slanted line stays behind; label `y = x - 1`. L1 "Touching is fine. How many paths?"; ten points below it are shaded.
- **variant-answer**: L0 `all = 252`. L1 dashed y = x - 2 draws, tag "our old line". L2 lattice widens to x = 7; (5,5) to (7,3), midpoint (6, 4) on the dashed line; "2 right", "2 down"; label `(7, 3)`.
  L3 ten chips, 3 marked up. L4 `(10*9*8)/(3*2*1) = 120`. L5 `252 - 120 = ?`. L6 `= 132`, green, chime.
- **recap**: L0 mini table corner with `left + below` and grey 0s. L1 mini picture: red path, dashed line, purple tail, "all - twins". L2 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 42: wall on the diagonal y = x · B 45: only the bad paths · D 210: paths that dip below the diagonal (252 - 42) · E 252: no wall at all.

## Thumb
Chip "AMC 10 Practice", hook **"Don't Cross the Line!"** ("Line!" red). Figure: the 5 x 5 grid, green wall, shaded corner, a green path that touches the wall. No numbers, no dashed line, no twin.

## TTS watch-outs
"eight, two" and "seven, three" may merge; if flagged, use "eight across, two up" and keep the caption.

## As built (differences from the plan above)
- Layout: `LS` 130/770/u110 (5x5), `LF` widened to x = 8 for sol2-flip / sol2-count (panel x 960), `LW` widened to x = 7 for variant-answer (panel x 885).
- Wall label `y = x − 2` is rotated along the wall (`WallLbl`); the "off limits" pill sits right of the grid (question, asked, variant only).
- sol1-fill keeps one mini-sum on screen at a time (`FillSeq` swaps hard, no crossfade), the corner badge grows to 207 at the spoken word; sol2-all builds `10 × 9 × 8 × 7 × 6` term by term on the spoken words.
- Traps: the diagonal y = x is dashed red (A and D), D's red path is `R U R R U U R U R U` (dips to (3, 1), on the wall); habit card draws the dashed line (3, 0)-(5, 2) with "flip here".
- Recap: left card is a 3 x 2 mini lattice (`left + below`, grey 0 at (3, 0)); right card is the 5 x 5 flip picture with the line extended to x = 8.
- Review: trap B shows only the wall and a red bad path (no diagonal); the flip back rings only (3, 0) and the whole path turns red; variant-answer shows (7, 3) only when it is spoken, under the point.
