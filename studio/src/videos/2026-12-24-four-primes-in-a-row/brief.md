# Builder brief: 2026-12-24-four-primes-in-a-row
Question `amc_practice_amc8_number_theory_template:c1-962` (AMC 8, level 4). Answer **1, index 1, choice B** (only 2 + 3 + 5 + 7 = 17). Variant answer **0** (eight primes; 2 + ... + 19 = 77 = 7 x 11).
Nearest video: `2026-12-01-plus-minus-boxes` (NEAR, unrelated maths): draw this one new. Line numbers are 0-based.

Prompt (verbatim): Anna picks four primes in a row from the list \(2, 3, 5, 7, 11, 13, \ldots\) and adds them. She can start anywhere in the list. How many of the possible sums are prime?
Choices: A 0, B 1, C 2, D 3, E 4.

## Figure
**Prime strip**: a row of number tiles 2, 3, 5, 7, 11, 13, 17, 19, ... with "..." at the right end. A rounded **window** frame covers four tiles. All tiles look the SAME before the pause; from sol1-odd L0 the 2 is violet #7b61ff (even) and the odd primes are green #0cc281.

## Scenes
- **intro**: strip with the window over 5, 7, 11, 13 (not over 2), "sum = ?".
- **question**: prompt card, strip, choice row. L1 tiles light as read. L2 the window slides along and back, "+" between its tiles, no totals. L3 goal highlight. L4 choices as read.
- **asked**: L0 window over 5, 7, 11, 13. L1 definition card. L2 the strip runs off to the right, "never ends".
- **try1**: `<Countdown seconds={5}>`, question visible.
- **sol1-odd**: L0 the 2 turns violet, others green. L1 4, 6, 8, 10 with 2 x 2 ... 2 x 5 under them, "not prime". L2 window over any four green tiles. L3 5 and 7 as dot patterns (pairs plus one leftover each); the leftovers join. L4 four odd numbers, their four leftovers joined as two pairs, "even". L5 "even and bigger than 2: not prime".
- **sol1-two**: L0 window over 2, 3, 5, 7; `2 + 3 + 5 + 7 = 17`. L1 "17 = 2 x 8 + 1" and "17 = 3 x 5 + 2" with the leftover in red. L2 `5 \times 5 = 25 > 17`, "17 is prime". L3 "prime sums: ?". L4 "1", choice B green, chime.
- **sol2**: L1 window at the start, sum 17. L2 it slides one tile: 2 out, 11 in, `+9`, sum 26. L3 3 out, 13 in, `+10`, sum 36. L4 "odd out, odd in: even change". L4-L5 further slides as "+even" -> "even" (48 and 60 wait for the traps, where they are spoken), "even + even = even, and growing"; 17 turns green. L6 tip card.
- **traps**: L0 A: the 2 tile pulses. L1 C: sums 26, 36, 48, 60 tagged even in red. L2 D and E. L3 window running right, every sum "even".
- **variant**: strip, window now eight tiles wide, resting over 3 ... 23 (not over 2), no total. **try2**: countdown 5.
- **variant-answer**: L0 eight green tiles bracketed in four pairs, "even". L1 window moves to the start on "Here are". L2 tiles as read, sum 77. L3 `77 = 7 \times 11`, "not prime", "prime sums: ?". L4 "0" green.
- **recap**: L0 the 2 tile, "only even prime". L1 "four odds: even". L2 `<SignOff text="Look out for that lonely even prime!" />`.

## Traps
- 0: forgets that 2 is prime and even. 2, 3, 4: no natural slip; every later sum is even and above 2, so there is no second prime sum.

## Must not be on screen early
- The 2 tile in its own colour, or the window over 2, 3, 5, 7, before sol1. The total 17 before sol1-two L0. No odd/even tags before the pause.
- The count 1 before sol1-two L4. 77 before variant-answer L2; the count 0 before variant-answer L4.
- Drawing scale: tiles are counters, there are no lengths to misread.

## Thumb
Hook "Test Them All?" (second line red; the title already says "prime"); figure: window over 5, 7, 11, 13 with "+" between and "= ?" after. Never 2, 3, 5, 7 and never 17.
