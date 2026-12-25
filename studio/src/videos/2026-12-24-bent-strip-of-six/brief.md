# Rectangles in an L of six squares (c1-491, counting bank)
**Answer 15 = choice C (index 2). Variant (letter T, bar 5, column 4): 24.**
Prompt (verbatim): "The L shape shown is made of \(6\) unit squares: a column of \(4\) and a row of \(3\) that share the corner square. How many rectangles of any size are in the figure? (Squares count as rectangles.)"
Choices A–E: 6, 10, 15, 16, 21. NEAR (closest idea: 2026-11-29-corner-cut-grid, an L with arms two squares wide). New scenes.

Figure: unit squares, u ≈ 150 px. Cells (x, y) from the bottom left: column (1,1)–(1,4), row (1,1)–(3,1), corner (1,1).
Colours from sol1-arms on: column purple #7b61ff, row teal #0cc281, corner square split into both.
Counting only: nothing is measured, no length labels, so there is no off-scale concern. Squares stay square.

## Must not be on screen early
- 15 (except its choice chip) or its ✓: not before sol1-overlap:5. `10 + 6 − 1` has no result on :4.
- Before the pause: no arm colours, no split L, no counters.
- 24: not before variant-answer:5. No choices for the variant.

## Scenes (scene:line)
- intro: the whole L from frame 0; its squares pulse once in order, down the column and along the row. No number.
- question:2 column glows, then row, then the corner square pulses. :3 question sentence + a single square glows. :4 chips A–E as said.
- asked:1 one square, then the whole column outlined in grey. :2 a dashed 2×2 block at the corner: (2, 2) is empty, red XMark.
- try1: PauseCard, question + chips visible, 5 s.
- sol1-arms:1 arms coloured, then pulled slightly apart with the corner square in both copies; back together. :2 dashed 2×2 at the corner,
  "missing" on (2, 2). :3 tag "column OR row".
- sol1-count:1–:2 heights 1, 2, 3, 4 slide through 4, 3, 2, 1 spots (one shape, ghosts, ×n). :3 `4 + 3 + 2 + 1 = 10`. :4 the same on the row, `3 + 2 + 1 = 6`.
- sol1-overlap:1 `10 + 6 = 16`, corner glows in both colours. :2 "×2" tag on the corner. :3 arms' only common square outlined.
  :4 `10 + 6 − 1` (no result). :5 `= 15`, chip C green, chime.
- sol2:1 two bins "uses the corner" / "doesn't". :2 up from the corner: 1, 2, 3, 4 tall, `4`. :3 right: 2, 3 long, `2`; bin 1 = `6`.
  :4 the corner square fades; strips of 3 and 2 remain. :5 `6` and `2 + 1 = 3`. :6 `6 + 6 + 3 = 15`. :7 "when to use" pill.
- traps: a small L per card. 6: row only. 10: column only. 16: `10 + 6` with the corner ×2 in red. 21: the L swings straight into a strip of 6,
  `21`; then it bends back and a strip through the corner snaps (red); tag "6 have to bend".
- variant / try2: letter T: bar (1..5, 4), column (3, 1..4), 8 squares; the shared square pulses on "part of the bar". 5 s.
- variant-answer:2 `5 + 4 + 3 + 2 + 1 = 15`. :3 `10`. :4 shared square ×2, `15 + 10 − 1`. :5 `= 24`, chime.
- recap:1 the two-colour L with the split corner. :2 SignOff "Have fun with it!".

## Traps
- 6: only the row (bank note). 10: only the column (bank note). 16: corner square counted twice (bank note).
- 21: all strips of a straight strip of 6; the 6 that use the corner and go out both sides (3 starts × 2 ends) would bend.

## Thumb
Hook "Got All of Them?". Figure: the plain L, big, one colour, no split corner, no number.
