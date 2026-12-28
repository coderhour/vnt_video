# Build brief: 2026-12-28-zero-counts-one-to-sixty

Question `amc_practice_amc10_number_theory_template:c1-659` (AMC 10, level 4). Answer **C = 11** (index 2). Variant (1 to 80) answer **15**.
Parent: `2026-11-29-skipped-zero-counts` (AMC 8 c1-633, 0 to 50, answer 9). Copy its `Composition.tsx`, then change every place listed below.
`narration.json` (56 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.
The bank has no figure; nothing on screen is a length or an area.

Prompt (verbatim): "Here \(n!\) means \(1 \times 2 \times \cdots \times n\). How many integers \(k\) from \(1\) to \(60\) are not the number of zeros at the end of any \(n!\)?"
Choices: A \(9\), B \(10\), C \(11\), D \(12\), E \(13\).

## What differs from the parent (leftover check)
- Range 1 to 60, not 0 to 50: **no cell 0 on the board**, 60 cells, "60 numbers" (parent: 51). Solution 2 never adds one for zero.
- Two more skips: 54 (at 225!) and 60 (at 250!). 250! also skips 61, which is out of range. The parent stopped at 205!, with no skip.
- 245 / 5 = 49 and 60 - 49 = 11 (parent: 205, 41, 42, 51 - 42 = 9).
- Every trap card is new: parent's values 7, 8 and its 9 = correct are wrong here (9 is a WRONG choice now).
- Variant 1 to 80 -> 15 (parent 0 to 100 -> 19). Sign-off text is new.

## Coordinates
- Count board: cells 1-60, 3 rows of 20, pitch 84 px, 80 px cells: cell k has left = 120 + 84 * ((k-1) % 20), top = 330 + 84 * floor((k-1)/20) (x 120-1796, y 330-578).
- Overflow cells 61 and 62: dashed outline, same formula (start of a fourth row, x 120 and 204, y 582), only in sol1-stop and the 12 / 13 trap cards.
- Count line under the board: count c at x = 120 + 27 * c, y = 760, ticks 0-62 (62 at x 1794), labels every 10; hop arcs above it, tops below y = 672.
- Variant board: same formula, cells 1-80, 4 rows (y 330-662).
- Skipped cell = red outline and light red fill, no strike. Reached cell = light green.

## Not on screen too early
- Before try1 ends: no fives, no 25 / 125, no hop, no coloured cell, no factorial value (only `n!`). Board all grey.
- Skipped cells turn red only when spoken. No running total of skips anywhere.
- 11 as a result, or a tick on C, not before sol1-count L2 (L1 shows `?`). Cell 11 on the board and the read-out choices are fine.
- 61 and 62 not before sol1-stop L3. 49 numbers / `60 - 49` not before sol2 L4 / L5.
- Variant: 65 not before variant-answer L0; 15 not before L3 (L2 shows `80 - 65 = ?`). Board stays grey through variant and try2.

## Scenes
- **intro**: L0 parent's odometer card `n! -> ...000`, trailing zeros glowing, pill "zeros: ?", text chip "Sam", grey 1-60 board faded behind.
- **question**: the full prompt card and choice row come in at the START of the scene (~5 s). L0 nothing new. L1 highlight `n! = 1 x 2 x ... x n`.
  L2 highlight "1 to 60". L3 highlight "not the number of zeros". L4 pulse each choice as read.
- **asked**: L0 funnel "every n -> count the zeros of n! -> collected counts". L1 the grey board shimmers once, tag "Which are never collected?".
- **try1**: prompt card, choice row, countdown.
- **sol1-fives**: L0 `10 = 2 x 5`, linked to one trailing zero. L1 many 2 tokens, few 5 tokens, "zeros = number of 5s".
  L2 odometer rows `5! -> 1`, `10! -> 2`, `20! -> 4`; cells 1, 2, 4 turn green as said.
- **sol1-jump**: L0 `25 = 5 x 5`, two 5 tokens. L1 rows `24! -> 4`, `25! -> 6`; hop 4 -> 6 over 5, cell 5 red (motion beat).
  L2 hop 10 -> 12 tagged `50!`, cell 11 red. L3 hops 16 -> 18 (`75!`) and 22 -> 24 (`100!`), cells 17 and 23 red.
- **sol1-125**: L0 `125 = 5 x 5 x 5`, three 5 tokens. L1 hop 28 -> 31, cells 29 and 30 red together.
  L2 cells 36, 42, 48 red one by one, tags `150!`, `175!`, `200!`. L3 hop 53 -> 55 tagged `225!`, cell 54 red.
- **sol1-stop**: L0 rows for 249!: `multiples of 5: 49`, `of 25: 9`, `of 125: 1`. L1 `49 + 9 + 1 = 59`, cell 59 green, a marker at 59 on the line.
  L2 `250 = 2 x 125`, three 5 tokens. L3 long hop 59 -> 62 tagged `250!`; cell 60 red, dashed cells 61 (red) and 62 (green) appear below the board.
  L4 a fence line after cell 60; cell 61 fades with the tag "past 60".
- **sol1-count**: L0 the red cells lift into a chip row, in order: 5, 11, 17, 23, 29, 30, 36, 42, 48, 54, 60 (chips 120 px wide, pitch 150, x 150-1770).
  L1 counter `?`. L2 counter `11`, choice C green with a tick.
- **sol2**: fresh grey board. L0 tag "count what DOES show up, then subtract". L1 "1 to 60: 60 numbers". L2 small step graph n -> zeros, steps at
  multiples of 5 only (heights from Z(n); the step at 25 is twice as tall), tag "each multiple of 5 -> a new count". L3 `245! -> 59 zeros`, cell 59 green.
  L4 `245 / 5 = 49` (use a fraction). L5 the 49 reached cells turn green in one sweep, `60 - 49 = 11`, the 11 left flash red. L6 pill "big range: listing takes forever".
- **traps**: one red card per wrong choice, spoken card at full opacity.
  L0 card B 10: list ends at 59. L1 hop 59 -> 62, cell 60 red, card struck. L2 card A 9: "stops at 59" and "125: one skip", `10 - 1 = 9`.
  L3 hop 28 -> 31, cells 29 and 30 red, card struck. L4 card D 12: `11 + 1 = 12`, the 1 tagged "61". L5 fence after 60, card struck.
  L6 card E 13: `11 + 1 + 1 = 13`, tagged "61" and "0". L7 rows `1!, 2!, 3!, 4!` = 1, 2, 6, 24 -> no zeros. L8 range bracket starts at 1, 0 outside it, card struck.
- **variant**: L0 same prompt with "1 to 80" (80 in purple). L1 the full question, grey 80-cell board. **try2**: that card, countdown.
- **variant-answer**: L0 `325!: 65 + 13 + 2 = 80 zeros`. L1 `325 / 5 = 65` (fraction), 65 cells green. L2 `80 - 65 = ?`. L3 `= 15`, badge.
  L4 `13 + 2 = 15`, labels "multiples of 25" and "extra: 125, 250". L5 the 15 left cells are red: 5, 11, 17, 23, 29, 30, 36, 42, 48, 54, 60, 61, 67, 73, 79; ring 60 and 61.
- **recap**: L0 card "Zeros come at multiples of 5. Each extra 5 skips a number." L1 card "Count the extra 5s, or count what shows up and subtract."
  L2 `<SignOff text="Try it without me!" />`.

## Traps in one line each
A 9: stops at 59 and gives 125 one skip (one skip for each of the 9 multiples of 25 below 250) · B 10: stops at 59, misses 60 (bank note) ·
D 12: counts 61, which is past the range · E 13: counts 61 and zero. Only B comes from the bank; the others stay worded "what you'd get if".

## Thumb
Chip "AMC 10 Practice", hook **"Which Never Happen?"** ("Happen?" red). Figure: the odometer `n! = ...000` big with glowing zeros, and a small grey
1-60 board with one big "?" over it. No red cell, no 11, no fives.

## Title
`60 Zero Counts: How Many Does n! Skip? | AMC 10 Factorials` (58). Picked over `Factorial Zeros From 1 to 60: Which Never Show? | AMC 10` because it
says what to count. Query test: "AMC 10 factorial trailing zeros" -> title and description lines 1-4.

## As built (differences from the plan above)
- sol2 puts its board at y 125 (text below); left column: `1 to 60`, `245! -> 59 zeros`, label, `245/5 = 49`, then `60 - 49 = 11` at x 570.
- After review: the step graph has labels (zeros, 5! to 25!); trap cells are 1.5 times bigger on the right (`Fig`); question shows the faint board; variant-answer: fraction at x 1130, one check row `13 multiples of 25 + 2 extra skips (125, 250) = 15`.
- sol1-stop L0/L1 rows sit in two lines above the board (y 130 / 225); 61 / 62 are loose dashed cells (`Box`), 61 fades at "so only".
- Traps: header chip of each card is struck at its refutation line; variant-answer badge is 180 px at (1660, 215).
