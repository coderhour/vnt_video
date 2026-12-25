# Brief: 2026-12-24-straight-threes-board

Answer **6, choice C (index 2)**. Variant answer **7**. NEAR parent `2026-11-15-tiling-3x5-board` (squares, a different problem; only its board look helps).
Prompt (verbatim): "How many ways are there to cover the \(3 \times 6\) board shown with \(1 \times 3\) tiles, with no gaps or overlaps?"
Choices A–E: 4, 5, 6, 8, 9.
Lines are 0-based within each scene. `caption_digits` on; keep all maths and meaning. Show each number when its line says it, not before.
Look: standing tile green `#0cc281`, lying tile violet `#7b61ff`; block = three stacked lying tiles with a soft outline. S = standing tile, B = block.
Board 3 rows × 6 columns, all squares equal (a grid, no lengths, so nothing needs drawing off-scale).

## Not on screen before
- A block: before `sol1-block` 4. Counts by blocks: as each `sol1-count` line says them.
- 6 as a RESULT and the green chip C: before `sol1-count` 5. (6 as the column count is in the prompt.) Variant: 7 only at `variant-answer` 5.

## Scenes
- intro 0: empty board, one long three-square tile sliding along above it.
- question 0–3: board + prompt card; 1 row and column brackets 3, 6; 2 the 1×3 tile; 3 choice row.
- asked 0: one tile flat, then turned upright, beside the board. 1: the upright tile fills one column (use column 4), then clears.
- try1: pause card, countdown 5, board + prompt + choices.
- sol1-block 0: top left square pulses "?". 1: S in column 1. 2: swap to a lying tile in row 1, columns 1–3; the square under its left end pulses.
  3: a ghost S tries that square, "only 2 left", bounces; a lying tile drops into row 2. 4: row 3 too; outline the 3×3 block (aha beat).
  5: arrow left to right, lay an example B S S S.
- sol1-count: board left, table right. 0: S×6, row `no blocks → 1`. 1: one B + S S S. 2: the block steps through BSSS, SBSS, SSBS, SSSB, row `1 block → 4`.
  3: B B, row `2 blocks → 1`; a ghost third block hangs off the edge. 4: `1 + 4 + 1` no result. 5: `= 6`, choice C green, chime at line end.
- sol2: table `width | ways`. 0: empty. 1: widths 1 and 2 → 1, 1. 2: width 3 → 2 (pictures SSS, B). 3: long board, S at the left, rest bracketed "1 shorter".
  4: B at the left, rest "3 shorter"; rule card "1 back + 3 back". 5: `2 + 1 = 3`, `3 + 1 = 4` with arcs. 6: `4 + 2 = 6`, check. 7: pill "long boards".
- traps: see below. - variant 0–1, try2: empty board 4 rows × 8 columns and a 1×4 tile; no working.
- variant-answer 0: a lying tile, then three more under it, 4×4 block. 1: S×8 → 1. 2: B among S S S S, five places → 5. 3: B B → 1. 4: `1 + 5 + 1`. 5: `7`, green, chime.
- recap 0: S B S S strip. 1: SignOff "Stay curious!".

## Traps
- A 4 (0): the 3×5 board (bank note). - B 5 (1): one covering missed, e.g. all standing (gray it out of six thumbnails).
- D 8 (2–3): 1, 1, 2, 3, 5, 8 from adding the LAST TWO counts; line 3 redraws the arc from three back.
- E 9 (4): the 3×7 board, `6 + 3 = 9` (bank note).

## Thumb
Chip "AMC 8 Practice". Hook "How Many Ways?" ("Ways?" red). Figure: empty 3×6 board, one violet and one green tile beside it, not on it. No block, no 6.
