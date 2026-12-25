# Script review: 2026-12-24-rae-pays-exactly

Blind answer 27 (C) = bank and script; variant recoded: 17.

1. MUST sol1-quarters: counts multiples of 5 up to 135 without saying why nothing else can be paid, so solution 1 is not a full argument. Fix: add "Every coin is worth a multiple of five, so no other amounts are possible."
2. MUST brief: line numbers after the new line (27 now on L9).
3. NICE verify.py: the new line and the variant stretches were not asserted.

## Fixed
- 1: line added before "Now count by fives".
- 2: brief renumbered.
- 3: asserts added.
