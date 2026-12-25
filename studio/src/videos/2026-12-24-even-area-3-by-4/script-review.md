# Script review
Blind solve (own code, before opening the script): 36 = choice C, agrees. Variant 2 × 5: 45 − 18 = 27, agrees. Every number, trap and coordinate checked.

1. MUST, captions of sol1-cases L1 and variant-answer L4: "width 4 has 1. 4 even widths" and "is 3. 15 times 3" read as 1.4 and 3.15. Fix: number word in the override (also "3 ways. 6 heights").
2. MUST, traps L3 (30): "needs both sides odd, so it's rarer" is not a valid reason (most widths and heights here are odd). Fix: state the count, 24 of the 60 are odd.
3. NICE, variant-answer L1: nine odd widths had no "where from". Fix: "Three blue times three orange".
4. NICE, traps L4 (40): "six times four, twenty-four" sounds like a list. Fix: "twenty-four: six times four".
5. NICE, verify.py: no assert for the new trap wording. brief.md trap B: parity table no longer matches.

## Fixed
1. Overrides changed.
2. Line rewritten.
3. Line and caption rewritten.
4. Line rewritten.
5. Assert added; brief shows "24 of 60 are odd".
