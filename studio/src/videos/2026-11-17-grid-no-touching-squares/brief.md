# Build brief: 2026-11-17-grid-no-touching-squares

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-705` (difficulty 5). Answer **22, choice C**
(center case 6 + ring 16; or 84 all picks − 62 bad picks). `narration.json` (58 lines) and `verify.py` are the contract:
don't change maths or meaning (reword only for TTS, and list it). `caption_digits` is on, and the arithmetic lines have
caption overrides in `narration.json` `captions` (`+`, `×`, `−`, `÷`). Keep them. Line numbers below are 1-based within each
scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions).

Hook pattern: **trap-first** (62, the bank's noted trap = the count of BAD picks). Intro = 1 line, 15 words, about 6 s.

The bank has **no figure**. Choices (letters fixed): A 16, B 20, C 22, D 24, E 62.

## Visual vocabulary (one meaning each, whole video)
- **Main grid**: 3×3 unit squares, cell 170 px, 6 px gap, light fill `#f1f3f5` with a 3 px `#c9ced6` outline, rounded 10 px.
  Default position: left half, top-left (300, 200) → grid spans x 300–822, y 200–722. Cell (r, c) top-left =
  (300 + c·176, 200 + r·176), r, c = 0…2, r = row from the top.
- **Chosen square** = filled primary green `#0cc281` with a white ✓ dot. A selection of 3 = 3 green cells.
- **Touching pair (shares a side)** = a thick error-red `#ef4343` bar drawn ON the shared edge between the two cells, plus a small
  ✗ badge. Allowed corner contact = a small green ✓ at the shared corner point.
- **Square types** (from center L2 on, as tiny labels or tints; keep the same everywhere):
  corners = secondary purple `#7b61ff` tint + label `corner`; edge squares (middle of each side) = amber `#f59f00` tint + label
  `edge`; center = teal outline + label `center`. Use these only as light tints (25%) so the green "chosen" fill still reads.
- **Chain of three** = the 3 cells outlined together by one thick `#7b61ff` rounded outline (straight = 1×3 bar; bent = L shape).
- **Mini grid** (lists of cases): 3×3, cell 44 px, 4 px gap, chosen cells green. Rows of mini grids, never more than ~8 per row.
- **Counter card** on the right panel (x 1000–1840): equation rows ≥ 56 px, one idea per row, KaTeX via `Tex`.
- Correct answer: success green `#21c45d` ring + chime at the END of the reveal line. Traps: ✗ badge + error red text.
- Never animate a chosen square sliding between cells; jump from cell to cell (picks are discrete).

## Scenes

**intro** (chapter "The question"; one line; figure from frame 0)
- Frame 0: the main grid, centered-left, with an example GOOD pick: cells (0,0), (1,1), (2,2) green (the diagonal).
- On "Sixty-two": a big `62?` chip (error red, 96 px) pops to the right of the grid. On "WRONG picks": the grid flips to a BAD
  pick, cells (0,0), (0,1), (2,2) green with the red bar on the edge between (0,0)-(0,1); the `62?` chip gets a red ✗ and a tag
  `counts these!`. Do not show 22 or any other count.

**question** (no chapter)
- The question card goes up at the START of this scene (L1), right panel, ≥ 48 px: "A 3-by-3 grid has 9 unit squares. How many
  ways can you choose 3 of the squares so that no two chosen squares share a side?" The main grid stays left, cleared (no
  green).
- L1 Mark-sweep `3-by-3 grid`, `9 unit squares`; the 9 cells pulse 1…9 in reading order (no numbers drawn in cells).
- L2 Mark-sweep `choose 3`, `no two chosen squares share a side`.
- L3 choice row `(A) 16  (B) 20  (C) 22  (D) 24  (E) 62` (≥ 56 px) under the card, each chip lighting as it's read.
- L4 (name line) nothing new; the card + choices stay.

**asked** (no chapter)
- L1 cells (1,0) and (1,1) turn green; red bar on their shared edge + ✗ badge, tag `share a side: NOT allowed`.
- L2 clear; cells (0,0) and (1,1) green; green ✓ at their shared corner point, tag `corner only: OK`.
- L3 goal card "Pick 3 squares, no two touching edge to edge" (green outline); grid shows the intro's good pick (0,0), (1,1), (2,2).

**try1** pause card `<Countdown seconds={5}>`; question card + choice row still visible.

**center** (chapter "Solution 1: cases on the center")
- L1 grid left; center cell (1,1) gets a teal outline + label `center`.
- L2 type tints come in as said: the 4 corners (purple, label `corner` ×4 — or one label + tints), the 4 edge squares (amber,
  `edge`), the center. On screen: `4 corners`, `4 edge squares`, `1 center`.
- L3 header `Case 1: center picked`. Center goes green; 4 thin red arrows/bars from the center to each edge square; the 4 edge
  squares grey out with ✗.
- L4 the 4 corners pulse; tag `corners never share a side` (small ✓ check between e.g. (0,0) and (0,2): they're 2 apart).
- L5 right panel: 6 mini grids appear one by one, each = center + 2 corners. First the 4 side pairs (top: (0,0)+(0,2); right:
  (0,2)+(2,2); bottom: (2,0)+(2,2); left: (0,0)+(2,0)) labelled `4 along the sides`, then the 2 diagonal pairs ((0,0)+(2,2),
  (0,2)+(2,0)) labelled `2 diagonal`. Counter row `4 + 2 = 6` → card `Case 1: 6` (stays top-right for the next scene).

**ring** (no chapter)
- L1 header `Case 2: no center`. Center greys with ✗; the 8 outer cells get a soft ring outline, label `ring of 8`.
  At the end of L1, a 4-row case table appears on the right panel, row labels: `3 corners`, `3 edge squares`,
  `2 corners + 1 edge`, `1 corner + 2 edges`, each with an empty count slot.
- L2 main grid: the 4 corners green, then one corner un-picks (leave-one-out), cycling through all 4 corners (jump, don't fade).
  Row 1: 4 mini grids (3 corners each), count `4`.
- L3 same with the 4 edge squares (3 of 4, cycle the left-out one). Row 2: 4 mini grids, count `4`.
- L4 main grid: top edge square (0,1) green; red bars on its edges with (0,0) and (0,2); those two corners grey ✗.
- L5 bottom corners (2,0), (2,2) go green → a good pick (0,1), (2,0), (2,2). Then the same picture rotates through the 4 edge
  squares (top, right, bottom, left), one mini grid each. Row 3 count `4`.
- L6 main grid: top-left corner (0,0) green; red bars to (0,1) and (1,0); those grey ✗.
- L7 (1,2) and (2,1) go green → good pick (0,0), (1,2), (2,1). Rotate through the 4 corners, one mini grid each. Row 4 count `4`.
- L8 row `4 + 4 + 4 + 4 = 16` under the table → `Case 2: 16`.
- L9 row `16 + 6 = 22` (6 from the `Case 1: 6` card, which slides down next to it); `22` success green + chime at END of the
  line; choice chip (C) 22 lights green.

**total** (chapter "Solution 2: count the bad picks")
- L1 two boxes: `all picks` and `bad picks` (red), with `good = all − bad`.
- L2 three slot boxes `9`, `8`, `7` (first, second, third pick) filling in, then row `9 × 8 × 7 = 504`.
- L3 a mini grid with 3 cells labelled 1, 2, 3, re-labelling through the 6 orders (123, 132, 213, 231, 312, 321) in a row of
  6 small copies; row `3 × 2 × 1 = 6`, then `504 ÷ 6 = 84` → card `all picks: 84`.

**pairs** (no chapter)
- L1 main grid: the 12 shared edges light red one at a time, row by row: row 0 has 2, row 1 has 2, row 2 has 2 (tag `rows: 2 + 2
  + 2 = 6`), then the column edges the same (`columns: 6`). Counter `12 touching pairs`.
- L2 pick one touching pair (0,0)-(0,1) (green + red bar); the other 7 cells each flash `+1` in turn (count 1…7 small);
  row `12 × 7 = 84`.
- L3 big `84` bad picks next to `all picks: 84`, with an `=` that turns into a `?!` (error red). Tag `every pick?!`.

**chains** (no chapter)
- L1 main grid: top row (0,0), (0,1), (0,2) green, chain outline (purple 1×3 bar); both red bars on its two shared edges.
- L2 two ghost tallies beside it: `(0,0)+(0,1) pair, + (0,2)` and `(0,1)+(0,2) pair, + (0,0)`, i.e. left pair highlighted then
  right pair highlighted, each with a tally mark; `counted 2 times` (error red).
- L3 one square (e.g. center) with its neighbors highlighted; any two of them (e.g. (0,1) and (1,0), or (0,1) and (2,1)) get a
  green ✓ `don't touch` (corner contact or a gap). So no 3 cells all touch; tag `only chains counted twice`; a normal bad pick (one pair + far cell) shows `counted once`.
- L4 straight chains: purple 1×3 outline slides from row 0 → row 1 → row 2 (jump), then column 0 → 1 → 2, leaving faint ghosts,
  counter `×6`. Row `3 + 3 = 6`.
- L5 bent chains: highlight the top-left 2×2 block (cells (0,0),(0,1),(1,0),(1,1)); an L outline cycles through its 4 shapes
  (each leaves out one cell of the block): counter `4`. Then the block outline jumps to the other 3 blocks: `4 blocks`.
  Row `4 × 4 = 16`.
- L6 row `6 + 16 = 22` chains; then `84 − 22` set up: each chain gets one tally crossed out (undo double count).
- L7 row `bad: 84 − 22 = 62`. The 62 in red with a small `(E)` tag.
- L8 row `good: 84 − 62 = 22`, `22` success green + chime at END of the line; (C) 22 lights green.
- L9 the `22 chains` card and the `22 good picks` card side by side, `just a coincidence` tag between them (no `=` sign).
- L10 card "Rule easier to break? Count the bad picks." (green outline).

**traps** (chapter "Common traps")
- Choice row at the top; each wrong chip gets ✗ when its trap starts.
- L1 chip E `62`: the `bad: 62` card returns, red, tag `the opposite question`.
- L2 chip A `16`: the case table shows only `Case 2: 16`; the `Case 1: 6` card is missing (dashed empty box with `?`).
- L3 chip B `20`: the 6 center mini grids return; the 2 diagonal ones get crossed out (missed); row `16 + 4 = 20`.
- L4 chip D `24`: main grid with only 2 cells green (e.g. (0,0), (2,2)), tag `just 2 squares`.
- L5 row `9 × 8 = 72`, then the 2-cell pick shown in its 2 orders (1,2 / 2,1), row `72 ÷ 2 = 36` pairs.
- L6 the pairs scene's picture returns small: the main grid with its 12 red shared edges, `12 touching pairs`; row `36 − 12 = 24`.
- L7 habit card: "Read what's asked. Check every case, including the center."

**variant** (chapter "Your turn: a two by four grid")
- Question card: "A 2-by-4 grid has 8 unit squares. How many ways can you choose 3 of the squares so that no two chosen squares
  share a side?" (no choices). A 2×4 grid under/next to it (same cell style, cell 170 px; e.g. top-left (260, 380), cells
  (260 + c·176, 380 + r·176), r = 0…1, c = 0…3).
- L1 (one line) Mark-sweep `2-by-4` (the grid draws in, `2 tall`, `4 wide` brackets), then `choose 3`, `no two … share a side`.

**try2** pause card `<Countdown seconds={5}>`, variant card + 2×4 grid still visible. Show NO pairs, chains or counts.

**variant-answer** (chapter "Two by four: the answer")
- L1 row `8 × 7 × 6 ÷ 6 = 56` all picks.
- L2 the 2×4 grid: 3 shared edges light red in each row (`rows: 3 + 3 = 6`), then the 4 column edges (`columns: 4`); row
  `6 + 4 = 10` touching pairs.
- L3 row `10 × 6 = 60` (the 6 = the other squares: one pair green, the 6 others flash).
- L4 straight chains: 1×3 outline in row 0 at c = 0–2 then c = 1–3, same in row 1: `2 + 2 = 4`. Then one column (2 cells)
  gets a bracket `only 2 tall` and a ✗ `no straight chain`.
- L5 bent: the three 2×2 blocks (columns 0–1, 1–2, 2–3) outlined in turn, an L cycling its 4 shapes in the first, `3 × 4 = 12`.
- L6 rows `4 + 12 = 16` chains, `bad: 60 − 16 = 44`.
- L7 row `good: 56 − 44 = 12`, `12` success green + chime at END of the line.

**recap** (chapter "Recap")
- L1 card row 1: "Rule easier to break than follow? Count the bad picks, then subtract." (mini: `all − bad = good`).
- L2 card row 2: "Counting over pairs? Undo anything counted twice." (mini: a chain with 2 tallies, one crossed).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep counting carefully!" />` (0-based line index 2).

## Numbers that must be on screen per line (shown == said)
- intro: 62. question L1: 3-by-3, 9; L2: 3; L3: 16, 20, 22, 24, 62. asked L3: 3.
- center L2: 4 corners, 4 edge squares, 1 center; L3: 4 edge squares; L4: 2 (other two); L5: 4, 2, 6.
- ring L1: 8, 3; L2: 3, 4, 4; L3: 3, 4, 4; L4: 2, 1; L5: 1, 4; L6: 1, 2; L7: 1, 4; L8: 4 + 4 + 4 + 4 = 16; L9: 6, 16 + 6 = 22.
- total L2: 9, 8, 7, 504; L3: 3 × 2 × 1 = 6, 504 ÷ 6 = 84.
- pairs L1: 2, 3 rows, 2, 3 columns, 12; L2: 7, 12 × 7 = 84; L3: 84.
- chains L1: 3, 2 pairs; L2: 2 (counted twice); L3: 2 neighbors; L4: 3 + 3 = 6; L5: 2×2, 4, 4 blocks, 16; L6: 6 + 16 = 22;
  L7: 84 − 22 = 62; L8: 84 − 62 = 22; L9: 22, 22.
- traps L1: 62; L2: 16; L3: 4, 2, 16 + 4 = 20; L4: 24, 2; L5: 9 × 8 = 72, 2 orders, 72 ÷ 2 = 36; L6: 12, 36 − 12 = 24.
- variant L1: 2, 4, 3, 2 (and 8 squares on the card). variant-answer L1: 8 × 7 × 6 ÷ 6 = 56; L2: 3, 6, 4, 10; L3: 6, 10 × 6 = 60;
  L4: 2, 4, 2 tall; L5: 3 blocks, 4, 3 × 4 = 12; L6: 4 + 12 = 16, 60 − 16 = 44; L7: 56 − 44 = 12.
- Never show 22 before ring L9 (the intro/asked show picks but no counts). Never show 12 (as the variant answer), 44, 16 chains
  or any 2×4 pair/chain marks before variant-answer. Note the 4-block / 16 bent-chain number reappears; it's fine.
- `verify.py` asserts every number above.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Think it's 62?"** with 62 in error red. Figure: the 3×3 grid, big, with one good pick
(the diagonal (0,0), (1,1), (2,2) green) and, small beside it, a bad pick with the red shared-edge bar and ✗. No 22, no counts,
no captions, no choice row.

## meta.json text (step 7)
- **title** (66 chars): `AMC 8 Practice: Choosing Grid Squares That Don't Touch — Is It 62?`
- **description**:
  ```
  AMC 8 practice problem on choosing squares in a grid so that no two share a side, solved with casework and by counting the bad picks. (Level 5 of 5)
  A 3-by-3 grid has 9 unit squares. How many ways can you choose 3 of the squares so that no two chosen squares share a side?
  Vantee splits it into cases around the center square, then counts the bad picks and fixes the double count. Then try a 2-by-4 grid yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `A 3-by-3 grid has 9 unit squares. How many ways can you choose 3 of the squares so that no two chosen squares share a side?\n(A) 16  (B) 20  (C) 22  (D) 24  (E) 62\n\nComment your answer before you watch the solution!`
