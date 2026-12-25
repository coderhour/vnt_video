# Script review: 2026-12-24-ada-coins-in-bag
Blind answer 10 (C), variant 12: both agree with the script and the bank (own code, every mix of coins).
1. MUST sol1-plus1 L2: "every other grab of this size" can be heard as "every second grab". It is the line that proves the answer. Fix: "no grab of this size can be worth less".
2. NICE verify.py: that claim and the trap lines not checked. Fix: asserts.

## Fixed
1. Line reworded.
2. Asserts added.
