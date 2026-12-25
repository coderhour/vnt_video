# Script review: 2026-12-24-three-nested-bars

1. Blind answer 8 (D) and variant 7 agree with bank, script and verify.py.
2. MUST sol1-inner L1: "not zero, so two numbers" is not an exact rule (a negative size fits none). Fix: "above zero".
3. NICE 47 lines, one over the target. Fix: merge sol2 L6 and L7.

## Fixed
- sol1-inner L1 reworded; verify.py asserts every size is above zero.
- sol2 L6 + L7 merged (46 lines); brief line numbers updated.
