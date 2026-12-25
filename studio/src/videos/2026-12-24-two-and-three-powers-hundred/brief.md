# Build brief: 2026-12-24-two-and-three-powers-hundred

AMC 8-style, `amc_practice_amc8_mixed_template:c1-336`. Answer **50, choice C** (index 2). Variant answer **18**.
NEAR `2026-12-14-two-power-tests` (remainder tables, pair clock) and `2026-12-21-two-power-plus-n` (loop wheel, 1-100 grid). Row 888 of this batch asks the same with n up to 60. Here: two last-digit wheels side by side feeding a yes/no strip.
No bank figure.

Prompt (verbatim): "For how many positive integers \(n\) from \(1\) to \(100\) is \(2^n + 3^n\) a multiple of \(5\)?"
Choices A-E: 20, 25, 50, 51, 75.

## Colors and shared rules
Powers of 2 = violet #7b61ff; powers of 3 = amber #f59e0b; powers of 4 (variant) = blue #3c83f6; correct = green #21c45d; traps = red #ef4343. Badge "AMC 8-style · Level 4". Numbers >= 48 px, one equation per row, no chained "=".
Nothing here is a length or an angle, so there is no scale risk. No "mod", "lcm" or "≡" on screen: write "smallest common multiple".
Reveal lines: chime at the END of the line. Lines are 1-based inside each scene.

## Must not show early
- Before try1 ends: only the n = 1 example. No "ends in 0 or 5", no loops, no second example, no "odd".
- Before sol1-add L8: 50, a tick on C. L7 shows "half are odd" without a number.
- Before variant-answer L6: 18. The variant card shows no n that works.

## Key visual: two last-digit wheels
Left wheel 2, 4, 8, 6; right wheel 3, 9, 7, 1; both step together. Under them a strip "step 1 2 3 4" with the sums 5, 13, 15, 7 and yes / no / yes / no.

## Scenes
- intro: two tall stacks of glowing tiles "2 × 2 × 2 ..." and "3 × 3 × 3 ..." slide together over five trays. No numbers for n.
- question: L1 card + chips in. L2 mark "1 to 100". L3 mark 2^n + 3^n and "multiple of 5". L4 pulse chips.
- asked: L1 2^n = 2 × ... × 2 (n twos), 3^n the same. L2 n = 1: `2 + 3 = 5`, yes.
- try1: pause card, 5 s, question visible.
- sol1-loops: L2 "ends in 0 or 5". L3 2, 4, 8, 16, 32 with last digits lit, fly onto the left wheel. L4 the arrow closes the loop. L5 3, 9, 27, 81, 243, right wheel.
- sol1-add: L1 both wheels at slot 1. L2 `2 + 3 = 5` yes. L3 `4 + 9 = 13` no. L4 `8 + 7 = 15` yes. L5 `6 + 1 = 7` no. L6 the strip repeats, odd n green. L7 1-100, odd / even alternate. L8 "50 values", C ticks.
- sol2: L1 card "n → n + 2". L2 2^n × 4, 3^n × 9. L3 split 9 = 4 + 5: new = 4 × old + 5 × 3^n. L4 the 5 × 3^n block gets a "multiple of 5" tag. L5 "new yes ⇔ old yes" (write "exactly when").
  L6 hop 1, 3, 5, ... green. L7 `4 + 9 = 13`; hop 2, 4, 6, ... grey.
- traps: one card per choice, others dimmed.
- variant: card "2^n + 4^n, n from 1 to 70, multiple of 5". No choices. try2: pause over it.
- variant-answer: L1 wheels 2, 4, 8, 6 and 4, 6, 4, 6. L2 sums end in 6, 0, 2, 2. L3 2, 6, 10, ... L4 `17 × 4 = 68`, 17. L5 69 no, 70 yes, 17 + 1. L6 "18 values".
- recap: L1 one loop, then count. L2 the range's end. L3 SignOff "I'll see you next time!".

## Traps
- B 25: only n = 1, 5, 9, ... (bank note). D 51: odd numbers up to 101 (bank note). A 20: multiples of 5 up to 100, but 3 works and 10 doesn't.
- E 75: three yes steps in every four; no natural slip, there are only two.

## Thumb
Hook "Split by Five?" Figure: big `2^n + 3^n` (violet, amber) over five empty trays. No 50, no "odd", no wheel.
