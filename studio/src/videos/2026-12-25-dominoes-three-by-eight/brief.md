# Builder brief: 2026-12-25-dominoes-three-by-eight

Question `amc_practice_amc10_mock_test_template:c2-014` (AMC 10, level 4)
Prompt: In how many ways can a \(3\times8\) rectangle be completely covered by \(1\times2\) dominoes, with no overlaps and no gaps? (A domino may lie either way.)
Choices A 81, B 123, **C 153** (correct_index 2), D 164, E 177. Answer **153 (C)**. Variant (coverings with a domino crossing the middle line): **32**.
Core trick: cut each covering at its clean vertical cuts. Only a few uncuttable blocks exist: 3 of width 2, then 2 of each longer even width.

`verify.py` asserts every number (all 153 coverings enumerated, the blocks exactly as drawn below, both solutions, traps, variant, bank answer).
59 lines, `caption_digits` + `captions` map: don't change maths or meaning.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the chapter lines from tts.py.
Hook pattern: **surprise**, as assigned (3 × 7 is impossible, 3 × 8 is not). Sign-off: `<SignOff start={at(scene, 1, 0.1)} text="See you at the next one!" />` in `recap`.
Duplicate check: no video or sibling has a 3-row domino board. Nearest relative: `2026-11-01-domino-tromino-2x6` (2-row board with L pieces, "which tile covers the
corner square"). Here the board and tiles differ, solution 1 is a list of block widths, and odd widths fail. Keep the visuals different: no table of lengths 1 to 6.

Title: "Dominoes Can't Fill 3×7. But 3×8? | AMC 10 Counting" (51). Thumb hook: **"Think It's 81?"** ("81" in red `#ef4343`).
Pairs considered: (1) chosen;
(2) "3×8 Dominoes: Count Every Covering | AMC 10 Counting" / "Think It's 81?" (runner-up);
(3) "Twelve Dominoes, One 3×8 Board | AMC 10 Counting" / "How Many Ways?";
(4) "Spot the Clean Cut: 3×8 Dominoes | AMC 10 Counting" / "Where Does It Split?" (gives away the method);
(5) "Three Choices, Four Times? Dominoes | AMC 10 Counting" / "Not 81!" (gives away the trap's reason).
(1) beat (2): its hook is a true puzzle that reads on its own in 33 characters, and it matches the first spoken line.
Query test: "AMC 10 domino tiling problem", "3 by 8 rectangle dominoes how many ways", "AMC 10 counting recursion": covered by the title and the first description lines.

## Global rules
- Never show 153 as a result before `sol1` L9 (L8 shows `81 + 54 + 4 + 12 + 2 = ?`). Exception: the neutral choices row in `question` / `try1`.
- Never show 81 or 123 as a result before their lines. Never show 32, 121 or 18 (variant) before their `var-sol` lines.
- `intro` to `try1` show no clean cuts, no block outlines and no finished 3 × 8 covering (only an empty or part-filled board).
- Every finished covering drawn must be a legal one: each square covered once. Build all of them from the blocks below, never freehand.
- Dominoes never slide through each other or sit half on a square: drop them in from above, or fade in place. In the stretch (traps L5) lift, move, lower.
- Colours: standing domino = green `#0cc281`, flat domino = purple `#7b61ff`, clean cut = amber `#f59e0b` dashed line (8 px, sticks out 24 px above and below the board),
  empty squares that must be filled = amber glow. Traps red `#ef4343`, passes `#21c45d`.
- Maths >= 48 px, main rows >= 60 px, stage above y = 860, rows end before x = 1880.
- Lines below are 1-based (L1 = first line of the scene); `at()` is 0-indexed.

## Reused pieces
`<Board cols cell x y>`: 3 rows, `cols` columns, square cells, thin grey grid, white squares. Column c = 1.. from the left, row r = 1 (top), 2, 3 (bottom).
Square (c, r) has its top-left corner at (x + (c−1)·cell, y + (r−1)·cell). Domino = rounded rect inset 6 px. `V(c, r)` covers (c, r) and (c, r+1); `H(r, c)` covers (c, r) and (c+1, r).
Main board: cell 130, x = 440, y = 300 → 1040 × 390 (to x = 1480, y = 690). Block thumbnails: cell 48 or 60.
`<Block kind w>`, columns counted from the block's left edge. These are ALL the blocks (asserted in verify.py):
- `flat` (width 2): H(1,1), H(2,1), H(3,1).
- `zig` (flat domino at the bottom left), any even w: V(1,1), V(w,1); H(3,c) for c = 1, 3, ..., w−1; H(1,c) and H(2,c) for c = 2, 4, ..., w−2.
  - w = 2: V(1,1), V(2,1), H(3,1).
  - w = 4: V(1,1), H(3,1), H(1,2), H(2,2), H(3,3), V(4,1).
  - w = 6: V(1,1), H(3,1), H(1,2), H(2,2), H(3,3), H(1,4), H(2,4), H(3,5), V(6,1).
  - w = 8: the same with H(1,6), H(2,6), H(3,7), V(8,1).
- `zag` = `zig` flipped top to bottom (row r → 4 − r): standing dominoes become V(1,2), V(w,2), the single row is row 1.
`<WidthBar widths>`: the 8-wide strip as rounded bars whose lengths are to scale (a 4 is twice as long as a 2), each labelled with its width.

## Scenes
**intro** (2 lines, from frame 0): L1 an empty 3 × 7 board (cell 130, x = 440, y = 300, so 910 wide), tag "3 × 7"; on "NEVER" a red cross lands on the corner. No reason given.
L2 an eighth column slides in on the right, tag becomes "3 × 8", cross goes, big "?" to the right (x ≈ 1640).

**question**: L1 full prompt text at once (56 px, y 80..260) above an empty 3 × 8 board (cell 90, x = 600, y = 330 → 720 × 270); Mark sweeps on "3 × 8" and "1 × 2 dominoes".
L2 Mark on "no overlaps and no gaps" and "either way"; one V and one H sample domino beside the board, not on it.
L3-L4 choices row at y = 700, each chip on its word, all neutral. L5 name line: no change.

**asked**: L1 the 3 × 8 board, `3 × 8 = 24 squares`, `24 ÷ 2 = 12 dominoes`; one V labelled "stands up" and one H labelled "lies flat".
L2 the 3 × 7 board, `3 × 7 = 21`, tag "odd"; pairs of squares get ticked off and one square stays red: "10 dominoes cover 20, one square left".

**try1**: question + choices + `<Countdown seconds={5}>`.

**cuts** (chapter): the main board filled with blocks `flat(2) + zig(4) + zag(2)` (columns 1-2, 3-6, 7-8).
L1 a dashed vertical line steps along x = 1 .. 7 (steps, no tween): turns amber and stays at x = 2 and x = 6 ("clean cut"), flashes red on the crossed domino at x = 1, 3, 4, 5, 7.
L2 the board pulls apart at the two cuts into three pieces, tagged "block". L3 small empty 3 × 3 board: `3 × 3 = 9` "odd" cross; then `3 × 5 = 15`, `3 × 7 = 21` both crossed.
L4 four chips: 2, 4, 6, 8 columns wide, each with an empty "how many?" slot ("?").

**blocks-two**: big board, 6 columns shown (cell 130, x = 200, y = 300), right side x > 1100 is the shelf for finished blocks.
L1 column 1 glows, "3 squares". One V drops in at (1,1), the third square flashes "1 left". L2 clear; `flat` drops in, amber cut line at x = 2, a copy goes to the shelf.
L3 clear; V(1,1) + H(3,1) on "bottom", a small ghost of V(1,2) + H(1,1) on "top"; a tiny crossed picture "flat in the middle: 2 separate squares left".
L4 keep V(1,1) + H(3,1); square (2,3) pulses, (2,1) and (2,2) glow amber. L5 V(2,1) drops in, cut line at x = 2, copy to the shelf; it flips to give the twin, also on the shelf.
L6 shelf shows the three blocks, slot of width 2 = **3**.

**blocks-long**: same big board, starting from V(1,1) + H(3,1).
L1 H(1,2), H(2,2) drop in. L2 square (3,3) glows; a ghost V would overlap (3,2), red flash; H(3,3) drops in. L3 (4,1) and (4,2) glow; show the column-2 moment as a small inset, "same as before".
L4 on "four wide" V(4,1) closes, cut line at x = 4, copy to the shelf; reopen (remove V(4,1), add H(1,4), H(2,4), H(3,5)), V(6,1) closes at 6; the board extends to 8 columns (rescale to cell 110) and closes at 8.
L5 shelf (cell 40): width 4, 6, 8, each as zig + zag, slots become **2**, **2**, **2** (with the 3 for width 2 still there). "Flipped" = top to bottom, never left to right (that gives the same shape).

**sol1** (chapter): a list on the left, one row per case (`WidthBar` | product | count), running down y = 170, 290, 410, 530, 650; key at top right: "width 2: 3 blocks; width 4, 6, 8: 2 blocks".
L1 `? + ? + ... = 8`, "widths: 2, 4, 6, 8". L2 `2+2+2+2`, `3 × 3 × 3 × 3 = 81`. L3 `4+2+2`, `2 × 3 × 3 = 18`. L4 the 4-bar steps through its three places, then `3 × 18 = 54`.
L5 `4+4`, `2 × 2 = 4`. L6 `6+2` and `2+6`, `2 × 3 = 6`, `2 × 6 = 12`. L7 `8`, `2`. L8 the counts column lights up: `81 + 54 + 4 + 12 + 2 = ?`. L9 `= 153`, Answer badge "153 (C)", strong beat, chime at the END of the line.

**sol2** (chapter): L1 four empty boards 3 × 2, 3 × 4, 3 × 6, 3 × 8 in growing size with "?" counts. L2 on the 3 × 8 board: "first block" tinted, the rest labelled "shorter rectangle: known".
L3 3 × 2 → `3`. L4 two rows: first block 2: `3 × 3 = 9`; first block 4: `2`; then `9 + 2 = 11`. L5 `3 × 11 + 2 × 3 + 2 = 33 + 6 + 2 = 41`, each term under its picture (first block 2, 4, 6).
L6 `3 × 41 = 123`. L7 `2 × 11 = 22`, `2 × 3 = 6`, `2`, each with a WidthBar (2 | 6 left, 4 | 4 left, 6 | 2 left, 8). L8 `123 + 22 + 6 + 2 = 153` with a check, chime at the end.
L9 two pills: "Short: list the blocks", "Long: build it up".

**traps** (chapter): choice chips on top, the current one lit.
L1 A: `3 × 3 × 3 × 3 = 81`, a WidthBar 2+2+2+2; the zigzag blocks dashed as "forgotten". L2 B: `3 × 41 = 123`, "first block 4, 6 or 8" dashed, `22 + 6 + 2 = 30 missing`.
L3 D: `4 × 41 = 164`, tag "missing a step". L4 a 6-column covering `zig(4) + zag(2)` (cell 80); the three width-2 blocks appear in front (left) in turn, "3 ways".
L5 the same covering alone: split `zig(4)`: its end V(4,1) and everything after it lift and move 2 columns right; H(1,4), H(2,4), H(3,5) drop into the hole → `zig(6) + zag(2)`; tag "+ 1 way".
L6 a covering starting with `flat`: no standing end, red cross "can't stretch"; `flat` + an empty 3 × 4 board "11 ways"; then `164 − 11 = 153`.
L7 E: `81 + 54 + 4 + 36 + 2 = 177` with 36 in red and `2 × (6 × 3) = 36` beside it; true row `2 × (2 × 3) = 12`.

**variant** (chapter): L1 an empty 3 × 8 board, a dashed ink line after column 4 (x = 4), 24 px beyond the board. L2 one H domino H(2,4) placed across the line and highlighted; "at least one crosses"; `153 coverings`.
**try2**: the same card + Countdown 5. No split into 3 × 4 halves.

**var-sol**: L1 the line turns amber ("clean cut"), board pulls apart into two 3 × 4 halves, tag "nothing crosses". L2 11 on each half, `11 × 11 = 121`. L3 `153 − 121 = 32`, chime at the end.
L4 a small check table with WidthBars and the middle line drawn through them: `8 → 2`; `6 + 2 and 2 + 6 → 12`; `2 + 4 + 2 → 3 × 2 × 3 = 18`; `2 + 12 + 18 = 32`.

**recap** (chapter): L1 the shelf of blocks (3, 2, 2, 2), then a few slide together into one 3 × 8 covering. L2 SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook lines "Think", "It's 81?" at 96 px, "81" in red. Figure: a 3 × 8 board, cell ≈ 75, left part covered by `zig(4)` (columns 1-4), columns 5-8 empty with a big "?".
No cut lines, no 153, no other choices.
