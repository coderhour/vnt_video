# Build brief: 2026-12-24-ninths-digits-added-up

AMC 8-style, question `amc_practice_amc8_arithmetic_template:c1-142` (difficulty 4). Answer **22** (choice C, index 2). Variant answer **35 (1/9 + 1/99 + 1/9999, first 20 digits)**.
Nearest video: `2026-12-01-seventh-plus-thirteenth` (NEAR: it counts nines in 1/7 + 1/13; its block-under-block digit rows can be reused).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. Text at least 48 px,
one equation per row, a number appears when it is said. Badge "AMC 8-style · Level 4". Main green `#0cc281`, second color purple `#7b61ff`,
traps `#ef4343`, right answers `#21c45d`. Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "What is the sum of the first \(12\) digits after the decimal point in \(\frac{1}{9} + \frac{1}{99} + \frac{1}{999}\)?"
Choices: A \(12\), B \(18\), C \(22\), D \(24\), E \(36\).

## Not on screen before its line
- Any decimal digit: sol1-decimals. The total row 1 2 2 2 1 3: sol1-add L3. 11: sol1-answer L1. 22 or a tick on C: sol1-answer L3. Variant 35: variant-answer L5.
- Before the pause: only the three fractions and twelve empty boxes after "0.".

## Shared visual
Digit grid: three rows (1/9 green, 1/99 purple, 1/999 orange `#f5a524`) and a total row, twelve boxes 90 px wide, x 420 to 1500, a thicker line after box 6.
Rows: 111111111111; 010101010101; 001001001001; total 122213122213. The 1s are bold, the 0s pale.

## Scenes
- intro: three rows running off the right edge with "?" in every box. question: prompt card, L4 choice row. asked: L1 "job 1: add", L2 "job 2: first 12 digits", empty boxes.
- sol1-decimals: L1 long division `10 / 9 = 1 r 1`. L2 row 1 fills. L3 `100 / 99 = 1 r 1`. L4 row 2 fills in twos. L5 `1000 / 999 = 1 r 1`, row 3 fills in threes.
- sol1-add: L1 six-place frame. L2 columns light one by one. L3 total 1 2 2 2 1 3. L4 the frame copies to boxes 7 to 12.
- sol1-answer: L1 `1 + 2 + 2 + 2 + 1 + 3 = 11`. L2 `2 x 11 = ?`. L3 `22`, chip C green.
- sol2: L1 one column's ones drop into its digit. L3 row 1 "12". L4 row 2 "6". L5 row 3 "4". L6 `12 + 6 + 4 = 22`. L7 compare chip.
- traps: below. variant: 1/9 + 1/99 + 1/9999, twenty empty boxes (45 px wide). No digits.
- variant-answer: L1 a one at places 4, 8, 12, 16, 20. L2 "20". L3 "10", "5". L4 `20 + 10 + 5 = ?`. L5 `35`.
- recap: L1 the six-place frame. L2 rows add up. L3 SignOff "Keep counting!".

## Traps
- 12 A: the ones of 1/9 alone (bank note). 18 B: 12 + 6, 1/999 left out. 24 D: 12 + 6 + 6, 1/999 treated like 1/99.
- 36 E: three ones in all twelve columns; only places 6 and 12 have three.

## Thumb
Hook "Endless Digits" (chip "AMC 8 Practice"). Figure: 1/9, 1/99, 1/999 stacked, each with "0.???…" beside it. No digits, no total.

## As built
- Row labels are plain "1/9 = 0." (a stacked dfrac is too tall for the row pitch); the question card keeps dfrac. Scenes use the spec above; the intro shows 14 "?" boxes
  per row ending in "…" (nothing runs off the edge). sol1-decimals keeps all three divisions side by side (`1000 ÷ 999 = 1 r 1` builds up on "works the same way") with "2 zeros in 100: 2 places at a time" / "3 zeros in 1000: 3 places at a time" below. sol1-add L1 outlines places 1-6 (the thick line after box 6 is only in sol1-answer).
- sol2 counts the ones with gold rings row by row (12, 6, 4); traps are four cards (A 12, B 18, D 24, E 36) with C the answer; variant boxes are 54 px wide (20 of them).
