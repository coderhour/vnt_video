# Build brief: 2026-11-30-three-color-board

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-108` (difficulty 5). Answer **768**
(third choice, index 2, "Choice C"). Variant (4 rows × 8 columns, same rules) answer **3072**.
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS and
list every reworded line). `caption_digits` is on, plus a `captions` map. Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Each square of a \(5\times5\) board is colored red, white or blue. Squares
that share a side must have different colors, and every \(2\times2\) block of four squares must contain all three colors.
How many colorings are possible?" Choices (in order): 48, 384, 768, 1536, 2304 (lettered A–E).

Hook pattern: **surprise** (true, checkable: the 9 squares of the top row + left column decide everything; verify.py
checks the bijection). Sign-off: "Keep that pencil moving!" (`SignOff text="Keep that pencil moving!"`).
Thumb hook: **"How Many Boards?"** (shares no word with the title "25 Squares, Only 9 Real Choices | AMC 10 Grid Coloring").

## Global rules
- Question card + choice row on screen by ~8 s: both appear at question L1 ("Hi, I'm Vantee."); L6 only highlights each chip as said.
- Never show 768 (or a ✓ on chip C, or "48 × 16") before sol1-total L3. Never show 3072 or "384 × 8" before variant-answer L4/L5.
  Before the pause (intro → try1) show no filled-in board except the intro's free-square highlight (no colors there,
  just outlines), no 48, no 16, no forced-square rule.
- Shown == said: every number spoken is on screen in that line, and no extra numbers (e.g. intro shows 25 and 9, NOT 16).
- Reveal lines: sol1-total L3 ("Seven hundred sixty-eight!") and variant-answer L5 ("Three thousand seventy-two!") are
  their own lines; chime at the END of each; chip C turns green with ✓ on sol1-total L3 (the one strong motion beat).
- Trap cards red `#ef4343`; correct green `#21c45d`. Numbers ≥ 48 px, KaTeX ≥ 56 px.
- **Never use letters R / W / B on screen** (B collides with choice B). Colors are shown as filled squares only;
  write "red / white / blue" in words where a label is needed.
- **Square colors** (distinct from UI red/green): red `#e5484d`, white `#ffffff` with a 3 px `#333` border
  (so it reads as a color, not as empty), blue `#3b82f6`. **Empty / not-yet-colored** cells: no fill over a pale
  `#eef1f4` tint, dashed `#b8c0c8` border. Never confuse white with empty: white always has the solid dark border.
- Off-scale check: no lengths; the board must be exactly 5 × 5 equal square cells. Nothing to mislead.

## Shared visual: `Board` component
Rows × cols square cells (main: 5 × 5, cell 110 px → 550 × 550, top-left at (170, 190) when on the left of the stage;
right panel for maths/close-ups x 820–1860). Prop `cells: string[]` with 'R' / 'W' / 'B' / '.' (empty) internally only.
Cell pop-in animation for coloring (scale 0.8 → 1, 8 frames); step from cell to cell, never tween colors.
Close-up `Block2` component: a 2 × 2 block at cell 140 px for the case studies, with a "?" in the target cell.
`Wheel` component (sol2): three discs (red top, white bottom-right, blue bottom-left, Ø 90 px, white with dark border)
on a circle of radius 120, curved arrows red→white→blue→red labelled "forward" (green-ish secondary `#7b61ff` arrows),
a dashed reverse arrow labelled "back".

**Board A** (the worked board used in sol1 and sol2; valid, checked):
```
row1: R W B R W
row2: W B R W B
row3: R W B R W
row4: B R W B R
row5: R W B R W
```
Turns (row above → row): row2 forward, row3 back, row4 back, row5 forward (forward = red→white→blue→red).

## Scenes
**intro** (L1, ≤ 8 s). Empty 5 × 5 board centered (cell 110, top-left (685, 170)) from frame 0. On "Twenty-five squares"
a label "25 squares" above/right. On "only choose nine" the top row (5 cells) and left column (4 cells below the corner)
get a thick primary `#0cc281` outline + "9" badge; the other 16 cells dim (no number on them). No colors yet.

**question** (L1–L6). Board slides to the left (top-left (170, 190)); question card (bank prompt, KaTeX) right panel
x 820–1860, y 160–620; choice chips row 48 · 384 · 768 · 1536 · 2304 at y ≈ 700 (each ≥ 48 px). All up at L1.
L3: flash one pair of side-sharing cells. L4: flash a 2 × 2 block outline. L6: chips highlight in turn.

**asked** (L1–L3). Two rule cards right panel: (1) two neighboring cells red|blue with "≠" (horizontal pair and vertical pair),
(2) a 2 × 2 red/white checkerboard (red, white / white, red) with a red ✗ "only 2 colors" on L2. L3: "goal: count boards
that pass both" pill.

**try1** pause: `<Countdown seconds={5}>`, question card + empty board still visible.

**sol1-edges** (chapter "Solution 1: one square at a time").
L1: arrow path left→right, top→bottom over the empty board.
L2: cell (1,1) cycles red/white/blue, settles red; "3" under it.
L3: cells (1,2)…(1,5) step in (W, B, R, W from Board A), each with a "2" under it (it differs from its left neighbor).
L4: row of factors `3 × 2 × 2 × 2 × 2 = 48` (KaTeX) right panel; "48" boxed.
L5: left column cells (2,1)…(5,1) step in (W, R, B, R), each with "2" beside it.
L6: `2^4 = 16` row under the 48 row.

**sol1-forced** (same chapter). Board shows top row + left column colored; the other 16 cells empty.
L1: cell (2,2) outlined with a "?".
L2: the 2 × 2 block (1,1),(1,2),(2,1),(2,2) outlined; copy it into a `Block2` close-up at right (x ≈ 1000, y ≈ 200).
L3: close-up Case 1: corner red, above white, left white (exactly Board A's block). Label "Case 1: above = left".
L4: white crossed out (red strike on a white swatch) — "neighbor"; red crossed out — "no blue then".
L5: "?" becomes blue with a green ✓ "1 choice"; on the board (2,2) pops blue.
L6: second close-up Case 2 (x ≈ 1450): corner red, above white, left blue. This is Board A's block at rows 3–4,
cols 1–2 (cell (4,2)); outline it on the board for context (the board still only has row 1, col 1 and (2,2) filled — that's fine,
just outline the position; or show the close-up alone). Label "Case 2: above ≠ left".
L7: white and blue crossed out.
L8: "?" becomes red; a small dot pulse where it touches the red corner diagonally, label "corners only touch".
L9: both close-ups get "exactly 1 choice" green pills.
**sol1-total**: L1: remaining 16 cells of Board A fill in row by row (step cell by cell, ~3 frames each), "16 squares: forced"
label. L2: `48 × 16 =` row (KaTeX); no result yet. L3: `= 768` appears, chip C green ✓, chime at line end.

**sol2** (chapter "Solution 2: turn the color wheel"). Wheel at right top (center ≈ (1500, 260)).
L1: wheel draws: red → white → blue → back to red.
L2: a neighbor pair red|white with "forward" arrow, and red|blue with "back" arrow.
L3: `Block2` top red, white; down arrows on both columns both "forward" → bottom white, blue (green ✓).
L4: two failure blocks in red frames: (a) top red, white; left forward, right back → bottom white, red: ✗ "only 2 colors";
(b) top red, blue; left forward, right back → bottom white, white: ✗ "bottom pair matches".
L5: Board A rows 1–2 with blocks along the row highlighted one after another; the shared columns glow; arrows under all 5
columns read "forward".
L6: full Board A, a turn tag at the left of rows 2–5: forward, back, back, forward.
L7: two good blocks with green ✓: forward (red, white / white, blue) and back (red, white / blue, red).
L8: top row bracket "48"; "× 2" badges on rows 2–5 (forward or back).
L9: `48 × 2^4 = 768` (the answer is already revealed; fine).
L10: pill "big boards".

**traps** (chapter "Common traps"). One red trap card at a time on the right, board at left.
L1: card "48"; board shows only top row colored, rest "?" with "whole board?". L2: row 2 shows its two options (forward /
back versions side by side, tiny). L3: card `48 × 48 = 2304`. L4: left column bracketed with `3 × 2 × 2 × 2 × 2 = 48`
written down the column. L5: corner cell glows red "counted twice" (it sits in both brackets). L6: card `48 × 2^5 = 1536`;
"× 2" tag on all five left-column cells. L7: the corner's "× 2" struck out; 4 tags remain. L8: card `48 × 8 = 384`
(`8 = 2^3`); one of the four column cells greyed "lost".

**variant** (chapter "Your turn: a four by eight board"). Empty 4 × 8 board (cell 90 → 720 × 360, top-left (600, 200)),
labels "4 rows", "8 columns"; same two rules as small icons. No choices. **try2** pause, `<Countdown seconds={5}>`.

**variant-answer** (chapter "Four by eight: the answer"). Example valid fill (checked):
```
R W B W R B W R
B R W R B W R B
W B R B W R B W
R W B W R B W R
```
L1: top row fills, "3" then seven "2"s. L2: `3 × 2^7 = 384`. L3: rows 2–4 get "forward/back" tags (back, back, back for this
example? use: row2 back (R→B), row3 back (B→W), row4 back (W→R)); `2^3 = 8`. L4: `384 × 8 =`. L5: `= 3072`, chime at end.

**recap**: key idea card "When each new square is forced, count only the free squares." L2: Board A with top row + left
column outlined green, the rest faded. L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 10 Practice"; hook **"How Many Boards?"** at 96 px; figure = big 5 × 5 board (cell ≈ 90 px) with Board A's top
row and left column colored (red/white/blue as above) and the other 16 cells empty (pale tint, dashed) each with a grey
"?". No answer, no choices, no captions.
