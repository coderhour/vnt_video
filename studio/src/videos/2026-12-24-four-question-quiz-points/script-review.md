# Script review: 2026-12-24-four-question-quiz-points

Blind answer: 44 (C), agrees. Variant 12, agrees.
1. MUST, variant-answer:2. "has three, and three, three, two has three" cannot be followed by ear: the counts run into the pattern.
2. NICE, variant-answer:1. "With no fours, it's three, three, two" gives no reason that nothing else fits.
3. NICE, verify.py. The new variant steps need asserts.

## Fixed

1. Line reworded: the two patterns with a pair have three orders each.
2. Split in two lines, with the reason (three 3s make 9, take one off); brief line numbers moved.
3. Asserts added.
