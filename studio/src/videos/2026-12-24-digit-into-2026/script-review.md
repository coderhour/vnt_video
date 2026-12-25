# Script review: digit-into-2026

Blind solve (own code, before opening the script): 4 (C): 92026, 26026, 20526, 20262; variant 3. (The variant was solved separately, from its spoken wording.) Agrees with the bank, the script and the variant.

1. MUST sol1-rule L3: the rule was given one way only ("if they tie ... divisible"), but the solution excludes digits with the other direction.
2. MUST sol2 L5: "the same steps" is untrue: before the 0 and before the 6 a step LOWERS the leftover by one.
3. NICE variant-answer L5: never said why each place gives only one digit.
4. NICE meta title: "Add a Digit to 2026" sounds like a sum.
5. NICE 49 lines, over the 46 guide (lint accepts it): five places need their own lines; left.

## Fixed
- 1: "Divisible by eleven means they tie, or differ by a multiple of eleven"; verify.py checks the rule both ways.
- 2: "each step moves the leftover up or down by one"; brief sol2 and verify.py (step size in each place) updated.
- 3: "At most one digit a place" added.
- 4: title is now "Fit a Digit into 2026: Divisible by 11? | AMC 8 Divisibility".
- 5: left open (49 lines).
