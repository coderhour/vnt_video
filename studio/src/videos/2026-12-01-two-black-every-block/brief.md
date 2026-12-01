# Build brief: 2026-12-01-two-black-every-block

AMC 10-style explainer (app-first, no full render: meta.json has `"mp4": "pending"`), question
`amc_practice_amc10_counting_template:c2-018` (difficulty 5). Answer **46** (choice C, index 2) = 16 + 30 = 16 + 32 - 2.
Variant: 5 rows x 3 columns, same rule: **38** = 32 + 8 - 2 (no choices shown).
`narration.json` (52 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list
every reworded line). Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on
1920x1080 (y down). Stage above y ~ 860. `caption_digits: true`.

Bank prompt (verbatim on the question card): "Each square of a grid with \(4\) rows and \(5\) columns is painted black or
white so that every \(2\times 2\) block of squares has exactly two black squares. How many different paintings are possible?"
Choices A-E: 30, 44, 46, 48, 62.

Hook: **surprise** (as assigned). True, checkable: 2^20 = 1,048,576 paintings; 46 pass, i.e. under 1 in 10,000 (every
choice value is also under 1 in 10,000, so the hook leaks nothing). "A single row can paint the whole grid": a top row with
a same-colour pair forces every row (verify.py). Never show 46 (or 16 + 30 as a sum result) before sol1-count L5.
No duplicate in videos/ (closest: 2026-11-29-zero-one-even-grid = parity of rows/columns, different trick).
Sign-off: `<SignOff start={at(recap, 2, 0.1)} text="Keep that pencil moving!" />` (recap L3).

## Global rules
- Never show 46 / a check on C before sol1-count L5 (chime at END of that line). Variant: never show 38 before
  variant-answer L3 (chime at end).
- Shown == said: every spoken number on screen when said (20, 1,000,000, 10,000, 4, 5, 2, 12, 32, 16, 30, 48, 44, 62, 38, 8...).
- Colours: black squares = `#333333` fill; white squares = `#ffffff` fill; grid lines `#9aa0a6` 3 px; unpainted = light
  grey `#eef0f2` with a "?" (48 px). Block highlight = primary `#0cc281` 6 px outline. Forced/flip arrows = secondary
  `#7b61ff`. Traps red `#ef4343`, correct green `#21c45d`. Family cards: rows family = secondary purple, columns family =
  primary green, checkerboards = both (striped / purple-green outline).
- Black/white squares must stay readable on the light background: white squares need the grey outline always.

## Shared figure: the 4 x 5 grid (left)
Cell 110 px, top-left (150, 200): columns x 150-260-370-480-590-700, rows y 200-310-420-530-640. Bottom 640 < 860.
Column/row index labels not needed. Right panel x 860-1880 for working rows, mini blocks, trees.
Sample valid painting P (column family, NOT a checkerboard), B = black, W = white:
  row1 B B W B W / row2 W W B W B / row3 B B W B W / row4 W W B W B (verified: every block 2 black).
Rows-family sample Q (not a checkerboard): row1 B W B W B / row2 W B W B W / row3 W B W B W / row4 B W B W B.
Checkerboards: K1 starts B at top-left, K2 starts W.
The 12 blocks = 3 block-rows x 4 block-columns; a block's top-left cell is (row r, col c), r 1-3, c 1-4.

## Scenes
**intro** (figure on screen from frame 0): grid P painted. L1: counter text "20 squares", then "2^20 = 1,048,576: over a million paintings" (KaTeX
`2^{20}`) at right (x 900, y 300); a green outline sweeps over a few blocks (one by one, each showing "2" badge);
then text "1 rule: fewer than 1 in 10,000 pass". L2: "Surprise!" pill (secondary); top row glows, a purple arrow cascades
down the grid row by row (row 2, 3, 4 flash), text "1 row decides it all". Do not show 46.
**question**: question card (bank prompt) top-right (x 860-1880, y 120-480), grid shrinks to left (scale 0.8, keep P
but fade its colours to unpainted "?" squares, so the figure is the empty grid with 4 rows / 5 columns labelled "4 rows",
"5 columns" with brackets). L2: one block outlined green with "2 black" tag. Choice chips A-E row (y ~ 620-700, right
side) light up as read on L4-L5 (`Choice` lines). Full card by ~8 s.
**asked**: L2: a green 2x2 outline slides block to block through all 12 positions (step cell to cell, never a smooth
tween; leave faint ghosts), counter "x12" ticks 1..12; show `3 \times 4 = 12` small under the counter. L3: one block
shows 2 black + 2 white with tag "2 black, 2 white"; tag "count whole paintings" on the grid.
**try1**: PauseCard `<Countdown seconds={5}>`, question card still visible.
**top-row** (chapter): empty grid. L1: top row outlined. L2: top row flickers through a few B/W patterns (step, not
tween), row `2 \times 2 \times 2 \times 2 \times 2 = 2^5 = 32` on the right.
**block-rule**: right panel: three mini 2x2 blocks (cell 90 px) at x 900 / 1230 / 1560, y 260: tops BB, WW, BW;
bottoms "?". L1: grid's block (r1, c1) outlined, its top pair glows. L2: mini block 1 bottom fills W W; caption-row under
it `2 + 0 = 2`. L3: mini block 2 bottom fills B B (`0 + 2 = 2`). L4: mini block 3 bottom shows "1 black" tag (two options
BW / WB as small ghosts; `1 + 1 = 2`).
**forced**: main grid with top row = P row1 (B B W B W), row 2 unpainted. L1: side-panel row (48 px) "bottom pair = 2 - top pair"; on the
grid, small chips on the row 1 / row 2 line, centred under each top pair, give the blacks needed below:
cols 1-2 "0", cols 2-3 "1", cols 3-4 "1", cols 4-5 "1".
L2: generic chain: purple arrows hop right along row 2 (cell to cell) with "forced!" ticks (no colours yet). L3: cols 1-2
of row 2 fill W W (flip arrows from the B B above). L4: chain fills row 2: col3 B, col4 W, col5 B, each via an arrow from
its left neighbour; then label row 2 "= top row flipped" and show the flipped row next to the original on the right
(B B W B W -> W W B W B).
**alternate**: L1: new top row B W B W B; a "?" sweeps its 4 neighbour pairs: none match. L2: tag "alternates" on the row.
L3: each top pair gets a "1" tag; row 2 must alternate. L4: two ghost options for row 2 on the right: "same" B W B W B and "flipped" W B W B W, tag "2 choices".
**sol1-count**: right-panel tree: root "32 top rows" splits into "2 alternate" (purple) and "30 with a same-color pair"
(green; show `32 - 2 = 30`). L1-L2: purple branch: `2 \times 2 \times 2 \times 2 = 16` with tiny labels under the
factors "top, row 2, row 3, row 4". L3: green branch: grid shows P rows cascading down as flips. L4: `30 \times 1 \times 1
\times 1 = 30` (each lower row forced). L5: `16 + 30 = 46` -> answer badge "C: 46" (chime at end of line).
**families** (chapter): L1: grid P; purple/green vertical arrows down each column showing B->W->B->W flips. L2: tag
"every COLUMN alternates" on P; then grid Q appears (smaller, right) with horizontal arrows: "every ROW alternates".
L3: two family cards: "All rows alternate" (Q) / "All columns alternate" (P). L4: on Q a block outlined: its top row pair
"1" and bottom pair "1"; on P a block outlined: left column pair "1", right column pair "1". L5: rows card: four row strips
each with a start-colour toggle, `2^4 = 16`. L6: columns card: five column strips, `2^5 = 32`.
**overlap**: Venn: two circles (purple rows, green columns); checkerboards K1, K2 (mini grids) slide into the overlap.
L1: "counted twice" tag. L2: `16 + 32 - 2 = 46` (green). L3: small "when?" note "spot the 2 families -> 3 numbers".
**traps** (chapter): four red trap cards (each with its arithmetic):
  D 48: `16 + 32 = 48` "checkerboards counted twice"; B 44: `16 + 32 - 2 - 2 = 44` "removed twice";
  A 30: `30` "only the forced paintings (misses the 16)"; E 62: `2^5 + 2^5 - 2 = 62` with the first `2^5` crossed red and
  `2^4 = 16` written beside (L5: "4 rows, not 5").
  Lines: L1 D, L2 B, L3 A, L4-L5 E.
**variant** (chapter): empty grid 5 rows x 3 columns, cell 100, top-left (250, 180) (bottom 680), label "5 rows",
"3 columns"; one block outlined "2 black". Text "How many paintings?".
**try2**: PauseCard `<Countdown seconds={5}>`, variant grid visible.
**variant-answer**: L1: rows card `2^5 = 32`; L2: columns card `2^3 = 8`; L3: `32 + 8 - 2 = 38` (chime at end).
**recap** (chapter): summary card: "Every row alternates, or every column does" with Q and P mini grids; L2 row
"Count both families, subtract the overlap" `16 + 32 - 2`; L3 SignOff "Keep that pencil moving!".

## Thumb (`Thumb` on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; hook "Think It's 48?" at 96 px with "48" in red `#ef4343`. Figure: the 4 x 5 grid painting P
(big, right half), one 2x2 block outlined green with a "2" badge. No answer, no choices, no captions.
Title (meta.json): "Two Black in Every 2x2 Block: How Many? | AMC 10 Counting" — thumb hook shares no word with it.
