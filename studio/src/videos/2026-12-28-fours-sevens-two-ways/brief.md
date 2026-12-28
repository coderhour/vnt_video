# Build brief: 2026-12-28-fours-sevens-two-ways

Question `amc_practice_amc10_number_theory_template:c4-101` (level 4). Answer **B = 28** (index 1). Variant (3a + 5b, 1 ≤ n ≤ 30, exactly two ways) answer **11**.
Parent: `2026-12-01-fives-sevens-two-ways` (5x + 7y, answer 35). `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many positive integers \(n\le 100\) can be written as \(4a+7b\) with \(a\) and \(b\) nonnegative integers in exactly two ways?"
Choices: A \(27\), B \(28\), C \(55\), D \(64\), E \(73\).

## What differs from the parent
- Letters are a (fours) and b (sevens), not x and y; "way", not "solution". Tiles 4 and 7, example 50 (parent: 72).
- Trade 7 fours = 4 sevens = 28 (parent: 7 fives = 5 sevens = 35). Bottom has b ≤ 3 (parent: ≤ 4). Grid 7 × 4, four windows (parent: 7 × 5, five).
- The answer is B, in the second slot. All four trap stories and the variant are new; intro is new (no "more than thirty" guess buttons).
- sol1-grid has 5 lines, sol2 has 12, traps 5.

## Recurring visual: tile bars
A "4" tile (green #0cc281, width 4u) and a "7" tile (purple #7b61ff, width 7u) laid end to end, so a bar's length is its total. Keep the 4:7 ratio exact.
With u = 26 px the 50 bar is 1300 px: (9, 2) = 9 greens to 936 px, then 2 purples; (2, 6) = 2 greens to 208 px, then 6 purples. Start x = 310. Both bars end at x = 1610.
Pairs are always (a, b) = (fours, sevens).

## Not on screen too early
- 28 is the trade total AND the answer AND the smallest box. It may appear as "7 × 4 = 28" in the trade and as a box value, but never as a count, and no tick on choice B, before sol1-grid L4.
- The count of filled boxes is not shown before sol1-grid L4. The intro shows no choices and no count.
- In sol2 no "4 × 7" before L10; each window may show its own "7". Variant: 11 not before variant-answer L5.

## Scenes
- **intro**: frame 0 has both tile bars for 50, "= 50" at each end, tag "2 ways". L1: a row 1 … 100 with a "?" above it.
- **question**: L0 name line. L1-L3 question card (verbatim prompt). L4-L5 choices as read.
- **asked**: L0 `a` = number of 4s, `b` = number of 7s, chip "0 allowed", "nonnegative" highlighted. L1 "(a, b) = one way", goal chip "exactly 2".
- **sol1-trade**: L0 big 50. L1 the two bars, `9·4 + 2·7 = 50`, `2·4 + 6·7 = 50`, labels (9, 2) and (2, 6).
  L2 brackets over 7 greens (`7 × 4 = 28`) and 4 purples (`4 × 7 = 28`), equal length (728 px). L3 seven greens slide out, four purples slide in; `a − 7, b + 4`; bar length unchanged.
  L4 reverse arrow `a + 7, b − 4`. L5 chip "bottom way: b ≤ 3"; (9, 2) marked as 50's bottom.
- **sol1-bottom**: L0 table sevens 0, 1, 2, 3 → 0, 7, 14, 21. L1 remainder ÷ 4 column: 0, 3, 2, 1. L2 "4a leaves the remainder alone" → "n's remainder picks b of the bottom".
  L3 chain (a₀, b₀) → (a₀ − 7, b₀ + 4) → (a₀ − 14, b₀ + 8) → …. L4 "exactly 2 ways = exactly 1 trade".
  L5 strip of a₀: 0-6 red "0 trades", 14+ red "2+ trades". L6 7-13 green "1 trade", `7 ≤ a₀ ≤ 13`.
- **sol1-grid**: 7 columns (a₀ = 7..13) × 4 rows (b₀ = 0..3), box = 4a₀ + 7b₀:
  - b₀ = 0: 28 32 36 40 44 48 52
  - b₀ = 1: 35 39 43 47 51 55 59
  - b₀ = 2: 42 46 50 54 58 62 66
  - b₀ = 3: 49 53 57 61 65 69 73
  - L0 headers. L1 box 28 (top left), `7·4 + 0·7`, then box 73 (bottom right), `13·4 + 3·7`. L2 `73 ≤ 100` tick, the other boxes fill; ring 50 at (9, 2). L3 tag "one bottom per n → no repeats". L4 `7 × 4 = 28`, Answer B 28. Strong motion beat here.
- **sol2**: number line 0 … 100, dashed limit line at 100.
  - L0 "n = multiple of 4". L1 `b = 0, 4, 8, …`. L2 `7b ≤ n`, `a = (n − 7b) / 4`. L3 tick at 28 ("4 sevens fit"). L4 tick at 56 ("8 sevens fit"), then shade 28 … 55, "exactly 2".
  - L5 dots 28 32 36 40 44 48 52, "28 ÷ 4 = 7". L6 chip: remainder 0, 3, 2, 1 ↔ sevens start at 0, 1, 2, 3.
  - L7 window 35 … 62 (5 sevens need 35, 9 need 63), dots 35 39 … 59. L8 all four stacked: [28, 55], [35, 62], [42, 69], [49, 76], each "28 long, 7 dots" (dots = the grid's rows).
  - L9 last window [49, 76] left of the 100 line, tick. L10 `4 × 7 = 28`, green check. L11 chip "limit may cut a window? use windows".
- **traps**: L0-L1 card A: "exactly 1 way", small grid a₀ = 0..6 by b₀ = 0..3 with the box 0 struck: `7 × 4 − 1 = 27`. L2 card C: "1 or 2 ways", `27 + 28 = 55`.
  L3 card D: "at least 2 ways", `28 + 36 = 64` (36 = 27 with three ways + 9 with four). L4 card E: "biggest box = 73", the box ringed, "how many ≠ how big".
- **variant**: card "How many positive integers n ≤ 30 can be written as 3a + 5b, with a and b nonnegative integers, in exactly two ways?" (3, 5, 30 highlighted). **try2**: pause.
- **variant-answer**: L0 `5 × 3 = 3 × 5 = 15`. L1 "b₀ = 0..2, a₀ = 5..9". L2-L4 grid 5 × 3 row by row: 15 18 21 24 27 | 20 23 26 29, 32 struck | 25 28, then 31 34 37 struck ("> 30"). L5 `5 + 4 + 2 = 11`.
- **recap**: L0 trade picture `7 × 4 = 4 × 7`, green and purple. L1 strip: find the trade → bottoms with room for 1 trade → check the limit. L2 `<SignOff text="Keep exploring!" />`.

## Traps in one line each
A 27: exactly one way · C 55: one or two ways · D 64: at least two ways · E 73: the largest such n, not the count (the bank gives no story for E).

## Thumb
Chip "AMC 10 Practice", hook **"Build 50 Again"** ("Again" red). Figure: the two equal tile bars for 50. No trade brackets, no 28, no choices.
Title "4s and 7s: Which Totals Work Twice? | AMC 10 Number Theory" shares no key word with the hook.

## As built
- Composition.tsx = the parent's, reworked: reveals keyed to words.json (`wf` / `sq` throw when a phrase is missing); all text >= 48 px, KaTeX rows >= 56.
- sol1-grid: `7 × 4 = 28` sits under the grid (x 1000, y 655); right column holds the two sums, `73 ≤ 100 ✓` and the "one bottom per n" tag.
- sol2: tick labels are `b = 4: n ≥ 28` / `b = 8: n ≥ 56`; row labels read "28–55 · 28 long" (no "7 dots"), one for each of the four rows.
- traps: four cards A, C, D, E (no nonnegative banner); A and E carry a 7 × 4 mini grid (A: box 0 struck, E: box 73 ringed).
- Voice: two lines reworded (fours -> "four tiles", "past n" -> "fit under the total").
