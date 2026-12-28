# Brief: 2026-12-24-thirty-to-forty-runs
Question `amc_practice_amc8_number_theory_template:c1-919`. Answer **5, choice C (index 2)**: 31, 34, 37, 38, 40. Variant (20 to 29) answer **7**: 20, 22, 23, 24, 26, 28, 29.
Parent `2026-12-14-house-number-runs` (TWIN of its key idea). Lines are 1-based within each scene.
Prompt (verbatim): "How many numbers from \(30\) to \(40\) can be written as the sum of two or more consecutive positive integers in exactly one way?"
Choices A–E: 3, 4, 5, 6, 11. No bank figure.
**Not the parent's:** the house door, 45, `sol1-hunt`, the divisor table and its traps are gone. The parent's Solution 1 is our Solution 2.

## The board (11 cells 30…40, one tally mark per run)
Length 2: 31, 33, 35, 37, 39 · 3: 30, 33, 36, 39 · 4: 30, 34, 38 · 5: 30, 35, 40 · 6: 33, 39 · 7: 35 · 8: 36 · 9 and up: none (1 + … + 9 = 45).
Final marks: 30:3, 31:1, 32:0, 33:3, 34:1, 35:3, 36:2, 37:1, 38:1, 39:3, 40:1.

## Not on screen too early
- 5 as a count, ✓ on C: sol1-board2 L6. No cell highlighted as "exactly one" before L5, and no counter there.
- "odd divisor", "prime": not before sol2. No tally marks before sol1-board L2.
- Variant: no odd parts, no lit cells, no 7 as a count before variant-answer (7 at L4).

## Scenes
- **intro**: number tiles 30…40 in a row, all alike; one pulses with "? + ?". No sums.
- **question**: card + chips A 3 · B 4 · C 5 · D 6 · E 11 up by frame 240. L3 underline "two or more", "exactly one way". L4 chips pulse as said.
- **asked** (parent `asked`): L1 tiles 4 5 6 "= 15", tag "run". L2 chips "2 or more numbers", "all positive"; goal pill "exactly 1 run".
- **try1**: pause card, 5 s countdown.
- **sol1-board** (new): the 11 cells in one row, marks stack under each. L1 empty board. L2 `15 + 16 = 31`, slide to `16 + 17 = 33`, "+2". L3 marks for length 2.
  L4 length 3: `9 + 10 + 11 = 30`. L5 length 4: `6 + 7 + 8 + 9 = 30`. L6 length 5: `4 + 5 + 6 + 7 + 8 = 30`. Each length has its own mark colour.
- **sol1-board2** (new): L1 `3 + … + 8 = 33`. L2 `2 + … + 8 = 35`, 42 past the edge. L3 `1 + … + 8 = 36`, 44 past the edge. L4 `1 + … + 9 = 45` past the edge, "board done".
  L5 cells with one mark light as said. L6 "5 numbers", ✓ on chip C, chime at line end.
- **sol2-rows** (parent `sol1-rows`, same visuals): L1 row 4 5 6 over 6 5 4 (title "find a rule"). L2 column sums 10, "3 × 10 = 30 = 2 × 15" as two rows. L3 rule card
  `count × (first + last) = 2 × total`. L4 `first + last = 2 × first + (count − 1)`, odd violet / even green. L5 "count = the SMALLER factor".
- **sol2-splits** (parent `sol1-splits`, its 5 lines unchanged, plus a new L3): L2 split cards 2 × 15 → 7, 8; 3 × 10 → 4, 5, 6; 5 × 6 → 1…5. L3 (new) on the cards `first = (gap + 1) ÷ 2`:
  `(15 − 2 + 1) ÷ 2 = 7`, `(10 − 3 + 1) ÷ 2 = 4`, `(6 − 5 + 1) ÷ 2 = 1`. L4 1 × 30 greyed; L5 odd factors
  collected as 1, 3, 5, 15; rule pill `runs = (odd divisors) − 1`; L6 the same odd divisors for 30.
- **sol2-halve** (new): L1 "1 run → 2 odd divisors: 1 and p". L2 "÷ 2 until odd → prime?". L3 31, 37 "prime"; 34 → 17; 38 → 19.
  L4 40 → 20 → 10 → 5 ✓; 32 → 16 → 8 → 4 → 2 → 1 "0 runs". L5 30 → 15, 33, 35, 36 → 18 → 9, 39, all greyed "not prime". L6 "5 numbers".
- **traps**: L1 A: 31 and 37 greyed out, 34, 38, 40 left. L2 B: 40 → 20 stop, ✗. L3 D: 32 = 2 × 2 × 2 × 2 × 2, "0 runs". L4 E: all 11 cells, six crossed out (30, 32, 33, 35, 36, 39).
- **variant**: card "How many numbers from 20 to 29 can be written as the sum of two or more consecutive positive integers in exactly one way?". **try2**: pause card, 5 s.
- **variant-answer**: L1 20 → 5, 22 → 11, 24 → 3. L2 26 → 13, 28 → 7, 23, 29. L3 21, 25, 27 greyed. L4 "7 numbers", chime.
- **recap**: L1 rule card. L2 "÷ 2 until odd → prime → exactly 1 run". L3 SignOff "Bye for now!".

## As built (differs from the plan above)
- **sol1-board / board2**: under the board each length gets a panel (first run, the same run slid up 1, list of totals). board2 L5 also writes the one run of each lit number (31 = 15 + 16, …).
- **sol2-splits** L1 opens with the chip "every run of 15" (until L6). **sol2-halve** L1 and L2 show the eleven numbers until the halving starts. **recap** opens with the rule card.
- **sol2-halve**: the non-primes are red with their factors (15 = 3 × 5, …), not greyed. variant-answer does the same for 21, 25, 27.
- **traps** E crosses out the six numbers; B shows 40 → 20 "stopped too soon".
- **recap** L2: chips "exactly 1 run", "÷ 2 until it's odd", "an odd prime is left". SignOff covers all of L3.
- **thumb**: every tile has an empty tally frame, plus one "?" tile.

## Traps
A 3: skipped the primes 31 and 37 · B 4: halved only once, lost 40 · D 6: 32 counted as one way (bank note) · E 11: every number, unchecked (bank note).

## Off-scale
No measured figure.

## Thumb
Hook "Spot the Loners". Tiles 30…40 with "?" and one empty tally frame. No marks, no lit cell, no sums, no 5 as a count.
