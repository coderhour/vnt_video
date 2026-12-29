# Rectangles in a 4-3-2-1 staircase (c1-905, geometry bank) — TWIN of 2026-10-30-staircase-rectangles (5-4-3-2-1)
**Answer 35 = choice D (index 3). Variant (rows 6, 4, 2): 50.**
Prompt (verbatim): "The staircase shape has rows of \(4\), \(3\), \(2\) and \(1\) squares, as shown. How many rectangles of any size are in the figure? (A square counts as a rectangle.)"
Choices A–E: 20, 30, 34, 35, 40.

Reuse the parent's Composition (`Stair`, `Cell`, `Hop`, `Counter`, `Products`, `ColSum`) with `Map.n = 4` (u ≈ 125 px). Cells are
(column, row): columns from the LEFT, rows from the BOTTOM. Rows are lined up on the left, widest at the bottom.
Counting only: nothing is measured, no length labels, so there is no off-scale concern. Squares stay square.

## Must not be on screen early
- 35 (except its choice chip), its ✓, or a running total of 35: not before tall:6. Before the pause: no colours, no counters, no times table.
- 50, or "21 + 20 + 9 =" with a result: not before variant-answer:5. No choices for the variant.

## Scenes (scene:line)
- intro: the staircase from frame 0; the four steps pulse once from bottom to top. No number.
- question:2 rows pulse as they are said (4, 3, 2, 1). :3 question sentence. :4 one unit square glows. :5 chips A–E as said.
- asked:1 one 2×2 block at the bottom left (neutral grey). :2 a block 4 wide, 2 tall on the bottom rows: cell (4, 2) is missing, red, XMark.
- try1: PauseCard, question + chips visible, 5 s.
- flat (parent `Flat`): :3–:4 on the bottom row slide lengths 1, 2, 3, 4 through 4, 3, 2, 1 spots (`Hop` + ×n), then `4 + 3 + 2 + 1 = 10`.
  :5 rows 2, 3, 4 get `6`, `3`, `1` at their right end. :6 `10 + 6 + 3 + 1 = 20`, label "1 row tall".
- tall (parent `Tall`): :1 bottom two rows glow, clipped to 3 columns; cell (4, 1) dims. :2 the two-row bands in turn, widths 3, 2, 1: `6 + 3 + 1 = 10`.
  :3 three-row bands, widths 2, 1: `3 + 1 = 4`. :4 the left column, `1`. :5 table by height 20, 10, 4, 1, no total. :6 `= 35`, chip D green, chime.
- corner (parent `Corner`): :3 cell (3, 2) = top-right square. :4–:5 the block columns 1–3 × rows 1–2, `3 × 2 = 6`; bottom-left square hops the 6 cells.
  :6 everything below and left of the cell shaded, inside the stairs. :7 products fill in, row 1: 1 2 3 4; row 2: 2 4 6; row 3: 3 6; row 4: 4.
  :8 column sums 10, 12. :9 column sums 9, 4, then `10 + 12 + 9 + 4`. :10 `= 35`. :11 "Tall stairs? Fill in a times table."
- traps: a small staircase per card. 20: the four rows as separate strips. 30: heights 1 and 2 only. 34: every height but the left column, which
  pulses red. 40: `4 × 10` struck out; the rows' true counts 10, 6, 3, 1 beside it.
- variant / try2: new staircase, rows 6, 4, 2, lined up on the left (:2) (n = custom widths, 12 cells). 5 s.
- variant-answer: :1 empty cells + column numbers 1–6, row numbers 1–3. :2 row 1: 1–6, `21`. :3 row 2: 2 4 6 8, `20`; row 3: 3 6, `9`.
  :4 `21 + 20 + 9`. :5 `= 50`, chime.
- recap: :1 the height table again, small. :2 SignOff "Keep climbing!".

## As built (where it differs)
- flat:5 the row ends show the working: `3+2+1 = 6`, `2+1 = 3`, `1`. A running ×n sits at the end of the bottom row while a strip hops.
- tall:2-3 each band's width stays at its top row (`3 wide`, then `3 wide: 6`).
- corner:6 the shaded block is shown for four squares in turn: (3, 2), (2, 3), (1, 4), (4, 1).
- traps: one staircase under the choice row; for 40 the wrong idea "10 in every row?" is struck, not `4 × 10`.
- variant:1 the two squares lost at each step are dashed.
- variant-answer:3 "two, four, six, eight, twenty" use fixed offsets 50, 69, 85, 106, 123 read from the spectrogram (words.json has them wrong): redo them if this line is re-voiced.

## Traps
- 20: one row tall only (bank note). 30: heights 1 and 2 only (bank note).
- 34: one rectangle missed, e.g. the 1 × 4 left column. 40: 4 rows × 10, as if every row were as long as the bottom one.

## Thumb
Hook "Climb and Count" (≠ title words). Figure: the plain 4-3-2-1 staircase, big, one 2×2 block tinted. No number, no times table.
