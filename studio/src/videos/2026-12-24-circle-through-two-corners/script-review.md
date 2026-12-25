# Script review: 2026-12-24-circle-through-two-corners

Blind solve: 25π (choice C), agrees with bank and script. Variant coded on its own: 169π, agrees.

1. NICE sol1-test L5: "any higher" ruled out only heights above 3, not those between 0 and 3. Say what happens over the whole climb.
2. NICE verify.py: no assert for that claim.

## Fixed
- 1: line changed
- 2: assert added
