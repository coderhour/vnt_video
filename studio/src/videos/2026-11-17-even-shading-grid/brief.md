# Build brief: 2026-11-17-even-shading-grid

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-582` (difficulty 5). Answer **15, choice C**
(free 2-by-2 block: 2 × 2 × 2 × 2 = 16, minus the blank grid; or by rows: 9 + 6). Variant (3 rows × 4 columns) answer **63**.
`narration.json` (51 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
it). `caption_digits` is on, and the arithmetic lines have caption overrides in `narration.json` `captions`. Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Hook pattern: **surprise** ("just four squares decide all nine": true, Solution 1 proves it). Intro = 1 line, 13 words, ~5 s.

The bank has **no figure**. Choices (letters fixed): A 7, B 8, C 15, D 16, E 31.

## Visual vocabulary (one meaning each, whole video)
- **Main grid**: 3×3, cell 170 px, 6 px gap, blank fill `#f1f3f5`, 3 px `#c9ced6` outline, radius 10. Default top-left (300, 190)
  → spans x 300–822, y 190–712. Cell (r, c) top-left = (300 + c·176, 190 + r·176); r = row from the top, c = column from the
  left, 0-based. "Column one / two / three" in the voice = c = 0 / 1 / 2. "Top row" = r = 0, "bottom row" = r = 2.
- **Shaded square** = solid primary green `#0cc281` fill. Blank = the light fill. Shading changes are a quick pop (scale 0.9 → 1),
  never a fade through half-shaded (no in-between states).
- **Parity badges**: a round badge right of each row (x ≈ 870, centered on the row) and below each column (y ≈ 760, centered on
  the column) showing that line's shaded count (≥ 48 px). Even → success green `#21c45d` badge with ✓; odd → error red `#ef4343`
  with ✗; "not decided yet" → grey `?`. Badges only appear where this brief says.
- **Free block** = the top-left 2×2 (cells (0,0),(0,1),(1,0),(1,1)) with a thick secondary purple `#7b61ff` rounded outline and
  label `free` (purple). **Forced square** = amber `#f59f00` dashed outline + a small lock glyph in the corner, label `forced`.
- **Mini grid** (lists of shapes): 3×3, cell 40 px, 4 px gap, same green shading. Rows of at most 9.
- **Right panel** x 1000–1860: equation rows ≥ 56 px, one idea per row, KaTeX via `Tex`.
- Correct answer: success green ring + chime at the END of the reveal line. Traps: ✗ badge + error red text.

Worked example used in `free`/`check` (verify.py asserts it): block (0,0) ■, (0,1) ■, (1,0) ■, (1,1) □. Forced:
(0,2) □, (1,2) ■, (2,0) □, (2,1) ■, (2,2) ■. Final grid rows: ■■□ / ■□■ / □■■ (6 shaded, every row and column = 2).

## Scenes

**intro** (chapter "The question"; one line; figure from frame 0)
- Frame 0: the main grid, centered-left, blank, with the free-block purple outline already drawn.
- On "four squares": the 4 block cells pulse purple and the example block shading pops in ((0,0),(0,1),(1,0) green).
- On "decide all nine": the 5 other cells fill one by one (~0.15 s each) in the order (0,2),(1,2),(2,0),(2,1),(2,2) with their
  final example states; a chip `4 → 9` (purple 4, 96 px) appears right of the grid. Then a big `?` on the chip. No counts.
- Do NOT repeat the hook in the question scene.

**question** (no chapter) — the question card must be fully up by ~8 s.
- L1 at the START: grid clears to blank (block outline off); question card on the right panel, ≥ 48 px: "In how many ways can you
  shade at least one square of a 3-by-3 grid so that every row and every column has an even number of shaded squares?"
  Mark-sweep `3-by-3 grid`; the 9 cells pulse in reading order.
- L2 Mark-sweep `at least one square`.
- L3 Mark-sweep `every row and every column` + `even number of shaded squares`; the 6 grey `?` parity badges appear.
- L4 choice row `(A) 7  (B) 8  (C) 15  (D) 16  (E) 31` (≥ 56 px) under the card, each chip lighting as it's read.
- L5 (name line) nothing new.

**asked** (no chapter)
- L1 a single row strip of 3 cells (cell 120 px, right panel or under the grid) cycling: 0 shaded → green badge `0 ✓`; then 2 shaded
  (cells 1,2) → `2 ✓`. Tag `even = 0 or 2`.
- L2 strip shows 1 shaded → red `1 ✗`, then 3 shaded → red `3 ✗`. Then on "all three rows AND all three columns" the main
  grid's 3 row badges and 3 column badges flash (`3 rows`, `3 columns` labels).
- L3 main grid blank with all badges `0` green; a big red ✗ stamp over it and tag `blank grid: doesn't count`.

**try1** pause card `<Countdown seconds={5}>`; question card + choice row still visible.

**free** (chapter "Solution 1: four free squares")
- L1 grid blank; tag `free?` / `forced?` legend top-right (purple outline swatch = free, amber dashed + lock = forced).
- L2 purple free-block outline + label `2-by-2 block` / `free`; the example block pops in: (0,0), (0,1), (1,0) shaded, (1,1) blank.
  (Optionally flicker 2 other block patterns first, then settle on the example.) The 5 other cells get amber dashed outlines.
- L3 top row: badge for row 0 shows `2` (from (0,0),(0,1)); cell (0,2) gets the lock, stays blank; row badge `2 ✓`.
- L4 row 1 badge shows `1` (red, odd) → cell (1,2) pops shaded with lock → badge `2 ✓`.
- L5 first half: column 0 badge `2` → (2,0) lock, blank, `2 ✓`. Second half ("Column two has one"): column 1 badge `1` red →
  (2,1) pops shaded, lock → `2 ✓`.
- L6 row 2 badge shows `1` (red) → corner (2,2) pops shaded, lock → row 2 badge `2 ✓`. Column 2 badge stays grey `?`.

**check** (no chapter)
- L1 column 2 (c = 2) gets a pulsing outline; its badge `?` grows; tag `never planned for it!`.
- L2 the 3 row badges `2 ✓`, `2 ✓`, `2 ✓` slide to the right panel and turn into the word row `even + even + even = even total`
  (no digit rows: the voice says the general idea, not the example's numbers).
- L3 the column 0 and column 1 badges `2 ✓` slide in as operands of the word row `even total − even − even = even`
  (total − column one − column two = column three). Column 2's badge turns `2 ✓`.
- L4 an arrow diagram: `block pattern` ⇄ `good grid` (two arrows, "gives exactly one" / "set by its own block"); a second
  example flashes: block (0,0) ■ only → grid ■□■ / □□□ / ■□■ (verify: rows 2,0,2, columns 2,0,2). Small, top-right of the grid.

**count** (no chapter)
- L1 the 4 block cells each get a small `2` chip (`shaded or blank`); row of the 16 block patterns starts building as 2×2 mini
  blocks (cell 34 px) under the right panel, 8 per row, 2 rows, popping in quickly.
- L2 row `2 × 2 × 2 × 2 = 16` (≥ 56 px). The 16 mini blocks done, counter `16`.
- L3 the all-blank mini block gets highlighted; the main grid goes blank (all forced squares blank too); the mini block gets a red ✗.
- L4 row `16 − 1 = 15` (strike the blank mini block, not part of the equation), `15` success green + chime at END of the line;
  choice chip (C) 15 lights green.

**rows** (chapter "Solution 2: rows of zero or two")
- L1 main grid shrinks to the left (cell 130 px); right panel title `row by row`.
- L2 the 4 possible rows as strips (cell 60 px): `□□□` (blank), `■■□`, `■□■`, `□■■`, labelled `blank` and `leave one out: 3`.
  Each 2-shaded strip shows its blank cell with a small "left out" tick.
- L3 case header `1 row not blank`: main grid shows row 0 = ■■□, rows 1–2 blank; column badges under columns 0 and 1 show red
  `1 ✗`. Big ✗ → `0 ways`.
- L4 header `2 rows not blank`: rows 0 and 1 = ■□■ and ■■□ → the badges under columns c = 1 and c = 2 go red `1 ✗` (different pairs fail);
  then row 1 becomes ■□■ (same pair) → column badges `2 ✓`, `0 ✓`, `2 ✓`. The 4 shaded cells form corners of a rectangle; outline
  that rectangle in purple.
- L5 row `3 × 3 = 9` with labels `rows: 3` (leave one row out) and `columns: 3`; 9 mini grids (one row of 9) pop in: rows {0,1},
  {0,2}, {1,2} × column pairs {0,1}, {0,2}, {1,2}. Card `2 rows: 9` stays top-right.

**three-rows** (no chapter)
- L1 header `3 rows not blank`; row `3 × 2 = 6` shaded squares; each column badge with tag `0 or 2` (`3 is odd`).
- L2 column badges all `2`; then the 3 blank cells get a purple dot each; tag `one blank per row, one per column`.
  Main grid example: ■■□ / ■□■ / □■■ (blanks at (0,2), (1,1), (2,0)).
- L3 the top row's blank dot steps through its 3 spots (jump, don't slide) `3`; the next row's blank shows `2 left` (the column
  used above greyed); the last row `1`.
- L4 row `3 × 2 × 1 = 6`; 6 mini grids pop in (each = 6 shaded squares, blanks one per row and column). Card `3 rows: 6`.
- L5 row `9 + 6 = 15` (the `2 rows: 9` and `3 rows: 6` cards slide together), `15` success green + chime at END of the line.
- L6 all 15 mini grids in one block (9 + 6, two rows), tag `see every shape`.

**traps** (chapter "Common traps")
- Choice row at the top; each wrong chip gets ✗ when its trap starts.
- L1 chip D `16`: the 16 mini blocks return; the blank one is red-circled, tag `blank grid: not allowed`.
- L2 chip A `7`: main grid with the whole top row outlined purple, labelled `free?`; row `2 × 2 × 2 − 1 = 7`.
- L3 chip B `8`: same picture, row `2 × 2 × 2 = 8`, tag `blank grid left in`.
- L4 chip E `31`: top row + left column outlined purple (cells (0,0),(0,1),(0,2),(1,0),(2,0)), label `5 squares`.
- L5 row `2 × 2 × 2 × 2 × 2 = 32`, then `32 − 1 = 31`.
- L6 the top row shades all 3 cells → its badge red `3 ✗`; tag `a full row must be even itself`.
- L7 habit card: "Find the free squares. Check the forced ones. Remove what's ruled out."

**variant** (chapter "Your turn: a three by four grid")
- Card: "In how many ways can you shade at least one square of a grid 3 rows tall and 4 columns wide so that every row and every
  column has an even number of shaded squares?" (no choices). A blank 3×4 grid (cell 150 px, 6 px gap, top-left (200, 260);
  cell (r, c) at (200 + c·156, 260 + r·156)), brackets `3 rows`, `4 columns`.
- Do not draw the free block or any forced squares before variant-answer.

**try2** pause card `<Countdown seconds={5}>`; variant card + blank 3×4 grid visible. No counts, no block outline.

**variant-answer** (chapter "Three by four: the answer")
- L1 purple free-block outline on rows 0–1 × columns 0–2 (6 cells), label `2 rows by 3 columns`; row `2 × 3 = 6` free squares.
- L2 cells (0,3), (1,3) get the amber lock (`forced by the row`), then (2,0), (2,1), (2,2) (`forced by the column`).
- L3 corner (2,3) lock `fixes the bottom row`; column 3 badge turns `even ✓` with tag `even total`.
- L4 row `2 × 2 × 2 × 2 × 2 × 2 = 64`, then `64 − 1 = 63`; `63` success green + chime at END of the line.

**recap** (chapter "Recap")
- L1 card row 1: "Find the squares you can set freely. Check the forced ones always work." (mini: main grid with purple block + locks).
- L2 card row 2: "Remove any case the question rules out." (mini: blank grid with red ✗).
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep shading, keep checking!" />` (0-based line index 2).

## Numbers that must be on screen per line (shown == said)
- intro: 4 (block), 9 (`4 → 9`). question L1: 3-by-3; L4: 7, 8, 15, 16, 31.
- asked L1: 3 (the strip), 0, 2; L2: 1, 3, 3 rows, 3 columns; L3: (blank grid).
- free L2: 2-by-2; L3: 2; L4: 1, 2; L5: 2, 1 (column badges; "column one / two" labels on the columns); L6: 1.
- check L2: (words only: even + even + even); L3: column one, two, three labels; L4: (none).
- count L1: 4 block squares, 2 choices; L2: 2 × 2 × 2 × 2 = 16; L4: 16 − 1 = 15.
- rows L2: 2 shaded, 3 squares, 3 ways; L3: 1 row, 2 columns, 1 each; L4: 2 rows, 2 columns, 1; L5: 2 rows, 3, 2 columns, 3 × 3 = 9.
- three-rows L1: 3 rows of 2, 6, 0 or 2, 3 is odd; L2: 2, 1 blank; L3: 3, 2, 1; L4: 3 × 2 × 1 = 6; L5: 9 + 6 = 15.
- traps L1: 16; L2: 7, 2 × 2 × 2 − 1 = 7; L3: 8 (2 × 2 × 2 = 8); L4: 31, 5 squares; L5: 2 × 2 × 2 × 2 × 2 = 32, 32 − 1 = 31.
- variant L1: 3 rows, 4 columns. variant-answer L1: 2 × 3 = 6; L2: top 2 rows, first 3 columns; L4: 64, 64 − 1 = 63.
- Never show 15 before count L4 (no running counter through 15 in intro/question/asked). Never show 63 or 64, or the 3×4 free
  block, before variant-answer. `verify.py` asserts every number above.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"4 squares decide all 9?"** (the 4 in purple). Figure: the 3×3 grid, big, the worked example
(■■□ / ■□■ / □■■) with the top-left 2×2 purple outline + `free`, the 5 other cells with amber locks, and all 6 parity badges
green `2 ✓`. No 15, no counts, no captions, no choice row.

## meta.json text (step 7)
- **title** (67 chars): `AMC 8 Practice: Grid Shading, Even Rows and Columns — 4 Decide All?`
- **description**:
  ```
  AMC 8 practice problem on shading a 3-by-3 grid so every row and column has an even number of shaded squares, solved with free and forced squares and by building the grid row by row. (Level 5 of 5)
  In how many ways can you shade at least one square of a 3-by-3 grid so that every row and every column has an even number of shaded squares?
  Vantee finds the squares you can shade freely and shows why the rest are forced, then counts the grids row by row. Then try a 3-by-4 grid yourself.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `In how many ways can you shade at least one square of a 3-by-3 grid so that every row and every column has an even number of shaded squares?\n(A) 7  (B) 8  (C) 15  (D) 16  (E) 31\n\nComment your answer before you watch the solution!`
