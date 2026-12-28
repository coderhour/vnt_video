# Brief: 2026-12-24-runs-that-sum-105
Question `amc_practice_amc8_arithmetic_template:c1-872`. Answer **7, choice D (index 3)**. Variant (total 126) answer **5**.
Parent `2026-12-14-house-number-runs` (TWIN of its key idea; its question was "smallest number with exactly five runs"). Lines are 1-based within each scene.
Prompt (verbatim): "In how many ways can \(105\) be written as a sum of two or more consecutive positive whole numbers?" Choices A–E: 3, 5, 6, 7, 8. No bank figure.
**Not the parent's:** the house door, 45, `sol1-hunt`, the divisor table and its traps are all gone. (105 was the parent's variant ANSWER; here it is the given total.)

## The seven runs (count: run · split of 210)
2: 52, 53 · 2 × 105 | 3: 34–36 · 3 × 70 | 5: 19–23 · 5 × 42 | 6: 15–20 · 6 × 35 | 7: 12–18 · 7 × 30 | 10: 6–15 · 10 × 21 | 14: 1–14 · 14 × 15

## Not on screen too early
- 7 as a count, ✓ on D: sol1-count L5. `8 − 1` may show on L4 without a result. No run of 105 and no "3 × 5 × 7" before the pause.
- "divisor", "odd × even": not before sol1-splits. The list of working lengths: sol2-table L2. Before that no count badge on lengths.
- Variant: 63, its divisors and 5 as a count only in variant-answer (5 at L4).

## Scenes
- **intro**: rows of cups, each row one cup longer than the row above, cropped by a window (parts of 5 rows) (no full stack of 105, no row lengths); label "105 cups", "?".
- **question**: card + chips A 3 · B 5 · C 6 · D 7 · E 8 up by frame 240. L3 underline "two or more", "positive". L4 chips pulse as said.
- **asked** (parent `asked`): L1 tiles 4 5 6 "= 15", tag "run". L2 chips "2 or more numbers", "all positive"; goal pill "every run = 105".
- **try1**: pause card, 5 s countdown.
- **sol1-rows** (parent `sol1-rows`, same visuals): L1 row 4 5 6 over 6 5 4. L2 column sums 10, "3 × 10 = 30 = 2 × 15" as two rows. L3 rule card
  `count × (first + last) = 2 × total`. L4 `first + last = 2 × first + (count − 1)`, odd violet / even green. L5 "count = the SMALLER factor".
- **sol1-splits** (parent `sol1-splits`, all 5 lines unchanged): split cards 2 × 15 → 7, 8; 3 × 10 → 4, 5, 6; 5 × 6 → 1…5; 1 × 30 greyed; odd factors
  collected as 1, 3, 5, 15; rule pill `runs = (odd divisors) − 1`; L5 the same odd divisors for 30.
- **sol1-build** (new): the 3 × 10 card grows. L1 `10 − 3 + 1 = 8`. L2 `8 ÷ 2 = 4`, tile 4 lights, 5 and 6 follow; rows `2 × first = 10 − 3 + 1 = 8`, `first = 8 ÷ 2 = 4`; card: odd/even sides differ by an odd number, + 1 is even.
- **sol1-count** (new): L1 `105 = 3 × 5 × 7`. L2 divisor tiles 1, 3, 5, 7, 15, 21, 35, 105, all violet (odd). L3 "8 odd divisors". L4 tile **1** greyed (its split is 1 × 210, the count-1 one; tile 105 is a real run, 2 × 105 → 52 + 53),
  "1 × 210 → just 105, standing alone", `8 − 1`. L5 "7 ways", ✓ on chip D, chime at line end.
- **sol2-share** (new): L1 three stacks 1, 2, 3 = 6. L2 `105 − 6 = 99`, `99 ÷ 3 = 33`; three equal bars of 33 land on the stacks. L3 34, 35, 36.
  L4 stacks 1, 2, 3, 4 = 10, `105 − 10 = 95`, "95 ÷ 4 ✗".
- **sol2-table** (new): L1 `1 + … + 14 = 105` ✓ and `1 + … + 15 = 120` ✗ "too big". L2 a row of lengths 2…14: 2, 3, 5, 6, 7, 10, 14 turn green, each with its run
  on a card below the row. L3 4, 8, 9, 11, 12, 13 grey "remainder". L4 "7 runs".
- **traps**: one card per choice, the length row reused. L1–L2 A: only 3, 5, 7 lit, then 52 + 53. L3 B: row cut after 7, 10 and 14 marked missing. L4 C: 14 missing.
  L5 E: eight divisor tiles, tile 1 greyed, "1 × 210 → just 105 by itself".
- **variant**: card "In how many ways can 126 be written as a sum of two or more consecutive positive whole numbers?". **try2**: pause card, 5 s.
- **variant-answer**: L1 `126 = 2 × 63`, the 2 fades. L2 tiles 1, 3, 7, 9, 21, 63, "6". L3 `6 − 1`, tile 1 greyed (1 × 252). L4 "5 ways", chime; small: 41–43, 30–33, 15–21, 10–18, 5–16.
- **recap**: L1 rule card. L2 divisor tiles beside the length row. L3 SignOff "See you at the next puzzle!".

## Traps
A 3: only odd lengths (3, 5, 7) · B 5: stopped at length 7 · C 6: missed 1 to 14 · E 8: 105 by itself counted (bank note).

## Off-scale
No measured figure. The intro cups are a cropped picture, not a countable stack.

## Thumb
Hook "Can You Stack It?". Three cropped rows of cups, each one longer, big "105". Not a full triangle (1 to 14 is one of the runs), no count, no choices.
