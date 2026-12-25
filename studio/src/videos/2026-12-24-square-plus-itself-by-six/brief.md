# Build brief: 2026-12-24-square-plus-itself-by-six

AMC 8-style, `amc_practice_amc8_mock_test_template:c2-093`. Answer **66, choice C** (index 2). Variant answer **32**.
NEAR `2026-12-21-two-power-plus-n` (same wording, different maths: that one is last digits). New drawing: a dot square plus one row, and neighbor pairs.
No bank figure.

Prompt (verbatim): "For how many whole numbers \(n\) from \(1\) to \(100\) is \(n^2 + n\) a multiple of \(6\)?"
Choices A-E: 33, 50, 66, 67, 100.

## Colors and shared rules
n = violet #7b61ff; the next number = amber #f59e0b; multiples of 3 = green #0cc281; correct = green #21c45d; traps = red #ef4343. Badge "AMC 8-style · Level 4". Numbers >= 48 px, one equation per row, no chained "=".
Nothing here is a length or an angle, so there is no scale risk. No "mod", "lcm" or "≡" on screen: write "smallest common multiple".
Reveal lines: chime at the END of the line. Lines are 1-based inside each scene.

## Must not show early
- Before try1 ends: only the tests for 5 and 4 as sums (25 + 5, 16 + 4). No factored form, no "neighbors", no 2 × 3.
- Before sol1-tests L7: 66, a tick on C. L6 shows 33 + 33 without a result.
- Before variant-answer L5: 32.

## Key visual: number line 1-100 with pairs
A strip n, n + 1. Every third number is a green post. A pair passes when one of its two numbers sits on a post.

## Scenes
- intro: a square of dots grows one extra row; six empty trays. Don't make the dots countable.
- question: L1 card + chips in. L2 mark "1 to 100". L3 mark n² + n, "multiple of 6". L4 pulse chips.
- asked: L1 `25 + 5 = 30`, `30 = 6 × 5`, tick. L2 `16 + 4 = 20`, cross.
- try1: pause card, 5 s, question visible.
- sol1-pair: L1 5 × 5 dots plus a row of 5 (amber row). L2 "n × (n + 1)", then `5 × 6 = 30`. L3 `6 = 2 × 3`, two test boxes "÷ 2", "÷ 3". L4 "both pass → multiple of 6".
- sol1-tests: L1 box "÷ 2" ticks for every pair. L2 box "÷ 3" opens, green posts at 3, 6, 9. L3 group 1: 3, 6, ..., 99, `3 × 33 = 99`, tag 33. L4 group 2: 2, 5, 8, ..., 98. L5 each links to the post after it, tag 33.
  L6 33 + 33. L7 "66 numbers", C ticks.
- sol2: L1 "count the misses". L2 pair 4, 5 between posts 3 and 6. L3 1, 4, 7, ..., 100 red. L4 `100 − 1 = 99`, 33 steps, 34 numbers. L5 `100 − 34 = 66`.
- traps: one card per choice, others dimmed.
- variant: card "n² + n, n from 1 to 80, multiple of 10". No choices. try2: pause over it.
- variant-answer: L1 n × (n + 1), `10 = 2 × 5`. L2 box "÷ 5". L3 endings 0, 5 and 4, 9. L4 one row of ten with four lit, 8 rows, 8 × 4. L5 "32 numbers".
- recap: L1 n × (n + 1). L2 6 → 2 and 3. L3 SignOff "See you soon!".

## Traps
- A 33: only multiples of 3; 5 works too. D 67: 33 + 34, the remainder-1 group in place of remainder 2 (bank note); 4 gives 20.
- E 100: only checks even (bank note); 20 is even. B 50: only the even n; 5 works, 4 fails. No bank story, worded "what you'd get if".

## Thumb
Hook "Does Six Fit?" Figure: a dot square with one extra row in amber, "÷ 6 ?" badge. No 66, 33 or 34, no n × (n + 1).
