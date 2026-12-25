# Script review: 2026-12-24-hidden-digits-by-twelve

Blind solve: 10 (D), agrees. Variant 6, agrees.

1. MUST sol1-tests L3: it said where to look (last two digits, digit sum) but never what must be true, so "the sum is nine plus A, so A is zero, three, six or nine" had no reason. State both tests in full.

## Fixed

1. L3 split into two lines that state the tests; brief updated (scene has 4 lines); verify.py checks both rules on every four-digit number.
