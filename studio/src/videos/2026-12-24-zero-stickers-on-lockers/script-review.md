# Script review: 2026-12-24-zero-stickers-on-lockers

Blind answer agrees: 91 (D); variant 65.

1. NICE verify.py, trap C: `ans - 1 == 90` only compares constants. Fix: count the zeros with 500 giving just one.

## Fixed

1. verify.py now counts the zeros of 1 to 499 plus one for 500.
