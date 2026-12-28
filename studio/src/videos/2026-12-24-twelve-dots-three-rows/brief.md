# Build brief: 2026-12-24-twelve-dots-three-rows
Question `amc_practice_amc8_mock_test_template:c2-571` (Level 5). Answer **200** (choice **C**, index 2). Variant (4 rows of 4 dots): **516**.
Prompt (verbatim on the card): "Twelve dots are arranged in \(3\) rows of \(4\), with neighboring dots \(1\) unit apart, across and up. How many triangles have all three corners at these dots?"
Choices: (A) 192, (B) 196, (C) 200, (D) 204, (E) 220. The parent's were 196/200/204/208/220: **letters move, 208 is gone, 192 is new**.
Parent: `2026-12-14-garden-stake-triangles` (same maths). Reuse its scenes and grid (x 735/885/1035/1185, y 300/450/600; col, row from the top).
Sibling `2026-12-24-twelve-dot-triangles` uses the parent's 3×5 variant; this one doesn't. Lines are 1-based. Captions show digits. Even spacing is given.

## Not before its line
- 200, a ✓ on chip C: sol1-total L3. 220 as a count: sol1-all L3. Slanted flat lines: sol1-slant L3. "12 + 4 + 4": sol1-total L1.
- Before the pause only ONE flat example (three top-row dots, asked L2).
- Variant: 516 only at variant-answer L8; 560 at L1, 44 at L6; no flat line on the 4×4 grid before variant-answer. Its card shows no choices.

## Scenes
- **intro** (new look): a card with 12 punched holes (3 rows of 4); a thread stitches the triangle (col0,row0),(col3,row0),(col1,row2). No garden, no stakes, no Hal.
- **question**: as parent; L2 the holes become plain dots; L4 chips A 192, B 196, C 200, D 204, E 220. All chips on screen by ~8 s.
- **asked, try1, sol1-all, sol1-rows, sol1-slant**: as parent.
- **sol1-total**: as parent; L3 lights chip **C** (not B). Chime at the END of the line.
- **sol2** (8 lines): as parent, but L4 lights the six pairs in turn and L7 shows `64 − 4 − 4 = 56`.
- **traps** (seven lines, four cards):
  - L1 E 220: keeps every group, flat ones too.
  - L2 D 204: `220 − 12 − 4 = 204`, the slants unstruck, violet, pulsing.
  - L3–L5 B 196: every top dot with two slant arrows, `220 − 12 − 4 − 8 = 196`; L5 the off-grid arrows fade, "4 lines, not 8". (As the parent's A card.)
  - L6 A 192 (new): the 3 rows and 4 columns light red, each badged "4".
  - L7: `7 × 4 = 28`, `220 − 28 = 192`; then one column with its single red line, chip on the right "a column: 1, not 4".
- **variant** (new): the 3×4 grid, then a fourth row of dots slides in below (4 columns × 4 rows, spacing 130, centered x 960, y 405–795; the card sits above it, y 150). Card "4 rows of 4 dots, equally spaced.
  How many triangles have all three corners at these dots?"
- **try2**: as parent, with that card.
- **variant-answer** (new; the small 4×4 grid on the left, rows on the right):
  - L1: `(16 × 15 × 14) / 6 = 560`. L2: rows flash, `4 × 4 = 16`; columns flash, `4 × 4 = 16`.
  - L3: the two long diagonals (corner to corner) in violet; on one, grey out each dot in turn (×4); `2 × 4 = 8`.
  - L4: the four short diagonals: (1,0)-(2,1)-(3,2), (0,1)-(1,2)-(2,3), (2,0)-(1,1)-(0,2), (3,1)-(2,2)-(1,3); `4`.
  - L5: a ghost step "2 across, 1 down" from (0,0) lands off the grid at column 4 (red dashed circle); the same for "1 across, 2 down" at row 4.
  - L1's formula and the four count rows stay on screen; L5 chip "needs a grid 5 dots long".
  - L6: `16 + 16 + 8 + 4 = 44`. L7: `560 − 44`. L8: `= 516`, green; chime at the END of the line.
- **recap**: L1, L2 as parent. L3 `<SignOff start={at(scene, 2, 0.1)} text="Watch out for flat ones!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Pick Any Three Holes"**. Figure: the sewing card with 12 holes and a needle with thread, three holes ringed that are NOT in line.
No flat line (that's the key step), no number, no choices.
