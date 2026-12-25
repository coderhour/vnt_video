# Script review: 2026-12-24-same-shape-two-boxes

Blind answer agrees: 160 (C), variant 56. Every line, trap and brief coordinate checked.

1. MUST · sol2 L6: guessing one box (3 by 3 by 6) proves nothing about other boxes with volume 54 and surface 90, and such boxes exist (non-whole edges). Fix: say other boxes fit and why they give the same answer.
2. NICE · sol2 L0: the tip on when to use this way. Fix: moved into L0 ("with small numbers"); brief L6 updated, verify.py ties both to its checks.

## Fixed
1. say other boxes fit and why they give the same answer.
2. moved into L0 ("with small numbers"); brief L6 updated, verify.py ties both to its checks.
