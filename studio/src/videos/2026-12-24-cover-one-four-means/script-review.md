# Script review: 2026-12-24-cover-one-four-means

Blind solve (own code): 24 (D), numbers 3, 15, 18, 24; variant 2. Agrees with the bank, the script and the variant.
Every other spoken number, rule, trap letter and caption checked: correct. No answer leaks; hook, title and variant differ from the siblings.

1. MUST · sol2 L6: "the other three are the largest three times, minus six…" is unclear and never says the three are ADDED. Fix: "add up to three times the largest, minus six, nine and twenty-one"; verify.py asserts it.
2. NICE · sol1-find L4: "sixty minus forty-two, eighteen, sixty minus…" is a run of numbers that is hard to follow by ear. Fix: say only the action and the three results; the rows stay on screen.

## Fixed
1. Done: "add up to three times the largest, minus six, nine and twenty-one"; verify.py asserts it.
2. Done: say only the action and the three results; the rows stay on screen.
