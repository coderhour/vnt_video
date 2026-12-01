# Build brief: 2026-11-30-missing-square-l-tiles

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c1-982` (difficulty 5). Answer **9**
(third choice, index 2, "Choice C"). Variant (same 5 × 5 board minus one square, 12 dominoes) answer **13**.
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS and
list every reworded line). `caption_digits` is on, plus a `captions` map. Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A \(5\times 5\) board has one square removed. For how many of the \(25\)
choices of the removed square can the other \(24\) squares be covered by \(8\) L-shaped tiles, each made of \(3\) unit
squares, with no gaps and no overlaps?" Choices (in order): 1, 4, 9, 13, 25 (lettered A–E).

Hook pattern: **surprise** (true, checkable: removing corner (1,1) is tileable, removing its neighbor (1,2) is not; verify.py
asserts both). Sign-off: "Keep that pencil moving!" (`SignOff text="Keep that pencil moving!"`).
Title: "One Hole, Eight L-Tiles: Where Can It Go? | AMC 10 Tiling". Thumb hook: **"Cut Which Square?"** (no shared word).

## Global rules
- Cells are named (row, column), 1-indexed, row 1 at the TOP, column 1 at the LEFT (matches "row two, column two").
- **Stars** = the 9 squares with odd row AND odd column: (1,1) (1,3) (1,5) (3,1) (3,3) (3,5) (5,1) (5,3) (5,5).
  Draw them as a gold star (`#f5b301`, ≈ 44 px) centered in the cell. Never show stars before sol1-stars L3.
- Never show "9" as the answer (no ✓ on chip C, no "= 9 work") before sol2-answer L2. sol1-stars L4 "9 stars" and
  sol1-count "at most 9" are allowed (said aloud). Never show 13 as right before variant-answer L9; the 13-dark-squares
  count appears at variant-answer L2 (said). Before try1, no tiling may be shown EXCEPT the intro hook's corner tiling.
- Shown == said: every number spoken is on screen in that line, and no extra numbers.
- Reveal lines: sol2-answer L2 ("Nine!") and variant-answer L9 ("Thirteen!") are their own lines; chime at the END of each;
  chip C turns green with ✓ on sol2-answer L2 (the one strong motion beat).
- Trap cards red `#ef4343`; correct green `#21c45d`. Numbers ≥ 48 px, KaTeX ≥ 56 px.
- **Removed square** ("hole"): dark slate `#2b2f36` fill with a subtle inner shadow so it reads as a hole. Empty (not yet tiled) cells: white with 2 px `#c9d1d9` grid lines. Board frame 4 px `#333`.
- **Tiles**: each L-tile is ONE merged shape (fill its 3 cells, no inner grid lines between its own cells, 3 px white
  gap/stroke between tiles) in a soft palette of 8 distinct pastel hues (avoid pure red/green, which mean wrong/right).
  Tiles appear one at a time (pop/drop in, ~6 frames each), never a smooth slide across cells.
- Checkerboard (traps + variant): dark `#5b6b7f`, light `#e8edf2`; corners dark.
- Off-scale check: the board must be exactly 5 × 5 equal cells; no lengths. Nothing to mislead.

## Shared components
`Board` (5 × 5, cell 110 → 550 × 550). Main position left stage: top-left (170, 190). Centered: top-left (685, 170).
Props: hole (r,c), tiles (list of cell triples / pairs, with colors), stars on/off, checker on/off, highlight blocks.
`MiniBoard` (cell 50 → 250 × 250) for side-by-side tilings.

**Tilings** (letters = tiles, `.` = hole; all verified in verify.py):
```
CENTER (pinwheel)   CORNER (1,1)     EDGE MIDDLE (1,3)
A A B C C           . A A B B        A A . B B
A B B D C           C C A D B        C A D D B
H H . D D           C E E D D        C C D E E
G H F E E           F E G G H        F G G H E
G G F F E           F F G H H        F F G H H
```
Pinwheel rectangles (each = 2 L's): top-left rows 1–2 × cols 1–3 (A,B); top-right rows 1–3 × cols 4–5 (C,D);
bottom-right rows 4–5 × cols 3–5 (E,F); bottom-left rows 3–5 × cols 1–2 (G,H). Give each rectangle ONE hue with the
two L's in a light/dark shade of it, so the pinwheel reads.

## Scenes
**intro** (L1–L2, ≤ 8 s). Centered board from frame 0, empty grid. L1: cell (1,1) becomes a hole, then the CORNER tiling's
8 tiles drop in fast (≈ 4 frames each), a green ✓ "8 L-tiles". L2: board resets: hole moves to (1,2) (corner refilled as
empty), a few tiles try to go in and the leftover cells flash, then a big red ✗ "impossible". (Don't show a full failed
search; one quick shake + ✗ is enough.) No stars.

**question** (L1–L6). Board slides to the left (top-left (170, 190)), empty with no hole. Question card (bank prompt, KaTeX)
right panel x 820–1860, y 150–600; choice chips 1 · 4 · 9 · 13 · 25 at y ≈ 700. All up at L1.
L2: a grey "?" marker hops between a few cells (no specific hole is chosen: don't hint at any answer). L3: "24 squares" and "8 tiles" tags. L4: a single L-tile
icon (3 cells) appears beside the card, rotating through its 4 turns. L5: "25 choices" tag. L6: chips highlight in turn.

**asked** (L1–L2). L1: a hole drops into one cell (use (4,4) — a non-star, it's neutral before stars exist), "cover the rest" arrow.
L2: the 4 orientations of the L shown small in a row; pill "count the squares that work".

**try1** pause: `<Countdown seconds={5}>`, question card + empty board still visible.

**sol1-stars** (chapter "Step 1: nine stars"). Board left (no hole), maths panel right.
L2: one L-tile drawn on the board inside the block rows 2–3 × cols 2–3; a dashed 2 × 2 outline around it ("2 × 2 block").
L3: rows 1, 3, 5 get a faint band and labels "row 1 / 3 / 5" at left; columns 1, 3, 5 faint bands and labels on top;
stars pop in at the 9 crossings (one by one, row by row).
L4: `3 × 3 = 9` (KaTeX) on the right, "9 stars".
L5: a 2 × 2 window (thick `#7b61ff` outline) slides — STEPPING cell by cell, never tweening — over several positions
(e.g. top-left, rows 2–3 × cols 2–3, rows 4–5 × cols 1–2, rows 3–4 × cols 4–5); each time its one star glows and a "1" badge.
L6: window at rows 2–3 × cols 2–3 (its star is (3,3)); row labels 2 and 3 shown, "3" circled "odd".
L7: its columns 2 and 3 labelled, "3" circled; the crossing (3,3) star pulses. Text "1 odd row × 1 odd column = 1 star".
L8: the L-tile inside the window; text "L-tile ≤ 1 star".

**sol1-count** (same chapter). L1: right panel row: "8 tiles → at most 8 stars" vs "9 stars" (`8 < 9`). L2: one star left
uncovered glows; arrow "= the removed square". L3: big pill "removed square must be a star → at most 9". The 16 non-star
cells dim with a grey ✗ each (quick wave). L4: cell (1,2) highlighted red: "no star", ✗ (callback to the hook).

**sol2-build** (chapter "Step 2: build all nine"). L1: board with the 9 stars, a "?" on each star. L2/L3: stars recolor by kind:
the 4 corners one color (label "4 corners"), the 4 edge middles (1,3) (3,1) (3,5) (5,3) another ("4 edge middles"), the
center a third ("1 center"); a turn/flip arrow icon. L4: big board, hole at (3,3); the four pinwheel rectangles outlined
one at a time (rotating order TL → TR → BR → BL). L5: each rectangle splits into its two L's; `4 × 2 = 8` on the right.
L6: MiniBoard CORNER tiling (hole (1,1)), tiles drop in one by one, "8 tiles". L7: MiniBoard EDGE tiling (hole (1,3)).
Layout L6–L7: center board shrinks to a MiniBoard too; three MiniBoards in a row (x ≈ 260, 835, 1410; y ≈ 300), each
labelled "center", "corner", "edge middle". L8: the corner MiniBoard rotates 90° three times (ghost copies), showing it
reaches all 4 corners; same quick spin for the edge one; on the star map every star gets a green ✓ tick.

**sol2-answer** (same chapter). L1: star board, "exactly the stars". L2: "9" boxed + chip C green ✓, chime at line end.
L3: pill "Use stars to prove impossible: mark squares no tile can cover twice."

**traps** (chapter "Common traps"). One red trap card at a time on the right, board left.
L1: card "1 — only the center?"; board shows the center hole. L2: card "4 — only corners?"; 4 corners highlighted, then
the other 5 stars flash "missed: 5". L3: card "13"; board turns into a checkerboard, 13 dark squares counted (dark corners).
L4: two L-tiles side by side as small checkerboard close-ups: cells (1,1),(1,2),(2,2) = dark, light, dark → "2 dark";
cells (1,2),(2,2),(2,3) = light, dark, light → "1 dark" (dark = row + column even).
L5: cell (2,2) (dark) outlined red with "no star" and ✗. L6: card "25 — every square?". L7: the 16 non-star cells flash
red ✗ with "16" tag; (1,2) emphasised.

**variant** (chapter "Your turn: dominoes"). Empty 5 × 5 board with a "?" hole marker, a domino icon (1 × 2) beside it,
tags "24 squares", "12 dominoes", "2 squares long". No choices shown. **try2** pause, `<Countdown seconds={5}>`.

**variant-answer** (chapter "Dominoes: the answer").
L1: board becomes a checkerboard, dark corners. L2: counters "13 dark", "12 light". L3: a domino placed horizontally and
one vertically, each "1 dark + 1 light". L4: `12 dominoes → 12 dark` vs `13 dark` → "hole must be dark".
L5: snake path draws row by row: row 1 left→right, row 2 right→left, row 3 left→right, row 4 right→left, row 5
left→right (a thick `#7b61ff` polyline through cell centers with an arrow head). L6: small spot numbers 1…25 appear
along the snake (≥ 40 px, top-left corner of each cell); dark squares
sit at 1, 3, 5, …, 25 — highlight the odd numbers.
L7: hole at (3,3) = spot 13 (center): snake splits into spots 1–12 and 14–25, tags "12" and "12" ("even").
L8: dominoes snap along the snake in pairs (1–2, 3–4, … 11–12, then 14–15, … 24–25), one at a time quickly.
L9: "13" boxed, chime at line end. L10: the earlier trap card "13" slides back in, its red turns green "with dominoes ✓".

**recap**: L1: key idea card "Mark squares so no tile can cover two of them." with the star board. L2: "more marks than
tiles → the hole sits on a mark" (`9 > 8`). L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 10 Practice"; hook **"Cut Which Square?"** at 96 px; figure = big 5 × 5 board (cell ≈ 95 px) with ONE dark hole
cell marked by a big "?" in it (put it at (2,4), a non-star, so no answer is implied), and 3 colorful L-tiles already
placed away from it: {(4,1),(5,1),(5,2)}, {(4,2),(4,3),(5,3)}, {(1,1),(1,2),(2,1)}; the rest empty grid. No stars, no answer, no choices, no captions.
