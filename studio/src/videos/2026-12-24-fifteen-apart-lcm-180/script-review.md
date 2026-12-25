# Script review: 2026-12-24-fifteen-apart-lcm-180

Blind solve (own code) agrees with the bank, the script and the variant answer.

1. MUST sol1-check L3: 120 and 180 appear with no reason (they are the multiples of 60). Fix: "Count by sixties".
2. MUST sol2: each "gap" and "product" in the tries has no "where from". Fix: one line before the tries, gap = 15 over g, x times y = 180 over g.

## Fixed

- 1: line reworded; verify.py derives the multiples of 60.
- 2: new sol2 L4; brief line numbers moved on by one.
