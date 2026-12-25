# Script review: 2026-12-24-ring-grid-three-colors

Blind solve agrees with correct_index, the script and the variant.

1. MUST variant-answer L4: "one hundred eight rows" has no "where from". Fix: say four times three times three times three; brief and verify.py to match.
2. NICE sol1-glue L4: "a ring is its row count" is hard to follow by ear. Fix: "to count a ring: count its rows, then take away the count for a ring one square smaller".
3. NICE sol1-climb L1: the jump from a ring of seven to a ring of three has no reason. Fix: "To reach seven, start small."
4. MUST sol1-glue L3 caption: "ring of 7!" reads as a factorial. Fix: override without "!".

## Fixed
1-4. All applied.
