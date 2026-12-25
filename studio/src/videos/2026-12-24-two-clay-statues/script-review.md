# Script review: 2026-12-24-two-clay-statues

Blind solve (own code) agrees with the bank and the script; variant coded from its spoken wording also agrees.
Ratio 5/2, 125/8, 1000, the tiny model and all four trap stories checked.

1. **NICE** sol2:0-1 "twice as tall as the tiny one" and "five times as tall" have no where-from: the tiny model's height is never given.
2. **NICE** verify.py does not check the spoken numbers of Solution 2 and the variant.

## Fixed
1. sol2:0 now gives its height, 1 cm for the same imagined statue (A is 2 cm, B is 5 cm).
2. says added.
- NICE: one caption was over 95 characters; the line is trimmed.
