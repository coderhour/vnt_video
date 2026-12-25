# Brief: 2026-12-24-board-minus-two-corners

Answer **5, choice C (index 2)**. Variant answer **6**. NEAR parent `2026-11-15-tiling-3x5-board` (unrelated method; only its board look helps).
Prompt (verbatim): "Two corner squares are removed from a \(3 \times 4\) board, as shown. How many ways are there to cover the rest with \(1 \times 2\) dominoes, with no gaps or overlaps?"
Choices A–E: 3, 4, 5, 6, 11.
Lines are 0-based within each scene. `caption_digits` on; keep all maths and meaning. Show each number when its line says it, not before.
Look: standing domino green `#0cc281`, lying domino violet `#7b61ff`; forced moves get a small amber arrow. Missing corners: dashed outline with a ×.
Squares are (row, column), row 1 on top. Board: 3 rows × 4 columns without (1,1) and (3,4). All squares equal (a grid, no lengths, nothing off-scale).

## Not on screen before
- Any domino on the board: before `sol1-start` 1. Case counts: when said (3 and 1 at `sol1-down` 2 and 4, 4 at line 5).
- 5 as a result and the green chip C: before `sol1-right` 4. Don't show "10 squares" or "5 dominoes" before that. Variant: 6 only at `variant-answer` 6.

## Scenes
- intro 0: full 3×4 board, two scissors snips, the corners (1,1) and (3,4) fall off.
- question 0–3: board + prompt card; 1 the two missing corners pulse; 2 a 1×2 domino beside the board; 3 choice row.
- asked 0: the ten squares left glow (no count). 1: domino flat, then upright, beside the board.
- try1: pause card, countdown 5.
- sol1-start 0: (2,1) pulses; arrows to (3,1) and (2,2). 1: two small boards: "down" (2,1)+(3,1), "right" (2,1)+(2,2).
- sol1-down 0: big board, (2,1)+(3,1) placed; (3,2) and (3,3) pulse. 1: (3,2)+(3,3) placed; rows 1–2, columns 2–4 outlined 2×3.
  2: its three coverings as thumbnails: all standing; lying pair on columns 2–3 + standing column 4; standing column 2 + lying pair on columns 3–4. Tag 3.
  3: clear back to line 0; (3,2)+(2,2) and (3,3)+(2,3). 4: (2,4)+(1,4), then (1,2)+(1,3). Tag 1. 5: `3 + 1 = 4`.
- sol1-right 0: (2,1)+(2,2), then (3,1)+(3,2). 1: (3,3)+(2,3), then (2,4)+(1,4). 2: (1,2)+(1,3); tag 1 "forced". 3: `4 + 1` no result. 4: `= 5`, choice C green, chime.
- sol2 0: dashed vertical cut between columns 2 and 3. 1: left squares (1,2) (2,1) (2,2) (3,1) (3,2) numbered 1–5; one domino inside covers two of them, then clears. 2: tag "5 is odd". 3: three crossing slots, one per row.
  4: (1,2)+(1,3) crosses; left 2×2 block flips between its 2 ways; right (3,3)+(2,3), (2,4)+(1,4). Tag 2. 5: the whole picture turns 180°. Tag 2.
  6: (2,2)+(2,3) crosses; (1,2) red "stuck". No tag number. 7: all three rows cross, (2,1)+(3,1) and (1,4)+(2,4) stand. Tag 1. 8: `2 + 2 + 1 = 5`, check.
- traps: see below. - variant 0–1, try2: board without (1,1) and (1,4); no working.
- variant-answer 0: (2,1)+(2,2). 1: (3,1)+(3,2), (1,2)+(1,3); 2×2 left at rows 2–3, columns 3–4. Tag 2. 2: (2,1)+(3,1); (2,4) pulses.
  3: (2,4)+(3,4); columns 2–3, rows 1–3 outlined, 3 thumbnails, tag 3. 4: (2,4)+(2,3), then (3,4)+(3,3), (1,3)+(1,2), (2,2)+(3,2), tag 1. 5: `2 + 3 + 1`. 6: `6`, green, chime.
- recap 0: tight-spot square with two arrows. 1: SignOff "Mind the corners!".

## Traps
- B 4 (0): case one only, forced branch left out (bank note). - A 3 (1): stopped at the 2×3 block.
- D 6 (2): 3 + 3, both cases treated alike. - E 11 (3): the whole 3×4 board.

## Thumb
Chip "AMC 8 Practice". Hook "Can You Cover It?" ("Cover It?" red). Figure: the board with its two dashed missing corners and one loose domino beside it. No placed domino, no 5.
