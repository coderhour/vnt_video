# Build brief: 2026-12-24-square-less-one-by-24

AMC 8-style, `amc_practice_amc8_mock_test_template:c2-972` (Level 4). Answer **33/100** (choice B, index 1).
Variant (n from 10 to 40) answer **10/31**. NEAR (no parent script; new scenes). Line numbers are 1-based within a scene.

Prompt (verbatim on the card): "A whole number \(n\) is chosen at random from \(2\) to \(101\). What is the probability that \(n^2 - 1\) is a multiple of \(24\)?"
Choices: A \(\frac{8}{25}\), B \(\frac{33}{100}\), C \(\frac{1}{3}\), D \(\frac{17}{50}\), E \(\frac{1}{2}\) (draw with `\dfrac`).

## Rules
- No lengths, no scale issue. Number tiles are equal and evenly spaced.
- Before the pause: no factoring of n² − 1, no neighbors, no odd / multiple-of-3 colors, no working number except the example 7.
- 32 not before sol1-count L2. 33 as a count not before sol1-answer L2 (the choice chip 33/100 is fine; chip B green ✓ only there).
- Variant: 31, 15, 10, 10/31 only in variant-answer.
- Shown == said. Math at least 48 px. One equation per row. Traps red #ef4343, correct green #21c45d.
- Colors: factor-2 things purple #7b61ff, factor-3 things amber #f5a524, working numbers green #0cc281.

## Shared visual: the number board
Tiles 2 to 101 in rows of six (2-7, 8-13, …): 16 full rows end at 97, then a short row 98, 99, 100, 101. In this layout the working
numbers fill the 4th and 6th columns (5 and 7, 11 and 13, …). For screen size split the 17 rows into two side-by-side panels (rows 1-9, 10-17).
Tiles about 56 px: unspoken tiles are board texture; the spoken ones pulse and enlarge.

## Scenes
- intro: a "machine": tile "n" → "square it" → "take away 1" → a box "÷ 24 ?". No numbers but 1 and 24.
- question: card and choice row in by L2; L2 highlights "2 to 101", L3 "n² − 1" and "multiple of 24"; chips A-C on L4, D-E on L5.
- asked: L1 7 runs through the machine, rows `7 × 7 = 49`, `49 − 1 = 48`, `48 = 2 × 24` ✓. L2 strip "2, 3, …, 101" with "100 numbers".
- try1: PauseCard + 5 s countdown.
- sol1-split: L1 `n² − 1 = (n − 1)(n + 1)` big. L2 `n² + n − n − 1`, the middle two cancel.
  L3 three tiles n−1, n, n+1 in a row, then 6, 7, 8 with `6 × 8 = 48`. L4 `24 = 8 × 3`, two check
  boxes "8?" and "3?".
- sol1-eight: L1 even n: neighbors tagged "odd", `odd × odd = odd` ✗. L2 odd n: neighbors tagged "even", example tiles 10 and 12.
  L3 one tile gets "× 4" badge, the other "× 2" badge; box "8?" ticks. (For 10 and 12, the 12 is the multiple of 4.)
- sol1-three: L1 window of three tiles, one amber. L2 amber on n: ✗; amber slides to a neighbor: ✓. L3 rule card "n works = odd, and not a multiple of 3".
- sol1-count: L1 first row 2-7, tiles 5 and 7 turn green. L2 rows light up one after another, row counter to 16, then `16 × 2 = 32` as "32". L3 short row, 101 green.
- sol1-answer: L1 "32 + 1 more, out of 100" (don't write 33). L2 big 33/100, chip B ✓, chime at the end of the line. The one strong beat.
- sol2: board greys tiles out. L2 evens fade (50), multiples of 3 fade (33). L3 multiples of 6 flash "twice" (16). L4 `50 + 33 − 16 = 67`.
  L5 `100 − 67 = 33`. L6 "when to use it" chip.
- traps: L1-L2 card C with the short row of four flashing. L3 card A `8/25 = 32/100`, tile 101 fades. L4-L5 card D `17/50 = 34/100`, a ghost tile 1 left
  of the 2, `1² − 1 = 0`. L6 card E, `3² − 1 = 8`.
- variant / try2: strip "10, 11, …, 40", question only, no choices.
- variant-answer: L1 `40 − 10 + 1 = 31`. L2 odd tiles 11-39 (15). L3 five amber tiles cross out. L4 `15 − 5 = 10`. L5 big 10/31.
- recap: L1 tiles n−1, n, n+1 with the two outer ones multiplied. L2 a house door with a blank number plate, then SignOff "See you soon!".

## Traps (one line each)
A 8/25 = 32/100, only the full blocks. C 1/3 = "two in every six" without the leftover four. D 17/50 = 34/100, n = 1 let in (bank).
E 1/2 = all fifty odd numbers.

## Thumb
Hook "Will 24 Fit?" (last word red). Figure: the machine with a "?" tile going in and "÷ 24" at the exit. No neighbors, no 5 / 7 / 33.
