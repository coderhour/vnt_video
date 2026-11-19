# Build brief: 2026-11-15-tiling-3x5-board

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-831` (difficulty 5). Answer **21, choice D**.
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on and some captions are overridden in `narration.json` `captions` (3×5, 2×2, "1 + 8 + 12", the rule).
Keep them. A few captions run 90–95 chars: check they wrap to at most 2 lines. Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down).
Keep the stage above y ≈ 860 (captions). Hook pattern: **which is bigger / guess first** (one big square vs two).

Choices (letters fixed): A 8, B 11, C 16, D 21, E 43.

## Key idea in one picture
Small tiles all look alike, so **a covering = where the big squares go**. A big 2×2 is always in rows 1–2 ("top") or
rows 2–3 ("bottom"), so it ALWAYS covers part of the middle row. Hence two big squares can never share a column.

## Colours (one meaning each, whole video, tiles AND KaTeX)
- small 1×1 tile = white fill, grey `C.muted` border (thin). Empty cell = very light grey `#f3f4f6`.
- big 2×2 tile = violet `#7b61ff` fill at ~0.85, rounded 10, white inner outline. A big square "on top" and "on the
  bottom" are the SAME colour (it's the same tile); show top/bottom with a small `top` / `bottom` tag when it's said.
- **middle row** highlight (sol1-two L2) = amber `C.amber` #f59f0a band.
- **spare column** = blue `C.blue` #3c83f6 dashed column outline + light blue tint.
- counts / tallies (1, 8, 12, 21) = primary green #0cc281. Traps red #ef4343, the final answer success green #21c45d.

## Figure A: the main board (from the bank SVG)
Bank SVG: viewBox 170×110, 15 cells of 30 units, board at x 10–160, y 10–100. Scale ×4 → **cell 120 px**,
board **600 × 360**. Default position: top-left **(160, 170)**, so columns start at x = 160, 280, 400, 520, 640 (right
edge 760) and rows at y = 170, 290, 410 (bottom 530). Black 3 px grid lines like the bank figure.
Column numbers `1 … 5` (48 px, muted) under the board at y ≈ 590 only when columns are named (sol1-one L4, sol1-two).
A big square starting at column c, top: rect (160 + 120(c−1), 170, 240, 240); bottom: same x, y = 290.
Right panel x 900–1860 for KaTeX rows (≥ 56 px, `\times` not "x"; check the longest row ends before x ≈ 1880).

## Figure B: mini boards (gallery of coverings)
Mini board = cell 40 → 200 × 120, same colours, grid 2 px. Used for the case gallery and the 3×2 / recursion pictures.
Build the gallery as it's counted (one mini board per beat, slide-in from the main board); never pop many in at once.

## Scenes

**intro** (chapter "The question"; ≤ 8 s; figure on screen from frame 0)
- Frame 0: Figure A empty (light grey cells), centred-left. Two tile chips at the right: one small 1×1 (120 px) and one
  big 2×2 (240 px, violet), labelled `1×1` and `2×2` (48 px).
- L1 on "small squares" the 1×1 chip pulses, on "two by two" the 2×2 chip pulses.
- L2 two big cards side by side on the right: `ONE big square` vs `TWO big squares`, a big "?" between them, amber
  "Guess now!" chip. No numbers (8 and 12 must not appear yet: 8 is a choice).

**question** (no chapter)
- L1 name line, no visual change (board stays).
- L2 question card at the top (x 900–1860): "How many ways can we cover this 3×5 board?" (KaTeX `3 \times 5`).
- L3 adds "1×1 and 2×2 squares, no gaps or overlaps. Same-size tiles look alike."
- L4 choice row across the bottom of the stage (y ≈ 700–800): `(A) 8  (B) 11  (C) 16  (D) 21  (E) 43` (≥ 56 px),
  each chip lighting as it's read. The question card (L2–L3 text) goes up at the START of this scene, during the
  name line, so the full question is on screen by about 8–10 s; L2–L3 just highlight it as it's read.

**asked** (no chapter)
- L1 row labels `row 1/2/3` left of the board, column numbers under it; `3 \times 5 = 15` cells (green 15) on the right.
- L2 the board fills with one example covering: a big square at column 2 top, the rest small, then flash it to
  all-small ("only small squares counts too").
- L3 key card: "covering = where the big squares go" (green outline). Show two coverings side by side as mini boards
  where only the violet square moves.

**try1** pause card `<Countdown seconds={5}>`, the board + choice row still visible.

**sol1-one** (chapter "Solution 1: count the big squares")
- L1 title chip "sort by number of big squares". Three empty tally slots on the right: `0 big:` `1 big:` `2 big:`.
- L2 board all small → mini board into slot `0 big: 1` (green 1).
- L3 one violet square at column 1 top, then steps (no tween through invalid states: it jumps cell to cell) to
  column 1 bottom; tags `top` / `bottom`.
- L4 column numbers appear; the square slides by whole columns 1 → 2 → 3 → 4 (top), leaving faint ghosts; counter
  `×4` (green). On "four spots", show that column 5 can't start one (a red ✗ ghost hanging off the right edge).
- L5 KaTeX `4 \times 2 = 8`; slot `1 big: 8`. Optionally a 2×4 grid of 8 mini boards (all 8 coverings) beneath.

**sol1-two** (board stays; mini galleries on the right)
- L1 two violet squares appear, column 1 top and column 1 bottom, overlapping (draw the overlap red-hatched),
  with a "?" chip.
- L2 the middle row gets the amber band; both top and bottom positions of one square visibly cover part of it.
- L3 the overlap cell (row 2) flashes red ✗; then the two squares jump to columns 1–2 and 3–4 (both top).
- L4 brace over columns 1–4 "4 columns used"; column 5 gets the blue dashed "spare" outline.
- L5 three mini boards in a row, the spare column (blue) on the left / middle / right:
  - spare left: squares start at columns **2 and 4**;
  - spare middle: squares at columns **1 and 4** (spare = column 3);
  - spare right: squares at columns **1 and 3** (spare = column 5).
  Label them `2 & 4`, `1 & 4`, `1 & 3` (48 px). Counter `3`.
- L6 one arrangement (1 & 3) shows its 4 top/bottom versions (TT, TB, BT, BB) as 4 mini boards; `2 \times 2 = 4`.
- L7 `3 \times 4 = 12`; slot `2 big: 12` (green).
- L8 hook payoff: the intro's two cards return, `ONE: 8` vs `TWO: 12`, the TWO card grows with a green ring.
  (This is a small motion beat, not the answer reveal.)

**sol1-total**
- L1 three violet squares try to fit: they need 6 columns; a 6th column ghost sticks out past the board edge, red ✗.
  Text `3 \times 2 = 6 > 5`.
- L2 row `1 + 8 + 12 = 21`; the answer reveal (the one strong motion beat): choice chip D `21` turns success
  green with `Answer` + chime at the END of the line. Nothing green-marks 21 before this line.

**sol2** (chapter "Solution 2: grow the board"; layout: a row of mini boards of growing length on the left, the rule on the right)
- L1 title chip "grow the board". A 3-row strip that extends one column at a time (columns 1→5) as a teaser, then resets.
- L2 a 3×1 board (cell 80) with three small squares; label `3×1: 1 way` (green 1).
- L3 three 3×2 boards: all small, big on top, big on bottom; label `3×2: 3 ways`.
- L4 a longer board (3×5, cell 80) with its left column outlined.
- L5 branch 1: the left column fills with three small squares; the rest (columns 2–5) tints "one column shorter".
- L6 branch 2: a violet square at columns 1–2, top, then bottom; tag `2 choices`.
- L7 in branch 2, the two leftover cells in columns 1–2 (row 3 for top / row 1 for bottom) fill with small squares
  and flash "forced"; columns 3–5 tint "two columns shorter".
- L8 rule row: `\text{ways}(n) = \text{ways}(n-1) + 2 \times \text{ways}(n-2)` (or a word version: "ways = one shorter +
  2 × two shorter" if `n` would confuse; it is never spoken as n, so a word version is preferred).

**sol2-table** (table: columns 1, 2, 3, 4, 5 with values filling in; cells ≥ 56 px)
- Start with `1: 1` and `2: 3` filled (from sol2).
- L1 `3: 3 + 2 \times 1 = 5`, arrows from the two previous cells.
- L2 `4: 5 + 2 \times 3 = 11`.
- L3 `5: 11 + 2 \times 5 = 21` with a green ✓ "matches Solution 1" (21 is already revealed, no chime).
- L4 chip "long board? use the rule".

**traps** (chapter "Common traps"; choice row across the top; one red card per trap, x 150–1770, y 260–760)
- L1 chip A `8`: card shows the 8 one-big mini boards, and the missing cases `0 big: 1` and `2 big: 12` greyed out
  with a red "left out".
- L2 chip B `11`: a 3×4 board (one column short) next to the 3×5, label `3×4: 11`; the sol2 table cell `4: 11` echoed.
- L3 chip C `16`: the three 3×2 boards with the all-small one crossed out red, label "only 2 ways? ✗".
- L4 chain row: `1, 2, 4, 8, 16` (red) above the true chain `1, 3, 5, 11, 21` (green), aligned by column count.
  Show the wrong step: `2 + 2 \times 1 = 4`, `4 + 2 \times 2 = 8`, `8 + 2 \times 4 = 16` small under the red row if it fits.
- L5 chip E `43`: a 3×6 board (one column too many), `21 + 2 \times 11 = 43`, label `3×6`.
- L6 habit card (green outline, ≥ 56 px): "Check your rule on the tiniest boards first."

**variant** (chapter "Your turn: a longer board")
- L1 a 3×7 board (cell 100 → 700×300, top-left (160, 200)), empty; label `3×7`. L2 "How many ways?" No choices (open).

**try2** pause card `<Countdown seconds={5}>`, the 3×7 board still visible.

**variant-answer** (chapter "Longer board: the answer")
- L1 the sol2 table extends: `5: 21`, `6: 43` (43 was shown in traps).
- L2 `7: 43 + 2 \times 21 = 85`; success green + chime at the END of the line.
- L3 check by cases on the right: `0 big: 1`, `1 big: 6 \times 2 = 12` (the square stepping through 6 start columns, ×6).
- L4 two violet squares + 3 blue spare columns; list the 10 start-column pairs as small chips:
  `1&3 1&4 1&5 1&6 2&4 2&5 2&6 3&5 3&6 4&6` (counter 10).
- L5 `10 \times 4 = 40` (4 = top/bottom for each of 2 squares, `2 \times 2`).
- L6 three violet squares + 1 spare column; the 4 places as mini boards: start columns `1,3,5` / `1,3,6` / `1,4,6` /
  `2,4,6` (spare = 7, 5, 3, 1).
- L7 `2 \times 2 \times 2 = 8`, then `4 \times 8 = 32`.
- L8 `1 + 12 + 40 + 32 = 85` with a green ✓ next to the L2 result.

**recap** (chapter "Recap")
- L1 card row 1: "Sort by how many big squares." (mini board with one violet square).
- L2 card row 2: "3 rows: big squares can't share a column → side by side." (amber middle-row band icon).
- L3 card row 3: "Each picks top or bottom → multiply." (`\times 2` per square).
- L4 `<SignOff start={at(scene, 3, 0.1)} text="Happy tiling!" />` (0-based line index 3).

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"ONE big square or TWO?"** (ONE and TWO in violet). Figure: the 3×5 board,
big, with one violet 2×2 at columns 1–2 top and a dashed violet "?" ghost 2×2 at columns 4–5 bottom. Never 8, 12, 21
or any choice; no captions, no choice row.

## meta.json text (step 7)
- **title** (64 chars): `AMC 8 Practice: Tiling a 3×5 Board with Squares — How Many Ways?`
- **description**:
  ```
  AMC 8 practice problem on tiling a 3 by 5 board with 1×1 and 2×2 squares, solved by cases and with a recursion. (Level 5 of 5)
  How many ways can you cover a 3×5 board with small and big squares? Guess first: are there more ways with one big square, or with two?
  Vantee sorts the coverings by how many big squares they use, then checks it by growing the board one column at a time. Then try a 3×7 board yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `How many ways are there to cover a 3×5 board with 1×1 squares and 2×2 squares, with no gaps or overlaps? (Tiles of the same size look alike.)\n(A) 8  (B) 11  (C) 16  (D) 21  (E) 43\n\nComment your answer before you watch the solution!`
