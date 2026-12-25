# Script review: 2026-12-24-stamps-5-7-impossible

Blind answer 12 (C) = bank and script; variant recoded: 7.

1. MUST sol1-mark L3: "Start from one seven and keep adding fives. We hit seventeen, ..." never marks 7 itself and sounds like the first hit is 17, skipping 7 + 5. Fix: "Seven works too. Keep adding fives, and we pass seventeen, ...". The skipped cell (12) is still marked on screen; it is not spoken because it equals the answer.
2. NICE verify.py: "five in a row" and the spoken solution 2 list and sum were not derived. Fix: assert.

## Fixed
- 1: line and its caption reworded.
- 2: asserts added.
