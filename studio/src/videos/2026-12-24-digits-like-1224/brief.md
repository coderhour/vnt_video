# 2026-12-24-digits-like-1224 (amc_practice_amc8_counting_template:c1-129)
**Answer:** 495, choice C (index 2). **Variant** (five-digit numbers, digits never go down): 1287.
**Prompt (verbatim):** The digits of \(1224\) never go down from left to right. How many four-digit numbers have digits that never go down from left to right?
**Choices:** A 126, B 210, C 495, D 715, E 1001. No bank figure.
**Parent:** 2026-11-18-digits-never-decrease (TWIN; all numbers below 10,000, answer 714). Reuse its digit tiles with step markers (↗ up, = equal,
red ↘ bad), first-digit table and dots-and-dividers row. NOT its `pad` scene (zeros in front), 0000 card, box 0, or 714 / 715 totals.
Nine-box version of the dots scene: 2026-12-24-three-digits-never-fall. Lines are scene:line, counted from 0. 50 lines.

## Not on screen early
- 495 only in the choice row before table-four:5; the table's 4-digit TOTAL cell stays empty until then (the parent's intro and trap A showed it as a trap!).
- 126, 210, 715, 1001 only in the choice row before `traps`; no running subtotal in table-four except 200, 140, 140, 15.
- Dots and dividers never before `dots`. 1287 only from variant-answer:3.

## Scenes
- intro:0 four empty tiles with ↗ = ↗ between them; red chip "↘ no steps down"; chip "How many numbers?". No numbers.
- question:0 name line, full prompt card and the five choices up (BUILD.md: by frame 240); :1 tiles `1 2 2 4` with ↗ = ↗; :2 "never go down" marked, choices pulse.
- asked:0 rule card "each digit: same or bigger"; :1 tiles `1 3 2 4`, red ↘ between 3 and 2, ✗.
- try1:0 pause card, question + choices.
- zero:0-1 parent's scene (`0 _ _ _` struck, then `3 0` ✗; chip digits 1 to 9).
- table-short:0-3 parent's table, four rows. Row 1: nine 1s, total 9. Row 2: 9 8 7 6 5 4 3 2 1, total 45.
- table-trick:0-3 parent's scene: 7|77 78 79 88 89 99, 3 + 2 + 1 = 6; row 3 fills from the right 1 3 6 10 15 21 28 36 45. (Parent's line "Add the row: 165" is gone.)
- table-four:0 parent; :1 row 4 fills from the right 1 4 10 20 35 56 84 120 165; :2 cells 165 + 35 = 200 light up;
  :3 120 + 20 = 140 and 84 + 56 = 140; :4 10 + 4 + 1 = 15, then `200 + 140 + 140 + 15`; :5 total cell 495, badge "495 · C", chime at line end.
- forced (as three-digits-never-fall):0 four empty tiles, digits 1 to 9 to pick from, "repeats OK"; :1 loose tiles 4, 2, 1, 2 slide into `1 2 2 4`; :2 parent's "order is forced" chip.
- dots:0 NINE boxes labelled 1 to 9 (no box 0), 4 dots; :1 `1 2 2 4` → one dot in box 1, two in box 2, one in box 4;
  :2 row `• | • • | | • | | | | |` = 4 dots + 8 dividers = 12 spots; :3 two-way arrow row ↔ `1 2 2 4`; :4 12 × 11 × 10 × 9;
  :5 4 × 3 × 2 × 1 = 24; :6 fraction, strike 12 with 4 × 3, 10 over 2 → 5; :7 11 × 5 × 9 = 495 ✓; :8 tip chip, then name tag "stars and bars".
- traps:0 A, 9 × 8 × 7 × 6 ÷ 24 on one line (a fraction doesn't fit the card); :1 B, 10 × 9 × 8 × 7 ÷ 24; :2 D, 10 boxes, 4 dots + 9 dividers = 13 spots; :3 tiles `0 1 2 4` → 124 ✗;
  :4 E, 4 dots + 10 dividers = 14 spots; :5 ten boxes with walls counted 1 to 9, the tenth divider struck, then box 0 struck: nine boxes.
- variant:0 five empty tiles, "never go down". try2:0 pause.
- variant-answer:0 9 boxes, 5 dots, 5 + 8 = 13 spots; :1 (13 × 12 × 11 × 10 × 9)/(5 × 4 × 3 × 2 × 1); :2 strike 12 with 4 × 3, 10 with 5 × 2, leaving 13 × 11 × 9; :3 reveal 1287.
- recap:0 `1 2 2 4` ↔ dots in boxes; :1 "one box per allowed digit → dots and dividers"; :2 `<SignOff text="Stack, count, done!" />`.
Never binomial symbols or "n!" on screen.

## Traps
- A 126: no repeats, digits 1 to 9. - B 210: no repeats, zero let in. - D 715: repeats and zero, counts strings like 0124 (bank). - E 1001: zero let in and ten dividers instead of nine.

## Thumb
Chip "AMC 8 Practice", hook **"Flat Is Fine?"** (last word red). Figure: big tiles `1 2 2 4` with ↗ = ↗. The parent's thumb hook "Think it's 495?" is THIS answer:
never use it. No dots and dividers, no table, no choice numbers.
