# Script review: 2026-12-24-divisors-7200-square-cube
Blind solve (every divisor of 7200): 12 squares, 2 cubes, 1 in both, 13 = choice C; variant 1600: 8 + 3 - 2 = 9. Both agree with the bank and the script.
1. NICE sol1-cubes:1 "two threes ... no group of three. So we use none" is confusing by ear (three the number, three the count; none of what?). Fix: "too few for a group. So a cube uses neither."
2. NICE asked:2 uses 2 × 2 × 2 = 8, which is the one cube choice B misses. It never says 8 divides 7200, so it is no leak of the answer.
3. NICE verify.py trap asserts compared constants. Fix: compute them from the lists.

No MUST: both solutions, all four trap stories, leaks, brief and meta checked.

## Fixed
1. line and its caption reworded.
2. left as is (keeps the parent's voice clip).
3. asserts changed.
