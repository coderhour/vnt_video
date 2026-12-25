# Script review: 2026-12-24-distinct-digits-total-nine

Blind solve (own brute force) agrees with the bank, the script and the variant.

1. MUST variant-answer:3: only raising the two is ruled out, so "just two sets fit" is not fully argued. Raising the one must be ruled out too.
2. NICE verify.py: assert that every set without both 1 and 2 adds to at least 13.

## Fixed

- variant-answer:3 covers the one and the two; brief line updated.
- verify.py assert added.
