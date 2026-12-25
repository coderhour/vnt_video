# Script review: 2026-12-24-every-third-stop-sum

Blind answer agrees with the bank and the script; variant recomputed from its spoken wording.

1. **MUST** recap L1: "add the starting term" sounds like adding 15 to the count. Fix: "add one for the starting term".
2. **MUST** variant-answer L0 to L2: 28 was called next "because four jumps make twenty" (no reason), and nothing said why the list stops at 188. Fix: test 13, 18, 23, 28 one by one; say that one more jump passes two hundred; show 8 + 188.
3. **NICE** sol1-count L0: forty jumps came from nowhere. Fix: start from the 485 between 15 and 500.
4. **NICE** sol1-find L2: caption "a multiple of 3, 4 more is not" reads as a list. Fix: reworded with "adding".

## Fixed
1. done, brief formula in brackets.
2. rewritten (one line more), brief indices and reveal line updated, asserts added.
3. done, brief and assert too.
4. done.
