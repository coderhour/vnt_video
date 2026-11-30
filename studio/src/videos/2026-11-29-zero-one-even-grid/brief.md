# Build brief: 2026-11-29-zero-one-even-grid

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-873` (difficulty 5). Answer **512**
(choice D, index 3). Variant (3 rows × 6 columns, same rule) answer **1024**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (with a few `captions` overrides). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin: `2026-11-17-even-shading-grid` (same idea on a 3×3 grid). Look at its Composition for the free/forced grid
visuals, but don't copy its wording or colours one-to-one.

Bank prompt (verbatim on the question card): "Each square of a \(4 \times 4\) grid gets a \(0\) or a \(1\) so that every row and
every column has an even sum. How many ways can this be done?"
Choices (in this order): A 16, B 64, C 256, D 512, E 4096.

Hook pattern: **one-line story with a person** (Omar), then the question. No size claim, no method named, no choice ruled
out. Not trap-first (the bank's main trap, 256, sits next to the answer).

## Figure: the 4×4 grid (no scale issue)
No lengths or areas, so nothing can act as a ruler. Grid of 4×4 square cells, cell 120 px, so 480×480; main position
centred at x 520–1000, y 160–640 when there is a right-hand panel; centred on the frame when alone. Cells hold a big
digit 0 or 1 (≥ 64 px). Cell states:
- empty (white, thin grey border),
- free (the 3×3 block, pale primary `#0cc281` fill at ~15%),
- forced (pale secondary `#7b61ff` fill, digit in `#7b61ff`),
- corner (amber outline while it is "disputed").
Row-sum tags to the right of each row and column-sum tags under each column ("2", "even ✓") appear only when the
narration speaks of checking them.

## Global rules
- Full question card AND the answer-choice row (A–E, all five values) on screen by ~8 s: they enter together on
  question L1 ("Hi, I'm Vantee."), and the chips are highlighted one by one as L4 reads them.
- Before sol1-free (i.e. in intro, question, asked, try1): the grid stays EMPTY or shows faint "?" cells. No highlighted
  3×3 block, no free/forced colouring, no 2⁹, no "9", no 8 rows, no 512.
- Never show 512, 2⁹ or a ✓ on choice D before sol1-count L4. "2⁹" first appears on sol1-count L2.
- Never show 1024, 2¹⁰, "10 free squares" or a highlighted 2×5 block before variant-answer. The variant and try2 cards
  show only the empty 3×6 grid and the question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`. Strike only trap rows, never a true sum.
- Answer reveals (sol1-count L4, variant-answer L4): chime at the END of the line; strong motion beat.
- No "mod", no "≡", no "!", no Σ on screen; use ×, = and powers (2⁹ as `2^9` in KaTeX is fine).

## Example used in Solution 1 (checked in verify.py)
Free block (rows top→bottom):
```
1 1 0
0 1 0
1 0 1
```
Forced right column (rows 1–3): 0, 1, 0. Forced bottom row (columns 1–3): 0, 0, 1. Corner: 1.
Final grid:
```
1 1 0 0
0 1 0 1
1 0 1 0
0 0 1 1
```
Every row and column sums to 2. Grand total 8.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the empty 4×4 grid, big, centred. As "zeros and ones" is said, a few cells flicker 0/1 and settle back to blank
("?"), so no filled example stays. On "every row and column", sweep a
thin highlight bar across row 1 then down column 1. Numbers: 0, 1 (as digits in cells only).

### question, 4 lines
Grid slides left (x 520–1000); the prompt card appears on the right with the choice row under it on L1.
- L2: highlight "4 × 4 grid" and "a 0 or a 1". Numbers: 4, 0, 1.
- L3: highlight "every row and every column has an even sum". No numbers.
- L4: choice chips light up one by one as read: 16, 64, 256, 512, 4096.

### asked, 2 lines
Right panel "What we know".
- L1: one row of the grid shown three times as mini rows: 0 0 0 0 (0 ones), 1 0 1 0 (2 ones), 1 1 1 1 (4 ones), each tagged
  "even ✓". Numbers: 0, 2, 4.
- L2: 8 small check boxes along the grid: 4 to the right of the rows, 4 under the columns, ticking on in order; label
  "8 checks: 4 rows + 4 columns". Numbers: 8, 4, 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, empty grid. Calm.

### sol1-free (chapter "Solution 1: free squares, forced squares"), 5 lines
- L1: title pill "Free squares → forced squares". No numbers.
- L2: the top-left 3×3 block turns pale green with a bracket "3×3"; the example block digits drop in cell by cell.
  Numbers: 3, 3 and the block digits.
- L3: for each of rows 1–3: a row-sum tag of the block part (2, 1, 2), then the forced right cell fills purple (0, 1, 0)
  and the tag becomes "2 ✓". Numbers: 3, then the cell digits/tags.
- L4: same for columns 1–3 downward: block-part tags (2, 2, 1), forced bottom cells 0, 0, 1, tags "2 ✓". Numbers: 3.
- L5: the corner cell gets an amber outline and a "?"; two arrows point into it, one from the bottom row, one from the
  right column. No new numbers.

### sol1-check, 4 lines
- L1: corner set to 1 by the bottom row (bottom row tag "2 ✓"); all four row tags show "even ✓". Numbers: 4.
- L2: the four "even ✓" row tags fly together into one pill "4 even rows → grand total: even". No sum with numbers
  (8 is not spoken). Numbers: 4.
- L3: column tags 1–3 "even ✓" pulse; then "even − even − even − even = even" style row for column 4: show
  `total (even) − columns 1, 2, 3 (even) = column 4 (even)`; column 4's tag lights "2 ✓" (aha beat). Numbers: 1, 2, 3, 4.
- L4: a two-way arrow between a small block thumbnail and a small full grid: "1 block ↔ 1 grid". No new numbers.

### sol1-count, 4 lines
- L1: the 9 block cells each show a tiny "0/1" toggle; counter row `2 × 2 × … (9 times)`. Numbers: 9, 2, 9.
- L2: the row becomes `2^9`. Numbers: 9, 2⁹.
- L3: lead-in, `2^9 =` waiting. No new numbers.
- L4: `2^9 = 512` big in green; choice D chip turns green with ✓. Chime at line end. Numbers: 512.

### sol2 (chapter "Solution 2: build it row by row"), 7 lines
- L1: an empty grid, rows highlighted one at a time. No numbers.
- L2: one row: three cells cycle 0/1 (free), fourth cell purple (forced); then a fan of all 8 even rows (small, 2 × 4
  grid of mini rows): 0000, 0011, 0101, 0110, 1001, 1010, 1100, 1111. Numbers: 3, 8 (spoken "three", "eight"; the 4 in
  "fourth" is ordinal, fine).
- L3: rows 1–3 of the grid fill with three different even rows (use rows 1–3 of the example grid), with "8 ×" tags:
  `8 × 8 × 8`. Numbers: 3, 8.
- L4: row 4 cells fill purple column by column (0, 0, 1, 1), arrows from each column. Numbers: 4.
- L5: row `columns: all even → total even`; `total − 3 even rows = row 4 → even ✓`. Numbers: 4, 3.
- L6: `8 × 8 × 8 = 512` (green, small beat, not the big reveal). Numbers: 8, 512.
- L7: "When to use it" pill: "Whole rows are quick to count". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its choice letter + value. Voiced card full opacity, others dimmed.
- L1–L2 (A 16): top row highlighted, `2 × 2 × 2 × 2 = 16`; then L2: an "even?" tag on the top row: `8 choices`, and
  rows 2–4 flash "count too!"; strike the `= 16` trap row. Numbers L1: 16, 2. L2: 8.
- L3–L4 (C 256): top two rows highlighted, `2^8 = 256` with "8 twos". L4: tags "must be even" on rows 1–2 and "still
  choices" on rows 3–4; strike the trap row. Numbers L3: 256, 2, 8.
- L5–L6 (B 64): `8 × 8 = 64`, rows 1–2 green, rows 3–4 purple "forced?". L6: row 3 turns back to free with a "× 8 again" tag,
  just row 3 "free: × 8" (no `64 × 8 = 512` row: it isn't spoken). Numbers L5: 64, 2, 8. L6: 4, 3, 8.
- L7–L8 (E 4096): rows 1–3 all cells cycling, `2^12 = 4096` "12 twos". L8: the last cell of each of rows 1–3 turns
  purple "forced"; strike the trap row. Numbers L7: 4096, 3, 12.

### variant (chapter "Your turn: a three by six grid"), 2 lines
Empty 3×6 grid (cell 100 px: 600×300) centred, labels "3 rows", "6 columns". L2: "every row and column: even sum",
"How many?". Numbers: 3, 6. No choices, no shading.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Three by six: the answer"), 4 lines
- L1: last row and last column turn purple ("forced"); the 2×5 block pale green with brackets "2" and "5".
  Numbers: 2, 5.
- L2: "10 free squares"; corner amber then ✓. Numbers: 10.
- L3: `2^10` with "ten 2s". Numbers: 2¹⁰, 10.
- L4: `2^10 = 1024` big green badge, chime at line end. Numbers: 1024.

### recap (chapter "Recap"), 3 lines
- L1: card "Fill the free squares → the rule forces the rest → count only the free ones". No numbers.
- L2: small 4×4 grid: everything except the last row and column green, last row/column purple; caption "free = all but
  the last row and column". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy grid filling!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Only 0s and 1s?"**. Figure: the 4×4 grid big, a few cells holding 0/1 and the
rest "?", with small "even?" tags on one row and one column. Never 512, no 3×3 highlight, no choice row, no 2⁹.

## Title + thumb-hook candidates
1. "Even Rows and Columns: How Many 4×4 Grids? | AMC 8 Counting" (59) + "Only 0s and 1s?" ← picked
2. "0s and 1s, Every Row and Column Even? | AMC 8 Counting" (54) + "How Many Ways?"
3. "Fill a 4×4 Grid With 0s and 1s: How Many Ways?" (63 with suffix, too long) + "Keep It Even?"
4. "Even Rows, Even Columns: How Many Grids? | AMC 8 Parity" (55) + "Fill With 0s & 1s"
5. "Omar's 0-1 Grid: How Many Ways? | AMC 8 Counting" (48) + "All Sums Even?"
Pick 1 over 2: it names the grid size (a number from the problem) and the rule in search words ("even rows", "columns",
"grid", "counting"), while the thumb carries the 0s-and-1s half without repeating a title word.

## meta.json
Written at `videos/2026-11-29-zero-one-even-grid/meta.json`; the builder adds the chapter lines from `tts.py` after line
"Then try the variant…" and the "Sound effects: Freesound (CC0)." line.
