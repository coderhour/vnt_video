# Script review: 2026-12-24-one-third-corners

Blind answer 60 = bank answer; variant 45 recomputed from the spoken wording. Every number, Z pair, trap and off-scale coordinate checked.

1. NICE · variant-answer L4 · 26 has no "where from" (the 104 is never said). Fix: two lines, 180 minus 76 is 104, then a fourth of each.
2. NICE · brief Thumb · "Third + Third = ?" gives away the key step and reads as 2/3. Fix: "How Wide at P?".
3. NICE · verify.py · the spoken variant's numbers and the brief's coordinates were not checked against the solved ones. Fix: assert both.

## Fixed
1. variant-answer L4 split into L4 and L5, brief updated, 104 added to verify.py.
2. Thumb hook changed.
3. Asserts added.
