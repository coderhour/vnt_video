# Build brief: 2026-12-28-square-gap-three-ways

Question `amc_practice_amc10_number_theory_template:c4-107` (AMC 10, level 5). Answer **A = 17** (index 0). App only (repeat).
Parent: `2026-12-01-square-gap-two-ways` (1 to 100, exactly TWO ways, answer 26). Reuse its Composition's components and scene order.
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
main maths >= 48 px, badge "AMC 10-style · Level 5". Pauses use `<Countdown seconds={5}>` with the question card visible. Chime at the END of each reveal line.
The bank has no figure. x, y, n, m, a, b, d, e are italic KaTeX.

Prompt (verbatim): "For how many positive integers \(n\le200\) can \(n\) be written as \(x^2-y^2\), with \(x>y>0\) integers, in exactly \(3\) ways?"
Choices: A \(17\), B \(19\), C \(28\), D \(34\), E \(40\).
The 17 numbers: 45, 48, 63, 72, 75, 80, 99, 112, 117, 128, 147, 153, 171, 175, 176, 180, 200.
Variant: 1 to 150, exactly FOUR ways: 105, 135 (odd), 96, 120, 144 (m = 24, 30, 36) = **5** (choices A 3, B 4, C 5, D 6, E 7).

## What differs from the parent (check for leftovers)
- Range 200, not 100. Three ways, not two. The hook is 45, not 15 vs 16. Answer letter A. Gaps run 1 to 13 (parent: 1 to 9).
- Chart is 20 x 10 (1 to 200), up to FIVE dots per cell (192). Every row count and dot list is new: take them from verify.py `rows` / `per_row`.
- Shapes: prime squared x another prime, and a prime to the fifth (parent: prime x prime). m goes to 50.
- Traps B, C, D, E are new. The parent's choice cards, its sums and its variant (exactly three ways to 100, answer 7) must not appear.

## Not on screen too early
- 17, or a tick on A: not before sol1-count L3. No running total beside the row counts.
- The third way of 45 (1 x 45, 23 and 22): not before sol1-key L5; a "?" holds its place on L1.
- The list of the 17 numbers: not before sol1-count L2. The variant's 5 and its numbers: not before variant-solve.
- 14 x 16 = 224 only on sol1-rows L5.

## Hero visual: the two-hundred chart
- 20 columns x 10 rows, cell 56 x 64 px, box x 80-1200, y 140-780. Number k: column (k-1) mod 20, row floor((k-1)/20)
  (1-20 on top, 181-200 at the bottom). Cell numbers 28 px (a lookup grid; every number SAID also gets a >= 48 px callout in the panel).
- A way = one 8 px dot at the cell's bottom edge, 5 slots, pitch 10 px (48 px wide, fits the 56 px cell).
  Colours: gap 1 `#0cc281`, gap 2 `#7b61ff`, gap 3 `#f59e0b`, gaps 4-13 `#0ea5e9`. Gap g puts dots on g x s for s = g+2, g+4, ... up to 200.
- Row counts column x ~ 1225: cells with exactly three dots per chart row, top to bottom **0, 0, 2, 4, 1, 2, 1, 2, 4, 1**.
- Right panel x 1270-1860 (590 px wide): split long rows over two lines.

## Scenes
- **intro**: frame 0 a big "45" tile with three empty frames `□² − □²`, badge "3 ways". No numbers in the frames.
- **question**: full card and choice row by L1. L0 marks `n ≤ 200` and `x² − y²`; L1 marks `x > y > 0`, then "exactly 3 ways".
- **asked**: L0 name line only. L1 chip `x > y ≥ 1` and pair badge `(x, y)`. L2 chips "2 ways ✗ · 3 ways ✓ · 4 ways ✗".
- **try1**: pause card, question and choices visible.
- **sol1-key**: L0 `45 = 7² − 2² = 49 − 4`. L1 `45 = 9² − 6² = 81 − 36`, then `45 = ? − ?`. L2 braces under 7 and 2: "gap 7 − 2 = 5" (green), "sum 7 + 2 = 9" (purple).
  L3 `5 × 9 = 45`; under 9 and 6 `gap 3, sum 15, 3 × 15 = 45`. L4 boxed `x² − y² = (x − y)(x + y) = gap × sum`.
  L5 `1 × 45`: "gap 1, sum 45", x = 23, y = 22, the "?" row becomes `45 = 23² − 22² = 529 − 484`, pill "3 ways". L6 `sum − gap = 2y`, "sum > gap", "gap odd: sum odd · gap even: sum even".
- **sol1-rows**: L0 empty chart, panel `1 × 3, 1 × 5, 1 × 7, ...`. L1 green dots sweep 3, 5, ..., 199. L2 `2 × 4, 2 × 6, ..., 2 × 100`, purple dots 8, 12, ..., 200.
  L3 `3 × 5, 3 × 7, ..., 3 × 65`, orange dots 15, 21, ..., 195. L4 teal dots gap by gap, panel lists the first and last number of each row:
  gap 4: 24-200, 5: 35-195, 6: 48-192, 7: 63-189, 8: 80-192, 9: 99-189, 10: 120-200, 11: 143-187, 12: 168-192, 13: 195 = `13 × 15`. L5 `14 × 16 = 224 > 200` struck in red.
- **sol1-count**: L0 ring 45 (3 dots). L1 ring 15 (2), 96 (4), 192 (5). L2 the 17 cells fill light green row by row, each row count appearing as its row lights. L3 total `= 17`, Answer chip "A 17".
- **sol2-families**: L0 `n = gap × sum = d × e, d < e`. L1 table "odd × odd ✓, even × even ✓, odd × even ✗", then three columns "n odd", "n = 4m", "2 more than a multiple of 4".
  L2 third column shows 6, 10, 14, ... in red. L3 the two reasons, then "0 ways".
- **sol2-odd**: L0 "n odd" column fills the stage. L1 `45 = 3 × 3 × 5`. L2 tag `prime² × another prime`; pairs `1 × 45, 3 × 15, 5 × 9`.
  L3 `9 × 5, 7, 11, 13, 17, 19` = 45, 63, 99, 117, 153, 171, tag "6". L4 `25 × 3, 7` = 75, 175, tag "2"; `49 × 3` = 147, tag "1".
  L5 `3⁵ = 243 > 200` struck (small note: a prime to the sixth has three pairs plus a tie, 3⁶ = 729, also too big). L6 `6 + 2 + 1 = 9`.
- **sol2-four**: L0 `n = 4m = (2a)(2b)`. L1 `a × b = m, a < b`, "n: 3 ways ⇔ m: 3 pairs". L2 `n ≤ 200 → m ≤ 50`, "2 allowed now". L3 `4 × 3, 5, 7, 11` = 12, 20, 28, 44.
  L4 `9 × 2, 9 × 5` = 18, 45; `25 × 2` = 50. L5 `2⁵ = 32`: `1 × 32, 2 × 16, 4 × 8`.
  L6 the eight m sorted 12, 18, 20, 28, 32, 44, 45, 50 with ×4 arrows to 48, 72, 80, 112, 128, 176, 180, 200, then `9 + 8 = 17` and a green check. L7 note "big range → factor pairs".
- **traps** (red cards): L0 card B 19 "y = 0 allowed". L1 `81 = 1 × 81 = 3 × 27 = 9 × 9`, `64 = 2 × 32 = 4 × 16 = 8 × 8`, ties in red. L2 `17 + 2 = 19`, ties struck, `9 × 9 → y = 0`.
  L3 card C 28 "three or more": `17 (3 ways) + 10 (4 ways) + 1 (5 ways) = 28`.
  L4 same card, second row "matching rule forgotten": `12 = 1 × 12, 2 × 6, 3 × 4`, with 1 × 12 and 3 × 4 struck (odd × even); 12 really has one way.
  L5 card D 34 `17 + 17`. L6 card E 40, bar "3 ways or more: 28 numbers", 40 (and 34) past its end.
- **variant** and **try2**: card "From 1 to 150: how many n are x² − y² (x > y > 0) in exactly 4 ways?" with choices 3, 4, 5, 6, 7. try2 = pause card.
- **variant-solve**: L0 `105 = 1 × 105 = 3 × 35 = 5 × 21 = 7 × 15`, `135 = 1 × 135 = 3 × 45 = 5 × 27 = 9 × 15`.
  L1 m = 24 (`1 × 24, 2 × 12, 3 × 8, 4 × 6`), 30 (`1 × 30, 2 × 15, 3 × 10, 5 × 6`), 36 (`1 × 36, 2 × 18, 3 × 12, 4 × 9`, and `6 × 6` struck "tie").
  L2 ×4 arrows to 96, 120, 144, then `2 + 3 = 5`, Answer chip "C 5".
- **recap**: L0 `x² − y² = (x − y)(x + y)`, "both odd or both even". L1 chips "odd n: pairs of n", "n = 4m: pairs of m", "6, 10, 14, ...: none". L2 `<SignOff text="See you at the next one!" />`.

## Traps in one line each
B 19: ties count (adds 64, 81) · C 28: three ways or more, or the odd/even rule forgotten (both give 28) · D 34: 17 doubled · E 40: no natural slip, more than the 28 numbers that have three ways or more.

## Thumb
Title: "Square Minus Square 3 Ways: How Many? | AMC 10 Number Theory".
Chip "AMC 10 Practice", hook **"What Makes 45 Special?"** ("Special?" red; shares no word with the title). Figure: big `45 = 7² − 2²`, then two rows `= □² − □²`.
No chart, no gap or sum labels, no 17.

## As built
Composition.tsx keys reveals to words.json (`wf`). sol1-key has no drawn braces (gap/sum cards under the equations instead). sol1-rows panel splits each row over two lines and swaps gaps 1-3 for the teal list at L4. Traps: B/C/C2 on screen together, D and E replace them at L5. Line 56 reworded to "one hundred twenty, and one hundred forty-four".

After review: 418 s. Narration trimmed (sol1-key L0, sol1-count L0, sol2-four L7). `asked` also shows the choices. 14 x 16 = 224 is no longer struck (true equation). sol2-odd L5 lists the three pairs of p^5; there is no 3^6 note.
