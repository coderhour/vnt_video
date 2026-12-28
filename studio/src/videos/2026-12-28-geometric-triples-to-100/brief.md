# Build brief: 2026-12-28-geometric-triples-to-100

Question `amc_practice_amc10_mock_test_template:c1-268` (AMC 10, level 5). Answer **C = 105** (index 2). Variant (1 to 40) answer **28**.
Parent: `2026-11-30-six-terms-under-1000` (six terms up to 1000, answer 39). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 5",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "In how many ways can three different integers be chosen from \(1\) to \(100\) so that, listed from smallest to largest, they form a geometric sequence?"
Choices: A \(53\), B \(96\), C \(105\), D \(114\), E \(210\).

## What differs from the parent
- THREE terms, not six: the first term is `k q^2`, the last `k p^2` (parent: fifth powers). The limit is 100, not 1000.
- p runs from 2 to 10, so there is a table with one row per p (parent had only three ratios).
- Solution 2 is new: families by leftover (squarefree part), then pairs. The parent's "tops" number line is not used.
- All traps and the variant are new. No marble jars, no fifth powers, no 31 / 35 / 39 / 40 / 43 as answers.

## Shared figures
- **Chain**: three rounded boxes w 240, h 120, gap 120 -> x = 120, 480, 840 (ends at 1080), top y = 260, "x r" arrow labels in the gaps.
  In intro / asked / variant (no table) centre it: x = 480, 840, 1200 (ends at 1440). Tag "<= 100" by the last box.
- **Table** (sol1-whole on): x 1180 to 1860, header y = 130, rows 68 px, p = 2..10 -> last row ends at y = 810. Columns `p`, `100 / p^2 fits`, `q's`, `triples`.
  | p | fits | q's | triples |
  |---|---|---|---|
  | 2 | 25 | 1 | 25 |
  | 3 | 11 | 1, 2 | 22 |
  | 4 | 6 | 1, 3 | 12 |
  | 5 | 4 | 1, 2, 3, 4 | 16 |
  | 6 | 2 | 1, 5 | 4 |
  | 7 | 2 | 1, 2, 3, 4, 5, 6 | 12 |
  | 8 | 1 | 1, 3, 5, 7 | 4 |
  | 9 | 1 | 1, 2, 4, 5, 7, 8 | 6 |
  | 10 | 1 | 1, 3, 7, 9 | 4 |
- Colours: whole ratios green `#0cc281`, fraction ratios amber `#f59e0b`, families purple `#7b61ff`, traps `#ef4343`, correct `#21c45d`.

## Not on screen too early
- Any fraction ratio, or 4, 6, 9: not before sol1-fraction L1. The `q's` and `triples` columns: not before sol1-count.
- 53 (outside the choice row): not before sol1-whole L6. 105 or a tick on C: not before the end of sol1-count L7 (keep a running total off screen; show `= ?`).
- The second 105: not before sol2 L11. 28: not before the end of variant-answer L3.

## Scenes
- **intro**: chain from frame 0. L0 fills `2 -> 6 -> 18`, an "x 3" arrow with each new number. L1 the tag "1 to 100" and ghost chains `? ? ?`. (7 s, so the choices are up by frame 240.)
- **question**: L0 name line, card already up. L1-L2 the full question, marking "three different", "1 to 100", "geometric sequence". L3-L4 choices as read.
- **asked**: L0 chain `a, ar, ar^2`, label "r = ratio". L1 chips `r > 1`, `last term <= 100`.
- **try1**: pause card.
- **sol1-whole**: L0 first box `a`. L1 `a, 2a, 4a`, "x 2". L2 `4a <= 100`, `a = 1, 2, ..., 25`, row 2 = 25.
  L3 `a, 3a, 9a`; `9a <= 100`, `9 x 11 = 99`; row 3 = 11. L4 `r^2` into 100: point at `2^2 = 4 -> 25` and `3^2 = 9 -> 11`.
  L5 rows 4 to 10, one per number, each with its square (16, 25, 36, 49, 64, 81, 100). L6 `11^2 = 121 > 100` in red; then the column total 53.
- **sol1-fraction** (table dims, chain big): L0 "53?" and "whole ratios only?". L1 the aha beat: `4 -> 6 -> 9`, "x 3/2" twice (amber).
  L2 `r = p/q`, "lowest terms". L3 chain `a, a p/q, a p^2/q^2`. L4 note "p and q share no factor". L5 first box `k q^2`.
  L6 middle box `k p q`, last box `k p^2`, `k p^2 <= 100`; then, on "only p decides", the example `3/1` and `3/2` both `9k <= 100`, 11 each.
- **sol1-count**: table with `q's` and `triples` columns. L0 headers "q < p, no shared factor". L1 row 2 (`1 x 25 = 25`), then row 3 (`2 x 11 = 22`).
  L2 row 4, q = 2 crossed, `4/2 = 2`. L3 `2 x 6 = 12`. L4 row 5, `4 x 4 = 16`. L5 rows 6 and 7 with their q's, `2 x 2 = 4`, `6 x 2 = 12`.
  L6 rows 8, 9, 10: `4 x 1`, `6 x 1`, `4 x 1`. L7 `25 + 22 + 12 + 16 + 4 + 12 + 4 + 6 + 4 = 105` across the bottom (y ~ 830, one row), C green, chime.
- **sol2** (no table): L0 `a x ar^2 = (ar)^2`. L1 boxes first and last lit, middle `?`. L2 `8 = 4 x 2`, `18 = 9 x 2`, leftovers circled.
  L3 `8 x 18 = 144 = 12^2`, chain `8 -> 12 -> 18`. L4 counter-example `8 x 12 = 96`, leftovers 2 and 3, crossed. L5 family shelves appear, empty, labelled by leftover.
  L6 shelf 1: `1, 4, 9, 16, 25, 36, 49, 64, 81, 100`, `10 x 9 / 2 = 45`. L7 shelf 2: `2, 8, 18, 32, 50, 72, 98`, `7 x 6 / 2 = 21`; shelf 3: `3, 12, 27, 48, 75`, `5 x 4 / 2 = 10`.
  L8 shelf 5: `5, 20, 45, 80`; shelf 6: `6, 24, 54, 96`; 6 each. L9 shelf 7: `7, 28, 63`; shelf 10: `10, 40, 90`; shelf 11: `11, 44, 99`; 3 each.
  L10 one shelf of eight pairs: `13,52 · 14,56 · 15,60 · 17,68 · 19,76 · 21,84 · 22,88 · 23,92`; 1 each. L11 `45 + 21 + 10 + 12 + 9 + 8 = 105` (12 = 6 + 6, 9 = 3 + 3 + 3), chime.
  L12 chip "three terms: two of them fix the third". Numbers with no family partner (like 26) are not shown; do not write "all numbers" on the shelves.
  Shelves: two columns, x = 80 and 980, w 860, rows 110 px from y = 130; clear L0-L4 rows first.
- **traps**: one card per line. L0 A `25 + 11 + 6 + 4 + 2 + 2 + 1 + 1 + 1 = 53`, `3/2` chip missing. L1 B `105 - 9 = 96`, list `1, n, n^2` for n = 2 to 10 (`1, 2, 4` ... `1, 10, 100`).
  L2 D `105 + 9 = 114`. L3 E `2 x 105 = 210`, `2, 6, 18` and `18, 6, 2` marked "same triple".
- **variant**: card "three different whole numbers from 1 to 40", FORTY emphasised. **try2**: pause card with it.
- **variant-answer**: small table p = 2..6. L0 `6^2 = 36`, `7^2 = 49` red. L1 fits 10, 4, 2, 1, 1. L2 ratios 1, 2, 2, 4, 2. L3 `10 + 8 + 4 + 4 + 2 = 28`, chime.
- **recap**: L0 `p/q` lowest terms, `k q^2, k p q, k p^2`, "count every q". L1 `<SignOff text="You have got this!" />`.

## Traps in one line each
A 53: whole ratios only · B 96: leaves out the nine triples starting with 1 · D 114: counts those nine twice · E 210: counts each triple up and down.
The bank gives no story for B and D, so those are worded "what you'd get if".

## Thumb
Chip "AMC 10 Practice", hook **"Find Every Triple"** ("Triple" red; shares no word with the title). Figure: the chain `2 -> 6 -> 18` big, two ghost chains `? ? ?` behind,
tag "1 to 100". No fraction ratio, no "x 3" on the ghosts, no 53 or 105, no choice row.

## As built (differences from the plan above)
- Table (x 1100 to 1880) has an extra `p^2` column; `fits` = floor(100 / p^2). The chain sits left of it at x = 100 (pitch 340). Choices show early (frame 12) in `question`, and with the figure in `asked` / `try1`.
- sol1-whole total is `so far: 53` (the nine-term sum is too wide beside the table); the full sum is in trap A and sol1-count L7 (two rows).
- sol2: the pair shelf (8 families) is one full-width row at the bottom; slash fractions (`10 x 9 / 2`, `r = 3/2`) instead of stacked ones.
- After review: sol1-whole heads the table r, r^2 (p from "p over q" on); table x 1080 to 1870. sol2 L4 chain is 8, x, 12. Every shelf shows its pair count (`7 x 6/2 = 21`); shelf 2 is full width.
