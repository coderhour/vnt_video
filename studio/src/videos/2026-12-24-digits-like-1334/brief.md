# 2026-12-24-digits-like-1334 (amc_practice_amc8_counting_template:c1-703)
**Answer:** 495, choice C (index 2). **Variant** (four-digit, never drop, only odd digits): 70.
**Prompt (verbatim):** How many four-digit numbers have each digit greater than or equal to the digit to its left, like \(1334\)?
**Choices:** A 126, B 330, C 495, D 715, E 1001. No bank figure.
**Parent:** 2026-11-18-digits-never-decrease (TWIN; all numbers below 10,000, answer 714). Sibling with the same answer: 2026-12-24-digits-like-1224
(same scenes; build that one first, then swap what is listed here). Reuse the digit tiles with step markers (↗ up, = equal, red ↘ bad), first-digit table,
dots-and-dividers row. NOT the parent's `pad` scene, 0000 card, box 0, or 714 / 715 totals. Lines are scene:line, counted from 0. 50 lines.

## Not on screen early
- 495 only in the choice row before table-four:5; the table's 4-digit TOTAL cell stays empty until then.
- 126, 330, 715, 1001 only in the choice row before `traps`. Subtotals in table-four: only 285, 140, 70.
- Dots and dividers never before `dots`. 70 as a result only from variant-answer:4 (the subtotal 70 in table-four is unrelated).

## Scenes
- intro:0 tiles `1 3 3 4` pop in with ↗ = ↗, then a "?" counter.
- question:0 name line, card up; :1 full prompt, mark "greater than or equal"; :2 tiles `1 3 3 4`, then the five choices.
- asked:0 rule card "same or bigger, never drop"; :1 tiles `1 3 4 3`, red ↘ between 4 and the last 3, ✗.
- try1:0 pause card, question + choices.
- zero:0-1, table-short:0-3, table-trick:0-3: parent's scenes (as in the 1224 sibling). Row 2 total 45; row 3 fills from the right 1 3 6 10 15 21 28 36 45.
- table-four:0 parent; :1 row 4 fills from the right 1 4 10 20 35 56 84 120 165; :2 165 + 120 = 285; :3 84 + 56 = 140 and 35 + 20 + 10 + 4 + 1 = 70;
  :4 `285 + 140 + 70`; :5 total cell 495, badge "495 · C", chime at line end.
- forced:0 four empty tiles, digits 1 to 9 to pick from, "repeats OK"; :1 loose tiles 3, 4, 1, 3 slide into `1 3 3 4`; :2 parent's "order is forced" chip.
- dots:0 NINE boxes labelled 1 to 9 (no box 0), 4 dots; :1 one dot in box 1, two in box 3, one in box 4;
  :2 row `• | | • • | • | | | | |` = 4 dots + 8 dividers = 12 spots; :3 two-way arrow row ↔ `1 3 3 4`; :4 12 × 11 × 10 × 9;
  :5 4 × 3 × 2 × 1 = 24; :6 fraction, strike 12 with 4 × 3, 10 over 2 → 5; :7 11 × 5 × 9 = 495 ✓; :8 tip chip, then name tag "stars and bars".
- traps:0 A, (9 × 8 × 7 × 6)/24 = 126, tiles `1 3 3 4` with the equal 3s circled; :1 B, 4 dots + 7 dividers = 11 spots, (11 × 10 × 9 × 8)/24 = 330, eight boxes and a homeless digit 9;
  :2 D, 10 boxes, 4 + 9 = 13 spots, then tiles `0 3 3 4` → 334 ✗; :3 E, 4 + 10 = 14 spots; :4 ten boxes with walls counted 1 to 9, the tenth divider struck, then box 0 struck.
- variant:0 tiles `1 1 5 7` with = ↗ ↗, chip "only odd digits". try2:0 pause.
- variant-answer:0 five boxes labelled 1 3 5 7 9; :1 4 dots + 4 dividers = 8 spots; :2 (8 × 7 × 6 × 5)/(4 × 3 × 2 × 1); :3 strike 8 with 4 × 2, 6 over 3 → 2, leaving 7 × 2 × 5; :4 reveal 70.
- recap:0 `1 3 3 4` ↔ dots in boxes; :1 "one box per allowed digit"; :2 `<SignOff text="Stay level or step up!" />`.
Never binomial symbols or "n!" on screen.

## Traps
- A 126: all digits different (bank). - B 330: seven dividers, so only eight boxes. - D 715: digits 0 to 9, counts strings like 0334 (bank). - E 1001: ten boxes with ten dividers instead of nine.

## Built differently
- Question card and choices come up during intro:0 (visible by frame 240) and stay through `asked`; the 3-digit total 165 appears when 165 is spoken in table-four:1.
- traps: one full-width card at a time; D has no fraction, E shows the ten boxes with ten dividers instead of a fraction, and the tenth is struck in :4.
- traps:2 is reworded ("also allows zeros … the digits zero, three, three, four only make …").

## Thumb
Chip "AMC 8 Practice", hook **"Same or Bigger?"** (last word red). Figure: big tiles `1 3 3 4` with ↗ = ↗. The parent's thumb hook "Think it's 495?" is THIS answer:
never use it. No dots and dividers, no table, no choice numbers.
