# Builder brief: 2026-12-24-one-box-of-each

Question `amc_practice_amc10_algebra_template:c7-004` (AMC 10, level 4). Answer **C = 51** (brute force over sizes 1–100).
Variant: boxes of 5 and 8, sizes 1–50 → **26**. `verify.py` asserts every number below.
Hook pattern: which is bigger / guess first (do more sizes work, or more fail? paid off in the recap: 49 vs 51). Sign-off `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.
Related, not duplicates: `2026-11-19-coin-problems` (Core Formula video; its example 2 sets one of each aside but asks for the largest gap by formula), `2026-12-01-six-ten-fifteen-gaps` (three numbers, no minimum), `2026-12-22-mystery-coin-last-gap` (largest-gap formula), `2026-12-01-stamps-one-combo` (exactly one way). New here: "at least one of each" removed first, a fixed range, a count of what works.

Packaging: title "Boxes of 7 and 12: Which Orders Fail? | AMC 10 Word Problem"; **thumb hook "Can't Pack 84?"**
Pairs considered: (1) chosen; (2) "Is It 33? Packing Books in 7s and 12s | AMC 10" / "One of Each!"; (3) "More Work or More Fail? 7s and 12s | AMC 10 Word Problem" / "Guess First!";
(4) "19 Books Fit, 24 Don't | AMC 10 Word Problem" / "Why Not 24?"; (5) "Take One of Each Out First | AMC 10 Word Problem" / "7 + 12 = ?".
(1) beat (2): it states the whole puzzle in search words, and the thumb adds a surprise (84 = 12 × 7 = 7 × 12, yet no mix of both sizes makes it) without giving away an answer.

## Global visual language
- Box of 7 = teal `#0cc281` rounded box labelled "7"; box of 12 = purple `#7b61ff` box labelled "12", wider (widths 7 : 12, e.g. 105 and 180 px, height 90). Same colours everywhere (variant: 5 teal, 8 purple).
- Fail = red `#ef4343` tint + small ✗; works = pale green tint. Multiples-of-12 marks = solid purple cell, white number.
- "Size" (whole order, 1–100) and "left over" (0–81) are different things: always label the number line / grid "books left over". Never put sizes on the grid.
- **Leftover grid** (sol1-grid, sol1-count): 7 rows, 12 columns, value = row + 7 × column, row 0–6 top to bottom, column 0–11 left to right. Cell 98 × 84, top-left at (80, 190), so it ends at x = 1256, y = 778. Digits 48 px. The last two spots of column 11, rows 5 and 6 (82, 83) are out of range: leave them BLANK. Right panel x 1310–1860.
- Marks at (row, col): 0 (0,0), 36 (1,5), 72 (2,10), 24 (3,3), 60 (4,8), 12 (5,1), 48 (6,6). The column number = how many cells are left of the mark.
- **Never show 51 as a result before sol1-total line 1** (only as choice C); no choice is highlighted before then. **Never show 49 as a count of working sizes before sol2-count line 6.** **Never show 26 before variant-answer line 4.**
- In the intro and question show no tally, percentage or bar of works vs fails.
- Stage above y ≈ 860; maths ≥ 48 px; each chime at the END of its answer line.

## Scenes (line numbers from 0)
**intro**, from frame 0: a shelf of books, one box "7" and one box "12", and the chip "1 to 100 books". L1: two big cards "WORK?" and "FAIL?" with a question mark; chip "use both sizes". No numbers on the cards.

**question**: the full prompt on one card at once (≥ 48 px), a 7-box and 12-box below. L0 highlights "exactly 7 / exactly 12"; L1 "Every box must be full" and "at least one box of each size"; L2 "from 1 to 100" and "not". L3: choices A 33 · B 49 · C 51 · D 52 · E 67 pop in.

**asked**: L0 shared name line, prompt shrinks. L1: `7 + 12 + 12 = 31` with boxes ✓. L2: `12 + 12 = 24` with boxes, an empty dashed 7-box "missing", ✗. Goal chip: "count the sizes that fail".

**try1**: pause card, `<Countdown seconds={5}>`, short question and choices visible.

**sol1-aside** (chapter):
- L0: an order as a row of boxes; one 7 and one 12 lift out into a tray "one of each".
- L1: `7 + 12 = 19`; strip of sizes 1–18 turns red, tally card "too small: 18".
- L2: `size − 19 = books left over`; `19 → 0`, `100 → 81`; range chip "0 to 81".
- L3: rule chip "one of each" gets ✓; the rest of the row shows any mix, then an empty row (0 left over is fine).
- L4: question card "Which left-over numbers can't be made from 7s and 12s?"

**sol1-grid**: the leftover grid.
- L0: cells fill in row by row (all neutral); a "+7" arrow hops 0 → 7 → 14 in the top row.
- L1: example only: cell 12 pulses, then a green sweep runs right along row 5: 19, 26, …, 75. Fade it back out.
- L2: marks 0, 12, 24, 36 land on their words; chip `12 × 0, 12 × 1, …`. L3: 48, 60, 72 land; each row edge gets a tick "1 mark".
- L4: cell 29 (row 1, col 4; its mark 36 is to its right) pulses, step arrows left "−7": 29 → 22 → 15 → 8 → 1, none is a mark. Panel: `29 = 7s + 12s ?`
- L5: ✗ on those cells; then all cells left of a mark tint red, marks and everything right tint green.

**sol1-count**: same grid, red cells kept.
- L0: row 0 gets "0" in a count column at x ≈ 1310. L1: 5, 10, 3, 8, 1, 6 land in rows 1–6 as spoken.
- L2: panel `0 + 5 + 10 + 3 + 8 + 1 + 6 = 33` (result at the word; two lines if wide). L3: cell 65 (row 2, col 9) pulses; `65 + 19 = 84`, chip "last size that fails".

**sol1-total**: L0: two cards "too small: 18" and "left-over can't be made: 33", `18 + 33`. L1: `= 51`, choice C lights green, Answer + chime.

**sol2-count** (chapter): table, columns "boxes of 12 | room left | boxes of 7 | orders".
- L0: `100 − (orders that work)`. L1: row 1: `100 − 12 = 88`. L2: `12 × 7 = 84 ≤ 88`, "1 to 12", 12 orders. L3: row 2: `100 − 24 = 76`, `10 × 7 = 70`, 10.
- L4: rows 3–7 land one per number: 3 → 64 → 9; 4 → 52 → 7; 5 → 40 → 5; 6 → 28 → 4; 7 → 16 → 2.
- L5: row 8: `100 − 96 = 4`, greyed, 0. L6: `12 + 10 + 9 + 7 + 5 + 4 + 2 = 49`.

**sol2-twice**: clear the table, keep "49 orders work".
- L0: two different box stacks with "same size?" L1: `12 × 7 = 84 = 7 × 12`: twelve small boxes trade places with seven large ones; note "84 = first multiple of both 7 and 12".
- L2: add one box of each: `84 + 7 + 12 = 103 > 100`, red ✗. L3: "49 different sizes" ✓, then `100 − 49 = 51` + chime at the end. L4: chip "top size too small for a swap? Count what works".

**traps** (chapter), one card at a time, red header:
- L0 A: one-of-each tray crossed out; `can't be made at all: 33`, a greyed missing `+ 18`.
- L1 E: `100 − 33 = 67`. L2 B: `100 − 51 = 49`, "works" vs "fails" with "fails" ringed.
- L3 D: `51 + 1 = 52`, the extra 1 labelled "19?". L4: `7 + 12 = 19`, `19 − 19 = 0 left over` ✓.

**variant** (chapter): full variant text on a card, boxes of 5 (teal) and 8 (purple). L0 highlights the boxes, L1 "at least one box of each", "1 to 50", "not".
**try2**: pause card, `<Countdown seconds={5}>`, variant text visible.
**variant-answer**: grid with 5 rows, 8 columns, value = row + 5 × column; 38 and 39 (rows 3 and 4 of column 7) out of range, BLANK. Cell 110 × 96, top-left (80, 230).
- L0: `5 + 8 = 13`, "too small: 12". L1: `50 − 13 = 37`; grid 0–37 fills, "+5" arrow. L2: marks at (row, col): 0 (0,0), 8 (3,1), 16 (1,3), 24 (4,4), 32 (2,6).
- L3: red cells left of marks, row counts 0, 3, 6, 1, 4 → `= 14`. L4: `12 + 14`, then `= 26` + chime at the end.

**recap** (chapter): L0: three short steps: "1. Take one of each out  2. Solve what's left  3. Add the too-small sizes". L1: the intro cards return: "WORK 49", "FAIL 51". L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook "Can't Pack 84?" at 96 px, "84" in red. Figure, big: a teal box "7" and a purple box "12" joined by "+", below them a stack of books with a red ✗. Small chip "use both sizes" (≥ 40 px) keeps the claim honest. No choices, no 51, no captions.
