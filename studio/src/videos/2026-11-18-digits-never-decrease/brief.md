# Builder brief: 2026-11-18-digits-never-decrease

Question `amc_practice_amc8_mock_test_template:c2-273` (no bank figure). Answer **C = 714**. Variant answer **2001**.
`narration.json` + `verify.py` are the contract (`python3 verify.py` checks every number below). Don't change maths or
meaning; list any reworded line. Lines are 0-indexed per scene (L0 = first line). 49 lines.

Choices (letters fixed): A 495, B 669, C 714, D 715, E 1001.

## Global rules
- Never show 714 before `table-four` L3. Never show 2001 or 2002 before `variant-answer` L2/L3 (2002 at L2, 2001 at L3).
  No live counter that sweeps through 669, 714, 715 or 1001. 715 may appear only from `dots` L5.
- "Never decrease" visual language: a number is a row of **digit tiles** (rounded squares, digit ≥ 64 px). Between two
  tiles draw a tiny step marker: green `#21c45d` "=" when equal, green "↗" when up; a red `#ef4343` "↘" only for a bad example.
- Digits on screen as digits (spoken "one two two four" = tiles `1 2 2 4`; "zero zero zero seven" = `0 0 0 7`).
- Stage above y ≈ 860; all numbers ≥ 48 px. KaTeX strings in JS need doubled backslashes; use `\dfrac`.
- Purple `#7b61ff` = padding zeros and dividers; primary green `#0cc281` = dots.

## intro (1 line; chapter "The question" at 0:00)
- Frame 0: the question card already visible (prompt text small-ish at top), plus a big red-outlined trap chip
  `495 = four-digit only?` with a ✗ appearing on "Shorter numbers count too!". Under it, three small tile rows popping in on
  "Shorter numbers": `7`, `3 8`, `1 5 5` (all valid). Shown: 495.

## question (2 lines) — poster fallback ~1 s into L1
- L0: full prompt: "How many positive whole numbers less than 10,000 have digits that never decrease from left to right?"
  Mark-sweep "less than 10,000" and "never decrease".
- L0 end (last ~1 s) / L1 start: Choices row A–E: 495, 669, 714, 715, 1001 appears (full card by ~10 s).
- L1: example tiles `1 2 2 4` (steps ↗ = ↗) and `7`.

## asked (3 lines)
- L0 "Hi, I'm Vantee.": keep question + choices; nothing new.
- L1: rule card: `each digit ≥ the one before`. Good example `1 2 2 4` (green steps); bad example `1 3 2` with red ↘ between 3 and 2, ✗.
- L2: four length chips: `1 digit`, `2 digits`, `3 digits`, `4 digits` (each with a ✓ "count it"). Shown: 10,000 → "1 to 4 digits".

## try1 (pause, hold 5): PauseCard `<Countdown seconds={5}>`, question + choices visible.

## zero — chapter "Solution 1: build a table" (2 lines)
- L0: a big "0?" tile with a question mark.
- L1: tile row `0 _ _ _` with the first slot struck in red ("can't start with 0"), then example `3 0` with red ↘ ✗
  ("no digit after can be smaller"). End with chip: `digits used: 1 2 3 4 5 6 7 8 9` (no 0).

## table-short (4 lines) — THE TABLE (reuse in table-trick, table-four)
Table grid: header row "first digit" with columns 1–9; rows labelled `1 digit`, `2 digits`, `3 digits`, `4 digits`, plus a
"total" column at the right. Cells ~120×80 px, numbers ≥ 48 px (4-digit row numbers like 165 need the width). Suggest
table x 260–1700, row label column on the left, total column ~1720–1860. Fill cells only when the line says them.
- L0: empty table draws in (grid, headers, row labels).
- L1: row "1 digit": nine 1's fill left→right; total `9`.
- L2: row "2 digits", column 1: show the examples `11, 12, …, 19` briefly in a side strip, cell = `9`.
- L3: column 2 → `8` (strip `22 … 29`), then 7, 6, 5, 4, 3, 2, 1 fill quickly (columns 3–9) on "seven, six, down to one";
  total `9 + 8 + … + 1 = 45`. Shown: 8, 7, 6, …, 1, 45.

## table-trick (5 lines)
- L0: highlight the "3 digits" row, column 7 cell (empty, pulsing). Side example tile `7 _ _`.
- L1: tiles `7 | 7 7`, `7 | 7 8`, `7 | 7 9`, `7 | 8 8`, `7 | 8 9`, `7 | 9 9` (6 examples, grouped by pair start: 3 with 7, 2 with 8,
  1 with 9). On "the two-digit row says three, two, one" highlight row "2 digits" columns 7, 8, 9 = 3, 2, 1; arrow down into
  cell (3 digits, col 7) = `6`. Show `3 + 2 + 1 = 6`.
- L2: rule chip: `cell = sum of the row above, from this column to the right` (an L-shaped bracket from cell to row above).
- L3: fill the 3-digit row from the RIGHT, each with its working small under it: col 9 `1`, col 8 `1+2=3`, col 7 `3+3=6`,
  col 6 `6+4=10`, col 5 `10+5=15`, col 4 `15+6=21`, col 3 `21+7=28`, col 2 `28+8=36`, col 1 `36+9=45`. Time to the words.
- L4: total cell for 3 digits: `165` (sum of 45+36+28+21+15+10+6+3+1 can show as a small line).

## table-four (4 lines)
- L0: highlight 4-digit row; arrow from the 3-digit row.
- L1: fill from the right: col 9 `1`, col 8 `1+3=4`, col 7 `4+6=10`, col 6 `10+10=20`, col 5 `20+15=35`, col 4 `35+21=56`,
  col 3 `56+28=84`, col 2 `84+36=120`, col 1 `120+45=165`.
- L2: total cell `495`.
- L3: totals column glows; equation row `9 + 45 + 165 + 495 = 714`; Answer badge **C 714** with chime at the END of the line.

## pad — chapter "Solution 2: dots and dividers" (4 lines)
- L0: number tiles, each grows to 4 slots with purple padding zeros sliding in from the left.
- L1: `7 → 0 0 0 7`; `1 2 2 4 → 1 2 2 4` (unchanged).
- L2: `0 0 0 7` with green steps (= = ↗) and a "0 = smallest digit" tag; then `0 0 3 5` with the zeros bracketed
  "zeros only at the front" and a "strip zeros" arrow back to `35`.
- L3: `1 2 2 4` shuffled to `2 4 1 2` and snapping back to sorted: "order is forced". Count chip: `1: one, 2: two, 4: one`.

## dots (8 lines)
- L0: ten boxes in a row labelled 0–9 (box labels ≥ 48 px); four green dots drop above them.
- L1: dots land: one in box 1, two in box 2, one in box 4 (tiles `1 2 2 4` next to it).
- L2: boxes collapse into a single row of symbols: dots and 9 purple dividers `| • | • • | | • | | | | |`
  (exactly: 0 dots, |, 1 dot, |, 2 dots, |, 0, |, 1 dot, |, then 5 more | with empty boxes — 9 dividers, 4 dots). Number the
  13 spots 1–13 under it; chip `4 dots + 9 dividers = 13 spots`.
- L3: `13 × 12 × 11 × 10` builds factor by factor on "thirteen, then twelve, eleven and ten" (label "in order").
- L4: under it `÷ (4 × 3 × 2 × 1) = ÷ 24`; small side note: the same 4 spots in 24 different orders.
- L5: `\dfrac{13 \times 12 \times 11 \times 10}{4 \times 3 \times 2 \times 1}`: strike 12 together with 4×3 (both), strike 10 and the 2 and
  write 5 over the 10; result row `13 × 11 × 5 = 715`. (Every strike leaves a true equation; strike the pieces, keep "= 715".)
- L6: the tile string `0 0 0 0` with a red ✗ "= 0, not positive"; row `715 − 1 = 714` (green ✓).
- L7: chip "long numbers: one calculation, every length", then the name tag **stars and bars** (dots = stars, dividers = bars).

## traps — chapter "Common traps" (6 lines). Trap cards red border + ✗.
- L0: card A `495` = the "4 digits" table total (mini table: only the 4-digit row lit, the shorter rows greyed and crossed).
- L1: card B `669 = 714 − 45` (two-digit row faded out).
- L2: card D `715 = 714 + 1`: the `0 0 0 0` string still inside.
- L3: card E `1001`: `4 dots + 10 dividers = 14 spots`; `\dfrac{14 \times 13 \times 12 \times 11}{4 \times 3 \times 2 \times 1} = 1001` ("same division").
- L4: ten boxes with 9 walls between them (count the walls 1–9 aloud-on-screen), the 10th divider struck.
- L5: habit chip: "check the edges: is every string allowed?".

## variant — chapter "Your turn: below one hundred thousand" (1 line)
- Card: "Digits never decrease. How many positive whole numbers below 100,000?" No answer, no choices.

## try2 (pause, hold 5): PauseCard `<Countdown seconds={5}>` with the variant card visible.

## variant-answer (4 lines)
- L0: `5 dots + 9 dividers = 14 spots`; tile example `0 0 0 0 7`.
- L1: `\dfrac{14 \times 13 \times 12 \times 11 \times 10}{5 \times 4 \times 3 \times 2 \times 1}`.
- L2: strike 12 with 4×3, strike 10 with 5×2; row `14 × 13 × 11 = 2002`.
- L3: `0 0 0 0 0` ✗; `2002 − 1 = 2001` Answer badge, chime at end of line.

## recap — chapter "Recap" (3 lines)
- L0: key idea card: "never-decreasing number = how many of each digit" with `1 2 2 4 ↔ • in 1, •• in 2, • in 4`.
- L1: three steps: `pad with 0s` → `dots & dividers` → `− the all-zero string`.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Sort, stack, count!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook in red, 96 px: **"Think it's 495?"**
- Figure: big digit tiles `1 2 2 4` with green ↗ = ↗ step markers, a smaller `7`, and a dot-and-divider strip under it
  (`| • | • • | | • | | | | |`). Never 714, 715 or the answer chip; no captions or choices.

## meta.json
- title (69 chars): `AMC 8 Practice: Never-Decreasing Digits, Stars and Bars — Is It 495?`
- description:
  ```
  AMC 8 practice problem on counting numbers whose digits never decrease, solved with a table and with dots and dividers (stars and bars). (Level 5 of 5)
  How many positive whole numbers below 10,000 have digits that never go down, like 1224 or 7? Vantee builds a table one length at a time, then finds a faster way with zeros in front and dots in boxes.
  Then try the twist: numbers below 100,000.

  <chapter lines from tts.py>
  ```
- pinned_comment: `How many positive whole numbers less than 10,000 have digits that never decrease from left to right, like 1224 or 7? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_mock_test_template:c2-273`, posts `[]`.
