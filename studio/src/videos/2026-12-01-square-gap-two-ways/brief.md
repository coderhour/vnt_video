# Build brief: 2026-12-01-square-gap-two-ways

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-073` (difficulty 5).
How many n in 1..100 are x² − y² (x, y positive integers) in exactly two ways? Choices A 22, B 24, C 26, D 28, E 30.
Answer **26** (choice C, index 2). The 26 numbers: 15, 21, 24, 27, 32, 33, 35, 39, 40, 51, 55, 56, 57, 60, 64, 65, 69,
77, 81, 84, 85, 87, 88, 91, 93, 95.
Variant: exactly THREE ways in 1..100 → 45, 63, 75, 99 (odd) + 48, 72, 80 (4m, m = 12, 18, 20) = **7**
(show variant choices 5, 6, 7, 8, 9; 7 = C).
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list
every reworded line). `caption_digits` is on, plus `captions` overrides for the x² lines. Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.
Hook pattern: "which is bigger / guess first" (as assigned). Sign-off: `<SignOff text="Keep exploring!" />` on recap L3.
Write x, y, n, m, a, b as italic KaTeX letters on screen. No bank figure.

## Hero visual: the hundred chart (sol1, reused small in sol2 / thumb)
- 10 × 10 grid of cells 66 px, chart box x 130–790, y 140–800; cell for number k: column (k−1) mod 10, row
  ⌊(k−1)/10⌋ (1–10 on the top row, 91–100 on the bottom). Number in each cell ≥ 30 px (it's a lookup grid; the numbers
  we SAY get a ≥ 48 px callout on the right panel).
- Each "way" = one small dot (14 px) inside the cell, up to 4 dot slots per cell (bottom edge, left to right), colour per
  gap: gap 1 `#0cc281`, gap 2 `#7b61ff`, gap 3 orange `#f59e0b`, gaps 4–9 one teal `#0ea5e9` (they arrive together).
  Dot counts come from verify.py `rows` exactly (gap g row = g × s for s = g+2, g+4, … ≤ 100).
- Right panel x 880–1860: KaTeX rows (≥ 56 px).
- Row counts column (sol1-count L3–L4): at x ≈ 815, one small number per chart row = how many cells in that row have
  exactly two dots: 0, 1, 3, 5, 0, 5, 3, 1, 5, 3 (top to bottom). NO running total (it would pass 22 and 24 before the
  reveal); the total "26" appears only on sol1-count L4.

## intro (The question)
- Frame 0: two big tiles side by side, "15" (left, x ≈ 640) and "16" (right, x ≈ 1280), 160 px, with "x² − y²" small
  above each and a "?" between. Pill "Guess first!" on L1. Don't show the answer to the hook yet.

## question
- By ~6 s: full question card (KaTeX prompt) + choice row A 22 · B 24 · C 26 · D 28 · E 30. Tiles shrink to a corner.

## asked
- L1 name line only. L2: KaTeX "x > y ≥ 1" chip, and a sample pair badge "(x, y)". L3: Mark highlight "exactly two"
  in the prompt; three mini chips "1 way ✗ · 2 ways ✓ · 3 ways ✗".

## try1 (pause)
- PauseCard, `<Countdown seconds={5}>`, question + choices visible.

## sol1-key (Solution 1: Gap rows)
- L1: "15 = 8² − 7² = 64 − 49". L2: second row "15 = 4² − 1² = 16 − 1", "2 ways" pill. L3: "16 = 5² − 3² = 25 − 9"
  with a "?" badge (don't claim it's the only way yet).
- L4: under 8, 7: brace labels "gap x − y = 1" and "sum x + y = 15" (gap in green, sum in purple, use these colours
  for gap/sum all video). L5: "1 × 15 = 15" then "4, 1: gap 3, sum 5 → 3 × 5 = 15".
- L6: boxed identity "x² − y² = (x − y)(x + y) = gap × sum". L7: "sum − gap = 2y" → "sum > gap", "gap odd → sum odd".

## sol1-rows
- Chart appears (empty dots) on L1. L1–L2: gap 1 row "1 × 3, 1 × 5, 1 × 7, …" on the right; dots sweep onto 3, 5, 7, …,
  99 in order (stagger, green). L3: "2 × 4, 2 × 6, …, 2 × 50" → purple dots on 8, 12, …, 100.
- L4: "3 × 5, 3 × 7, …, 3 × 33" → orange dots on 15, 21, …, 99. L5: list compactly on the right:
  "gap 4: 24 … 96", "gap 5: 35 … 95", "gap 6: 48 … 96", "gap 7: 63, 77, 91", "gap 8: 80, 96", "gap 9: 99 = 9 × 11";
  teal dots arrive row by row. L6: "gap 10: 10 × 12 = 120 > 100" struck in red, "stop".

## sol1-count
- L1: zoom/ring cell 16 (1 dot) and 15 (2 dots); "15 wins!" pill (closes the hook). L2: ring 45 (3 dots) and 96 (4 dots).
- L3: every cell with exactly two dots fills light green (row by row, top to bottom), row counts appear beside each chart
  row as that row lights (0, 1, 3, 5, 0, 5, 3, 1, 5, 3). L4: total "= 26" and Answer chip "C 26" (chime at END of line).

## sol2-families (Solution 2: Factor pairs)
- L1: "n = gap × sum = d × e, d < e". L2: parity table "odd × odd ✓, even × even ✓, odd × even ✗".
- Three family columns on screen: "n odd", "n = 4m", "n = 2 more than a multiple of 4". L3–L4: third column turns red
  with "6, 10, 14, … : 0 ways", and the reasons "odd × odd = odd", "even × even = 4 × (…)".

## sol2-odd
- L2: "15 = 1 × 15 = 3 × 5". L3: "odd prime × odd prime". L4: two rows "3 × 5, 3 × 7, …, 3 × 31 → 9",
  "5 × 7, …, 5 × 19 → 5". L5: "7 × 11, 7 × 13 → 2", sum "9 + 5 + 2 = 16".
- L6: "27 = 1 × 27 = 3 × 9". L7: "81 = 1 × 81 = 3 × 27". L8: "9 × 9" struck: "tie → y = 0 ✗". L9: "16 + 2 = 18".

## sol2-four
- L1: "n = 4m = (2a)(2b)". L2: "a × b = m, a < b". L3: "16 = 4 × 4; 4 = 1 × 4, 2 × 2 (tie) → 1 way".
- L4: "m ≤ 25" and the chips m = 6, 8, 10, 14, 15, 16, 21, 22. L5: matching n row "24, 32, 40, 56, 60, 64, 84, 88"
  (show each under its m, ×4 arrows). L6: "18 + 8 = 26" with a green check. L7: small "big range → factor pairs" note.

## traps (Common traps)  — red trap cards, each with its sum
- L1–L3 card E 30: "+ ties (y = 0)": "+9, 16, 25, 36, 49, 100", "64, 81 → 3 ways", "26 + 6 − 2 = 30".
- L4 card D 28: "ties in odd family only": "26 + 3 − 1 = 28" (+9, 25, 49; −81).
- L5–L6 card B 24: "dropped the squares 64, 81": "26 − 2 = 24", then "81 = 1 × 81 = 3 × 27 ✓" in green.
- L7–L8 card A 22: "only prime × prime": missing "27, 81, 32, 64", "26 − 4 = 22".

## variant (Your turn: a variant) + try2
- Card: "From 1 to 100: how many n are x² − y² in exactly 3 ways?" choices A 5 · B 6 · C 7 · D 8 · E 9.
- try2: PauseCard, `<Countdown seconds={5}>`.

## variant-solve
- L1: "45 = 1 × 45 = 3 × 15 = 5 × 9", then chips 45, 63, 75, 99. L2: m chips "12 = 1 × 12 = 2 × 6 = 3 × 4", 12, 18, 20.
- L3: "48, 72, 80", "4 + 3 = 7", Answer chip "C 7" (chime at end of line).

## recap (Recap)
- L1: "x² − y² = (x − y)(x + y)", "same parity". L2: three family chips "odd: pairs of n", "4m: pairs of m",
  "2 mod 4: none" (write it as "6, 10, 14, …: none"). L3: SignOff "Keep exploring!".

## Thumb (`ThumbFrame`, 1280×720)
- Chip "AMC 10 Practice". Hook (96 px): **"15 Does It Twice"** (shares no word with the title "Difference of Squares, Two
  Ways? | AMC 10 Number Theory").
- Figure: big KaTeX stack "15 = 8² − 7²" / "= 4² − 1²" (gap/sum colours on the 8, 7 and 4, 1 pairs), and a small
  hundred chart at right with only cell 15 ringed and a "?" over the rest. No 26, no choice row.
