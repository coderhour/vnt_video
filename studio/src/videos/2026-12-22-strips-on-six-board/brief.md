# Builder brief: 2026-12-22-strips-on-six-board

Question `amc_practice_amc10_mock_test_template:c1-990`: the most 1×4 strips on a 6×6 board, no overlaps.
Answer **8 (choice C)**. Variant: 10×10 board, answer **24** (area says 25). Checks: `verify.py` (exhaustive search for 8;
rainbow and block colorings; both layouts; the jammed 7; the variant).
Hook pattern: which is bigger / guess first ("nine, or fewer?"). Sign-off: "You have got this!" (`SignOff text="You have got this!"`).
57 lines.

## Global conventions
- Board: 6×6, cell 110 px, top-left (130, 150) → board spans x 130–790, y 150–810 (stays above y 860). Rows/cols
  0-indexed in this brief, row 0 = TOP, col 0 = LEFT (same as verify.py). Right panel x 880–1860 for text, KaTeX and counters.
- Strip = rounded bar exactly covering 4 cells (inset 6 px), 5 px dark #333 outline. In plain scenes fill #0cc281 at 85 %;
  in colored scenes fill transparent (outline only) so the colors under it stay visible.
- Rainbow colors, by (row + col) mod 4: 0 = green #0cc281, 1 = purple #7b61ff, 2 = yellow #f5c542, 3 = blue #3b82f6
  (use ~45 % tints for cells, full color for chips). Blue squares are exactly the two diagonals row+col = 3 and row+col = 7.
  Counts: green 9, purple 10, yellow 9, blue 8.
- Block checkerboard: 2×2 blocks, block (row//2, col//2); green if block row + block col is even (4 corners + center = 5 blocks,
  20 squares), purple otherwise (4 blocks, 16 squares). Draw thick 4 px lines between blocks.
- Place strips one at a time (pop/slide-in per strip, ×n counter on the right). Never tween a strip through half-cell positions.
- **Never show before its line**: the "8" answer chip / choice C highlight before sol1-color line 9; any color count before
  sol1-color lines 6–7; the 24 before variant-ans line 1. The intro/question/asked figures show NO full layout of 8.
- Red #ef4343 only for trap cards; success green #21c45d for the answer chip.

## Scenes
**intro** (chapter "The question", ≤ 8 s): empty 6×6 board from frame 0, one green strip in row 0 cols 0–3, a dashed ghost strip
in row 2 with a "?". Right: big "36 squares ÷ 4 = 9 strips?" in two rows; L0 ends with chips "9" vs "fewer?" side by side
(the guess-first beat). L1: chips pulse, "Guess now" pill.

**question**: full question card on the right (KaTeX `1\times 4`, `6\times 6`) by L0, board stays left; choices row
A 6 · B 7 · C 8 · D 9 · E 10 on L2. L3 = shared name line.

**asked**: L0: animate one flat and one standing strip on the board (row 1 cols 1–4, col 5 rows 2–5), label "4 squares, straight".
L1: a strip overlapping another flashes red ✗; gaps OK tag "gaps allowed ✓". L2: goal pill "Most strips?".

**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-fit** (chapter "Eight strips fit"): L1: flat strips appear row by row in cols 0–3 (rows 0→5), counter ×1…×6.
L2: highlight cols 4–5 (light outline) "2 columns left". L3: standing strips col 4 rows 0–3 and col 5 rows 0–3, counter ×7, ×8.
L4: shade the empty corner rows 4–5, cols 4–5 grey with "4 squares, no fit". L5: dashed ghost strip hovers with "9th?".

**sol1-area**: right panel rows: `9 \times 4 = 36` (L0), "= the whole board" (L1), L2: "9 strips ⇒ every square covered" pill.

**sol1-color** (chapter "Rainbow coloring", the aha): L0: clear strips, paint diagonals in sweep from top-left corner.
L1: legend chips green, purple, yellow, blue, then the cycle repeats (show the sweep diagonal by diagonal in this order).
L2: one flat strip outline at row 2 cols 1–4; under it the 4 diagonals glow. L3: the strip's 4 squares get chips
"1 green, 1 purple, 1 yellow, 1 blue". L4: a standing strip col 5 rows 1–4 does the same (no overlap with the flat one). L5: blue squares pulse
(diagonals r+c=3 and r+c=7), text "1 blue per strip". L6–L7: count table fills in sync: Green 9 (L6), Purple 10 (L6),
Yellow 9 (L7), Blue 8 (L7); total 9+10+9+8 = 36 shown small. L8: blue row boxed: "8 blue ⇒ at most 8 strips".
L9: the 8-strip layout from sol1-fit returns as outlines over the colors (the hole rows 4–5, cols 4–5 holds no blue),
answer chip **8 · C** with chime at the END of the line.

**sol2** (chapter "Big checkerboard"): L1: board redraws as 9 blocks, block checkerboard colors. L2: label corner blocks +
center "5 green blocks". L3: `4 \times 4 = 16` purple squares. L4–L5: a flat strip steps cell by cell along row 0
(start col 0 → col 1 → col 2): at col 0 show "2 + 2"; at col 1 show block tallies "1 · 2 · 1" (green 1, purple 2, green 1)
→ "2 green + 2 purple"; at col 2 "2 + 2". Step from cell to cell, no smooth tween. L6–L7: `16 \div 2 = 8`, "≤ 8 strips".
L8: small side note "blocks = half a strip".

**traps** (chapter "Common traps"): one red card per choice, the board on the left showing each case.
- D 9: card `36 \div 4 = 9` (L0), then "area: might fit ✗ — blue: only 8" (L1).
- E 10: card `10 \times 4 = 40 > 36` (L2).
- A 6: board with 6 flat strips (cols 0–3, every row) (L3); L4: the two standing strips in cols 4–5 rows 0–3 pop in dashed: "+2 fit".
- B 7: jammed layout (L5–L6), strips (row, col, direction): (0,0,down), (0,2,right), (1,2,down), (1,4,down), (2,1,down),
  (2,3,down), (2,5,down). Gaps (grey): (0,1), (1,1), (1,3), (1,5), (4,0), (5,0), (5,2), (5,4). L6: label "no 8th fits".
  L7: pill "stuck ≠ most".

**variant** (chapter "Your turn: a variant"): 10×10 board, cell 66 px, same top-left (130, 150) → spans to 790, 810.
Text "1×4 strips on a 10×10 board", `100 \div 4 = 25` with "?" (L1). **try2**: pause card, `<Countdown seconds={5}>`.

**variant-ans**: L0: rainbow diagonals on the 10×10. L1: table Green 25, Purple 26, Yellow 25, Blue 24 (sum 100).
L2: "1 blue per strip ⇒ ≤ 24". L3: build: two flat strips per row (cols 0–3 and 4–7, all 10 rows, ×20), then standing
strips in cols 8 and 9 at rows 0–3 and 4–7 (×4); empty corner rows 8–9, cols 8–9. L4: `20 + 4 = 24` answer chip "24, not 25",
chime at line end.

**recap** (chapter "Recap"): L0: card "Area not enough? Color the board." L1: "Every strip covers the same mix →
the rarest color limits the count" with the small rainbow board beside it. L2: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Room for 9?"** (96 px, the "9" in red #ef4343). Figure: big 6×6 board
painted in the rainbow diagonals (tints), three solid strips (row 0 cols 0–3 flat, col 5 rows 0–3 standing, row 3 cols 1–4 flat)
and one dashed ghost strip with a "?" (row 5 cols 1–4). Never 8 strips, no counts, no answer.
Title "How Many 1×4 Strips Fit a 6×6 Board? | AMC 10 Counting" shares no key word with the hook.
