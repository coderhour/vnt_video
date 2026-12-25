# Script review: 2026-12-24-nine-pegs-on-triangle
Blind answer agrees with the bank, the script and the variant (own code).

1. MUST sol2 L7: "they end one side" is garbled when heard, and "one of four on the other sides" forgets that the third big corner is there too; "three times four" has no where-from. Fix: split in two lines: "in-between dot from the other two sides: four choices", "Three pairs of big corners, times four"; brief line numbers moved.
2. NICE question L2, traps L3: captions over 95 characters. Fix: shortened both.
3. NICE verify.py: the four flat groups per side and the three corner pairs were only counted. Fix: derive the skipping groups and the pairs.

## Fixed
1. Done: split in two lines: "in-between dot from the other two sides: four choices", "Three pairs of big corners, times four"; brief line numbers moved.
2. Done: shortened both.
3. Done: derive the skipping groups and the pairs.
