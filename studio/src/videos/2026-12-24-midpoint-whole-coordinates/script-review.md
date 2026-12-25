# Script review: c2-581. Blind: 24/120 = 1/5 (B), variant 8/36 = 2/9. Both agree.

1. NICE traps L9: "one over six of fifteen" is hard to follow by ear. Fix: "one sixth of fifteen".
2. NICE verify.py: trap D only compared constants. Fix: count the first dot's own color with the dot itself included.

## Fixed

1. Traps L9: not applied. "One over six" is the house form for spoken fractions (writer.md), so the line stays as written.
2. verify.py computes 4/15 from the grid.
