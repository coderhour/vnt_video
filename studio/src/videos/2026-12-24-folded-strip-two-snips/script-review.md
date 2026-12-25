# Script review: 2026-12-24-folded-strip-two-snips

1. Blind solve: 9 (B), variant 13. Both agree.
2. MUST sol1-layers L1: "Each fold doubles the layers" is not true for this video's own variant (a letter fold triples them). Fix: "Each fold in half doubles".
3. NICE traps L7: same wording, "three folds". Fix: "three folds in half".

## Fixed

- 2: reworded; verify.py asserts 2, 4, 8 for half folds and 3 for the letter fold.
- 3: reworded.
