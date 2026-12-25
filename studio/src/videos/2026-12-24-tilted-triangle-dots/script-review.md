# Script review: 2026-12-24-tilted-triangle-dots
Blind answer: 45, choice C (agrees with the bank, script and verify.py). Variant re-coded: 19 (agrees).

1. NICE sol2-edge:1: "share no factor" is not exactly true (1 is one). "No factor above one".
2. NICE variant-answer:1: "Cut off twelve, nine and six" has no "where from". Name the three corner triangles.
3. NICE brief asked:1: showing (1, 3) on the left edge before the pause gives away the edge dots behind traps 46 and 47.

## Fixed
1. Reworded, gcd assert added in verify.py.
2. Reworded.
3. Brief now shows the example on a loose segment beside the triangle.
