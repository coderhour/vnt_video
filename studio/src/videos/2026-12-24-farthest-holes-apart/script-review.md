# Script review: 2026-12-24-farthest-holes-apart

1. Blind solve: 10 (D), variant 26. Both agree.
2. MUST sol2: the opposite holes are 10 apart, but nothing says why no other pair is farther, and the question asks for the greatest distance. Fix: one line after L5.

## Fixed

- 2: new sol2 L6 ("Any other pair is closer: ..."); verify.py asserts it for the question and the variant; brief sol2 L6-L7 updated.
