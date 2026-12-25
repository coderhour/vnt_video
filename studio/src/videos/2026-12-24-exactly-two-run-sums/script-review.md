# Script review: 2026-12-24-exactly-two-run-sums
Blind answer 6 (D), variant 8: both agree with the script. Every rule, count and trap was checked line by line; every trap done as spoken gives its own choice.

1. MUST sol2-middle: solution 2 shows that each odd divisor gives a run, but never that every run comes from one, so there could be more runs. Fix: a line on runs with no middle number (stretch them down through zero).
2. NICE sol2-middle: "Two runs? That's a prime and its square." doesn't say what the prime and square are. Fix: say they are the odd divisors bigger than one.

## Fixed
1. New line sol2-middle:4 with caption; verify.py asserts the reverse match for n up to 300; brief lines renumbered.
2. sol2-middle:5 reworded with caption; verify.py asserts it for all six numbers.
