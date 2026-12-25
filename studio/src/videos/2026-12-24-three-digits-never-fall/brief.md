# 2026-12-24-three-digits-never-fall (amc_practice_amc8_number_theory_template:c1-792)
**Answer:** 165, choice C (index 2). **Variant** (4-digit codes, digits 1 to 6, never decreasing): 126.
**Prompt (verbatim):** How many three-digit numbers have digits that never decrease from left to right, like \(113\) or \(259\)?
**Choices:** A 84, B 120, C 165, D 220, E 729. No bank figure.
**Parent:** 2026-11-18-digits-never-decrease (TWIN; below 10,000, answer 714). Reuse its digit tiles with step markers (↗ up, = equal,
red ↘ bad), its first-digit table, its dots-and-dividers row. Lines below are scene:line, counted from 0.

## Not on screen early
- 165 only from table-add:2. The table's 3-digit TOTAL cell stays empty until then.
- 84, 120, 220, 729 only in the choice row before `traps` (no running subtotals 84 or 120 in table-add).
- 126 only from variant-answer:4 (no total, no counter before). Dots and dividers never before `forced` / `dots`.

## Scenes
- intro:0 tiles `1 1 3` with steps = and ↗. No choices needed yet. Parent's 495 trap chip is gone.
- question:0 name line; :1 full prompt; :2 tiles `1 1 3` and `2 5 9`, then the five choices.
- asked:0 rule card "each digit ≥ the one before"; :1 tiles `1 3 2`, red ↘ between 3 and 2, ✗.
- try1:0 pause card, question + choices.
- zero:0-1 parent's `zero` scene, first tile row has 3 slots (`0 _ _` struck), then `3 0` ✗; chip digits 1 to 9.
- table-short:0-3 parent's table with only THREE rows (1, 2, 3 digits). Row 1 = nine 1s, total 9. Row 2 = 9 8 7 6 5 4 3 2 1, total 45.
- table-trick:0-3 parent's scene as is: 7|77 78 79 88 89 99, 3 + 2 + 1 = 6; row 3 fills from the right: 1 3 6 10 15 21 28 36 45.
- table-add (new):0 the cells 1, 3, 6, 10 group → 20; 15 and 21 join: 20 + 15 + 21 = 56; :1 28 + 36 + 45 = 109, then 109 + 56 = ? ;
  :2 total cell 165, badge "165 · C".
- forced (new, replaces `pad`; NO zeros in front):0 three empty tiles, digits 1 to 9 to pick from, "repeats OK";
  :1 tiles 9, 2, 5 slide into `2 5 9`; other orders fade; :2 parent's "order is forced" chip.
- dots:0 NINE boxes labelled 1 to 9 (no box 0), 3 dots; :1 113 → two dots in box 1, one in box 3;
  :2 row `• • | | • | | | | | |` = 3 dots + 8 dividers = 11 spots (2 dots, 2 dividers, 1 dot, 6 dividers);
  :3 two-way arrow row ↔ `1 1 3`; :4 11 × 10 × 9; :5 3 × 2 × 1 = 6; :6 990, 990 ÷ 6 = 165 ✓;
  :7 no new visual but a long-number chip; :8 name tag "stars and bars".
- traps:0 A; :1 B; :2 D (3 dots + 9 dividers = 12 spots); :3 tiles `0 1 3` → 13 ✗; :4 E; :5 habit card with the two questions.
- variant:0 four code slots, digits 1 to 6; :1 "never decreases", "How many codes?". try2:0 pause.
- variant-answer:0 6 boxes labelled 1 to 6, 4 dots; :1 4 dots + 5 dividers = 9 spots; :2 fraction 9×8×7×6 / 4×3×2×1;
  :3 strike 8 with 4×2, 6 over 3 → 2, leaving 9 × 7 × 2; :4 reveal 126.
- recap:0 `1 1 3` ↔ dots in boxes; :1 "one box per allowed digit → dots and dividers"; :2 sign-off "Sort, stack, count!".

## Traps
- A 84: no repeats, 9×8×7/6. - B 120: no repeats but zero allowed, 10×9×8/6.
- D 220: repeats and zero allowed, 12×11×10/6; counts strings like 013. - E 729: any order, 9×9×9.

## Thumb
Chip "AMC 8 Practice", hook "Level or Up?" (last word red), figure: tiles `1 1 3` and `2 5 9` with step markers. No dots, no table, no numbers from the choices.
