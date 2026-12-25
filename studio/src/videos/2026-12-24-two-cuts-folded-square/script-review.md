# Script review: 2026-12-24-two-cuts-folded-square
Blind answer and variant answer agree with the script.

1. MUST, verify.py traps: bare constants. Fix: derive from the unfolded part counts; also check which folds each part touches, the four V shapes and the eight frame cuts.
2. NICE, variant L1: doesn't say the cuts are straight. Fix: "two straight cuts".
3. NICE, brief.md: OE and OK dashed from the start gives away "these are folds" before sol2. Fix: solid until sol2 L2.

## Fixed
1. Asserts added.
2. Line reworded, caption updated.
3. Fixed in brief.md.
