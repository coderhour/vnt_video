# Builder brief: 2026-11-19-diagonal-30-by-18

Question `amc_practice_amc8_mock_test_template:c2-175` (no bank figure; draw the grid yourself). Answer **B = 42**
(1 + 29 + 17 = 47 crossings, minus 5 interior grid points = 42; or 6 blocks of 5 by 3, 7 squares each).
Variant (21 by 14) answer **28**. `narration.json` + `verify.py` are the contract: don't change maths or meaning; list any
reworded line. Line numbers are 0-indexed within each scene (L0 = first line). 49 lines. Hook pattern: **guess-first**
(intro L0 asks the viewer to guess the count; no size claim, nothing that rules out a choice).
`caption_digits: true` is set, so captions show "30 by 18", "29", "47"... No `captions` overrides are needed.

Choices (letters fixed): A `36`, B `42`, C `45`, D `47`, E `48`.
Prompt on screen: "A 30 by 18 rectangle is drawn on grid paper made of unit squares, with its sides on grid lines.
A diagonal of the rectangle is drawn. Through the inside of how many unit squares does the diagonal pass?"

## Global rules
- **Never show 42 or "B" as a result before `sol1-points` L6.** Never show 28 before `variant-answer` L3.
  Never show 47 before `sol1-walk` L5 (except in the choices row), 45 / 36 / 48 as results before their trap lines.
- **No running counter of squares** that ticks up as the diagonal is traced (it would sweep through 36 and 42).
  Counts appear only as the stated numbers, popped in on their lines.
- **Before the pause (intro, question, asked, try1):** the 30 by 18 grid with a thin diagonal, labels "30" (bottom) and
  "18" (left side). NO shaded squares, no marked grid points, no blocks. The grid is drawn true to scale (it is grid
  paper: counting the cells is a legitimate way to solve, and 540 unshaded cells can't be read at a glance), so no
  off-scale drawing is needed; just keep the diagonal unhighlighted and the squares unshaded until Solution 1.
- Maths plane, y up: the diagonal runs from the bottom-left corner (0,0) to the top-right corner (30,18), as the voice
  says ("bottom-left to top-right").
- Stage above y ≈ 860 (captions below). Labels and numbers ≥ 48 px. Equation rows on a right panel, one idea per row,
  ending before x ≈ 1880.

## Figure
- Big grid: 30 by 18 cells at 34 px per cell = 1020 × 612 px. Suggested origin (maths (0,0)) at screen (90, 830),
  so the top-right corner (30,18) is at screen (1110, 218). Right panel x ≈ 1170–1880 for rows.
  Screen x = 90 + 34·x, screen y = 830 − 34·y.
- Grid lines thin grey; the rectangle outline darker; diagonal in primary `#0cc281`, 5 px when highlighted.
- Interior grid points on the diagonal (maths coords): (5,3) (10,6) (15,9) (20,12) (25,15). These are the only
  lattice points strictly inside (verify.py). Ends (0,0) and (30,18) are corners, not counted.
- Squares the diagonal passes through: cell (i, j) = [i, i+1] × [j, j+1] is crossed iff
  `3i/5 < j+1 and j < 3(i+1)/5` (exact; use integers: `3*i < 5*(j+1) && 5*j < 3*(i+1)`). 42 cells in total.
- One 5 by 3 block (the first block, cells i 0–4, j 0–2): crossed cells (0,0) (1,0) (1,1) (2,1) (3,1) (3,2) (4,2) = 7.
  The other 5 blocks are the same pattern shifted by (5k, 3k), k = 1..5.
- Variant: 21 by 14 grid (e.g. 40 px per cell = 840 × 560). One 3 by 2 block crosses cells (0,0) (1,0) (1,1) (2,1) = 4.
  Seven blocks shifted by (3k, 2k).

## Scenes
**intro** (chapter "The question"): one line, 14 words. The big grid + thin diagonal on screen from frame 0, "30" / "18"
side labels. Hook text on screen: "How many squares does it cut? Guess!" (no number).

**question**: full prompt card + choices row (A 36, B 42, C 45, D 47, E 48) next to the grid, all up by ~8 s.
L0 "30 by 18" pulses on the labels.

**asked**: L0 name line (no visual change). L1 brace along the bottom "30 wide", along the left "18 tall".
L2 a small inset (zoom) of two squares meeting at a corner with the line touching only the corner point: the
corner-only squares get a red ✗ "corner only: doesn't count", the square the line goes through gets a green ✓
"inside: counts". Draw this inset as a generic 2×2 cell sketch, not a piece of the real diagonal (don't reveal where the
grid points are).

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question + grid still visible.

**sol1-walk** (chapter "Solution 1: count the crossings"):
- L0 a dot (the "rider") at (0,0); the diagonal brightens.
- L1 shade cell (0,0) green; show "1" (row: `1`).
- L2 the rider moves a short way to cross the first grid line (x = 1 at y = 0.6, a vertical line); cell (1,0) shades;
  then crosses y = 1 at x ≈ 1.67 into cell (1,1). Small "+1" pops at each crossing. Stop there (no counter).
- L3 highlight the 29 interior vertical lines (x = 1..29) in secondary `#7b61ff`; label "29 lines". Row: `+ 29`.
- L4 highlight the 17 interior horizontal lines (y = 1..17); label "17 lines". Row: `+ 17`.
- L5 row: `1 + 29 + 17 = 47`, then a "?" badge on "Not quite!".

**sol1-points**:
- L0 zoom to the first grid point (5,3): two lines meet there, the diagonal goes through the crossing.
- L1 at (5,3): both lines flash; the cell (4,2) → (5,3) step shows ONE new square (cell (5,3)) shading, and a label
  "2 lines, 1 new square". Show "counted twice" in red.
- L2 rows: `up 18`, `across 30` (arrows on the grid: across along the bottom, up along the right side).
- L3 row: `18 ÷ 6 = 3`, `30 ÷ 6 = 5` → "3 up for every 5 across"; draw one step-triangle (5 across, 3 up) from (0,0).
- L4 note: "3 and 5 share no factor → whole-number height only every 5 across".
- L5 mark the five points (5,3) (10,6) (15,9) (20,12) (25,15) one by one with dots + labels "5, 10, 15, 20, 25" under
  the x axis; badge "5 grid points".
- L6 row: `47 − 5 = 42`; answer badge "42 → B", highlight choice B; chime at the END of the line. Now shade all 42
  cells green (the strong motion beat; shade block by block, not a counting ticker).

**sol2** (chapter "Solution 2: six small blocks"):
- L0 the five points cut the diagonal into 6 pieces; color the pieces alternately; label "6 pieces".
- L1 draw the 6 block outlines (5 by 3 rectangles from (5k,3k) to (5k+5,3k+3)), each piece as its diagonal.
- L2 rows: `30 ÷ 6 = 5`, `18 ÷ 6 = 3`, "block: 5 by 3".
- L3 zoom into the first block (big, e.g. 100 px per cell). No dots on its inside grid points. Note "3 and 5 share
  no factor".
- L4 in the zoomed block: highlight 4 vertical inside lines, 2 horizontal inside lines; row `1 + 4 + 2 = 7`;
  shade its 7 cells (list above).
- L5 back to the full grid: the corners where blocks touch pulse; note "touch only at corners".
- L6 row: `6 × 7 = 42`.
- L7 shortcut card: "width + height − biggest number that divides both".
- L8 row: `30 + 18 = 48`, `48 − 6 = 42`.
- L9 tip card: "Big shared factor? Solve one block, then multiply."

**traps** (chapter "Common traps"): one red trap card per choice, the sums on the card.
- L0–L1 E: `30 + 18 = 48` (red), note "no fix for the grid points".
- L2 D: `1 + 29 + 17 = 47` (red), note "forgot − 5".
- L3–L4 C: `48 − 3 = 45` (red), note "3 divides both, but 6 is the biggest".
- L5–L7 A: `30 − 6 = 24`, `18 − 6 = 12`, `24 + 12 = 36` (red, strike all three rows including the 36 together);
  then L7 note "takes off 12" vs green "shortcut takes off 6 once: 48 − 6 = 42".

**variant** (chapter "Your turn: 21 by 14"): new 21 by 14 grid, thin diagonal, labels "21" / "14", NO shading,
no grid points, no blocks (draw true to scale, same reasoning as above). Text: "21 by 14 rectangle on grid paper.
Through the inside of how many unit squares does its diagonal pass?"
**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant grid visible.

**variant-answer** (chapter "21 by 14: the answer"):
- L0 row: "biggest number dividing 21 and 14: 7".
- L1 rows `21 ÷ 7 = 3`, `14 ÷ 7 = 2`; draw 7 block outlines (3 by 2) and the 6 inside grid points (3k, 2k), k = 1..6.
- L2 zoom one 3 by 2 block: 2 vertical + 1 horizontal inside lines; row `1 + 2 + 1 = 4`; shade its 4 cells.
- L3 row `7 × 4 = 28`; answer badge 28, chime at line end; shade all 28 cells.
- L4 row `21 + 14 = 35`, `35 − 7 = 28` ✓.

**recap** (chapter "Recap"):
- L0 card: "1 + grid lines crossed − grid points passed".
- L1 card: "width + height − biggest number that divides both".
- L2 `<SignOff start={at(scene, 2, 0.1)} text="Test the rule yourself!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): "How Many Squares?" with "30 × 18" as a smaller label. Figure: the 30 by 18 grid
with the diagonal in bright green, big. No shaded squares, no grid-point dots, no answer, no choices.

## meta.json (step 7)
- title: `30 by 18 Grid, One Diagonal: How Many Squares? | AMC 8 Geometry` (63 chars)
- description:
```
A diagonal is drawn across a 30 by 18 rectangle on grid paper. How many unit squares does it pass through?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on counting the squares a rectangle's diagonal crosses, solved by counting grid-line crossings and by splitting it into small blocks. (Level 5 of 5)
Follow the diagonal square by square and see where it sneaks through a corner.
Then learn a shortcut that works for any rectangle on grid paper, and try a 21 by 14 one yourself.

<chapter lines from tts.py>
```
- pinned_comment: `A 30 by 18 rectangle on grid paper: through the inside of how many unit squares does its diagonal pass? Comment your answer before you watch the solution!`
- created `2026-11-19`, question_id `amc_practice_amc8_mock_test_template:c2-175`, posts `[]`.
