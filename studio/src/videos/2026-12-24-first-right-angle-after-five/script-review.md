# Script review: 2026-12-24-first-right-angle-after-five
Blind solve by own code: 10 10/11 (B); variant 21 9/11. Agrees with the bank and the script. Every other number, rule and trap story checked: true.

1. NICE — sol1-hands L6, sol1-solve L4: "one hundred fifty plus t over two" can be heard as (150 + t)/2. Fix: a comma before "plus".
2. NICE — verify.py: the hand positions quoted in brief.md and the 7:00 lead (210, not the short way 150) were not checked. Fix: asserts.

## Fixed
1. Comma added in both lines and their caption keys (captions unchanged).
2. Asserts added; all hold.
