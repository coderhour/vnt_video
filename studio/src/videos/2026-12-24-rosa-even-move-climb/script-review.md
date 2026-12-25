# Script review: 2026-12-24-rosa-even-move-climb

Blind answer agrees with the bank, the script and verify.py; variant recomputed from its spoken wording: agrees.

1. MUST asked L1: the caption reads "2, 2, 1, one, one". Fix: captions override.
2. MUST sol2 L6-L8: the odd counts 4 and 6 appear with "keep adding", steps 3 and 4 are never spoken, so the sum cannot be followed by ear. Fix: say every step.
3. NICE sol1-cases L4, variant-answer L6: captions mix words and digits ("zero, 1, 2", "One plus one plus 15").

## Fixed
- 1. Override "2, 2, 1, 1, 1".
- 2. L6 and L7 give both counts for steps 1 to 6, L8 says which two counts are added; verify.py derives all six; brief updated.
- 3. Captions overrides, all digits.
