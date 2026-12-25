# Build brief: 2026-12-24-minus-every-third

Question `amc_practice_amc8_arithmetic_template:c1-048` (AMC 8, level 4). NEAR: no parent scenes reused.
Answer **1684 = B (index 1)**. Variant answer **380 (1 to 40, multiples of 4 negative)**. `narration.json` and `verify.py` are the contract.
Lines are 0-based (L0 = first line of the scene). Stage above y ≈ 860, maths ≥ 48 px, badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals. The bank has no figure.

Prompt (verbatim): "In the sum \(1 + 2 - 3 + 4 + 5 - 6 + 7 + 8 - 9 + \cdots + 97 + 98 - 99 + 100\), every multiple of \(3\) has a minus sign and every other number has a plus sign. What is the sum?"
Choices: A 1584, B 1684, C 1784, D 3367, E 5050

## Key visuals (new)
Sign strip: number tiles 1, 2, 3, … with + tiles green #0cc281 and − tiles red #ef4343 (every third). Total meter: a vertical bar whose height is the running result.

## Scenes
- **intro**: strip `1 + 2 - 3 + 4 + 5 - 6`, the minus tiles flip to red.
- **question**: L1 full sum `1 + 2 - 3 + 4 + 5 - 6 + \cdots + 97 + 98 - 99 + 100`. L2 multiples of 3 ringed red. L3 "= ?". L4 choices one by one.
- **asked**: L0 zoom on `- 99 + 100`. L1 the sign row pulses: + + −, + + −.
- **try1**: pause card, question and choices visible.
- **sol1-plus**: L0 all signs turn +. L1 arcs pair 1 with 100, 2 with 99; `50 \times 101 = 5050`.
- **sol1-flip**: L0 tile +3 ringed. L1 number line from +3 to −3, arrow "down 6 = 2 × 3". L2 "take away twice": step "remove", step "subtract".
- **sol1-threes**: L0 `3 \times 1, 3 \times 2, \ldots, 3 \times 33`. L1 dots 1 to 33 with 17 lit in the middle, `33 \times 17 = 561`. L2 `3 \times 561 = 1683`.
- **sol1-answer**: L0 `2 \times 1683 = 3366`, `5050 - 3366 = ?`. L1 1684. L2 badge B.
- **sol2-groups**: L1 three group boxes with results 0, 3, 6. L2 inside a box: +3, +3, −3, net +3. L3 last box, 96.
- **sol2-add**: L0 33 bars climbing 0 to 96, average line at 48. L1 `33 \times 48 = 1584`, then the lone `+ 100` tile. L2 `1584 + 100 = 1684`. L3 "short repeating signs → group".
- **traps** (red cards): L0 E all signs +. L1 D `5050 - 1683 = 3367`. L2 "erased" against "subtracted" on tile 3. L3 A `1584`, the +100 tile missing. L4 C `1584 + 100 + 100`.
- **variant / try2**: `1 + 2 + 3 - 4 + 5 + 6 + 7 - 8 + \cdots - 40`. **variant-answer**: L0 arcs pair 1 with 40, `20 \times 41 = 820`. L1 `4 \times 1, \ldots, 4 \times 10`. L2 `1 + \cdots + 10 = 55`, `4 \times 55 = 220`. L3 `820 - 440 = ?`. L4 380.
- **recap**: L0 all plus, then the red tiles flip. L1 "flip = take away twice". L2 SignOff "See you next time!".

## Not on screen early
1684 (except in the choices) before sol1-answer L1; 5050 as a total before sol1-plus L1; 380 before variant-answer L4.

## Traps in one line each
A 1584 leaves out the last 100 · C 1784 adds it twice · D 3367 takes the multiples of 3 away once · E 5050 has every sign +.

## Thumb
Hook **"+ + − Forever?"**. Figure: `1 + 2 - 3 + 4 + 5 - 6 \ldots` with red minus tiles. No total.
