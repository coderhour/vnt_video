# Script review: 2026-12-24-exactly-five-end-zeros

Blind solve agrees with the bank, the script and the variant.

1. MUST sol2 L5: solution 2 only shows 24! → 25!; it never says why no other n could have 5 zeros. Fix: ending zeros never go away, so 4 → 6 settles it.

## Fixed
1. Line changed; verify.py checks it (counts never fall for n up to 400).
