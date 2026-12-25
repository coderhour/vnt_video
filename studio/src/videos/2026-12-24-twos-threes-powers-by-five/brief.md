# Build brief: 2026-12-24-twos-threes-powers-by-five

Question `amc_practice_amc8_number_theory_template:c1-502`. Answer **30** (choice D, index 3). Variant answer **25** (3^n + 7^n divisible by 10, n from 1 to 50).
Prompt (verbatim): "For how many whole numbers \(n\) from \(1\) to \(60\) is \(2^n + 3^n\) divisible by \(5\)?"
Choices A to E: 15, 20, 29, 30, 31.
Parent: `2026-12-21-two-power-plus-n` (NEAR: also last digits of powers; its last-digit wheel may be borrowed).
Lines are 1-based per scene. Colours: green #0cc281, violet #7b61ff, amber, red #ef4343 for crossed off / traps, #21c45d for correct.
Every spoken number is on screen when it is heard, in digits. No composition of another video has to be reused; new scenes are described below.

## Not on screen before
- 30 (outside its choice chip) and the check on D before sol1-answer L3. "odd" before sol1-sums L5. "Ends in 0 or 5", "last digit" and any loop of last digits before sol1-loops.
- `3 = 5 - 2` and any minus sign before sol2. n = 1 must not be shown as a working value before sol1-sums L1 (also not on the thumb).
- Variant: last digits, "odd" and 25 only in variant-answer.

## Scenes
- **intro**: card `2^n + 3^n` with a "divide by 5?" tag. No value of n.
- **question**: prompt card + chips A 15, B 20, C 29, D 30, E 31, all up by frame 240. L3 `2^n + 3^n`, "n from 1 to 60", "divisible by 5".
- **asked**: L1 `n = 2: 2^2 + 3^2 = 4 + 9 = 13`, red cross.
- **try1**: countdown 5, question visible.
- **sol1-loops**: two four-spot wheels. L1 "divisible by 5: ends in 0 or 5" (wheels not up yet). L2 green wheel 2, 4, 8, 6, back to 2 with `2^5 = 32`. L3 violet wheel 3, 9, 7, 1, back to 3 with `3^5 = 243`. L4 both turn together, "4 steps".
- **sol1-sums**: a table with columns step 1 to 4, rows "2^n ends in", "3^n ends in", "sum". L1 `2 + 3 = 5` check; L2 `4 + 9 = 13` cross; L3 `8 + 7 = 15` check;
  L4 `6 + 1 = 7` cross; L5 columns 1 and 3 glow, then n = 1, 3, 5, 7, ... "odd n".
- **sol1-answer**: L1 a strip of 15 blocks of 4, two green cells in each; L2 `15 x 2 =` blank; L3 30 green; L4 chip D check.
- **sol2**: L1 `3 = 5 - 2`. L2 "ignore multiples of 5: 3 acts like -2", e.g. `3^2 = 9 = 5 + 4` and `(-2)^2 = 4`. L3 `(-2)^3 = -8`: two minus signs pair up, one is left over; `2^n` and `-2^n`.
  L4 the two bars cancel to 0. L5 even: `(-2)^4 = 16`, all signs pair up, `2^n + 2^n`. L6 `= 2^(n+1)`, only 2s multiplied, so 5 never divides it. L7 odd numbers of 1 to 60 light, 30.
  L8 tip `2 + 3 = 5`. Always write (-2)^n with brackets.
- **traps**: one red card per choice. L1 A 15: multiples of 4 marked in the strip. L2 `n = 4: 16 + 81 = 97`, cross. L3 C 29: n = 1 skipped, `2 + 3 = 5` check.
  L4 E 31: n = 61 outside the strip. L5 B `60 / 3 = 20`, strip in blocks of 4, "not 3".
- **variant / try2**: card "3^n + 7^n divisible by 10, n from 1 to 50"; countdown 5.
- **variant-answer**: L1 "last digit 0". L2 wheels 3, 9, 7, 1 and 7, 9, 3, 1. L3 last digits of the sums 0, 8, 0, 2 (`3+7=10`, `9+9=18`, `7+3=10`, `1+1=2`), columns 1 and 3 glow.
  L4 `50 / 2 =` blank. L5 25 green.
- **recap**: L1 wheel + "check one loop, count the loops". L2 `3 -> -2` when `2 + 3 = 5`. L3 SignOff text "See you next time!".

## Traps in one line each
A 15: multiples of 4 counted instead of odd n (bank note). B 20: a third of 60, no natural slip, the pattern has 4 steps. C 29: n = 1 left out (bank note).
E 31: counted up to 61 (bank note).

## Thumb
Chip "AMC 8 Practice", hook **"Does Five Fit?"** ("Fit?" red). Figure: big `2^n + 3^n` over a "5" tile. No value of n, no wheels, no "odd", no choices.

## Off-scale
No lengths or angles to measure; circles and strips are never sized by a count unless stated above.
