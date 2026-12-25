# Script review: 2026-12-24-ant-floor-then-wall
Blind solve (own code, before opening the script) agrees with the bank, the script and the variant.

1. **MUST** variant L1: "eight farther along the wall" has no starting point when heard (farther than what?). Fix: measure from Q to R, as in the question.
2. **NICE** sol1-triangle L1: "straight away from the ant" is fuzzy (and "straight away" also means "at once"). Fix: "straight toward the wall".
3. **NICE** verify.py: never checked that the path of choice E is longer than the shortest. Fix: assert it.

## Fixed
1. variant L1 now names Q and R; brief shows the letters.
2. line reworded.
3. assert added.
