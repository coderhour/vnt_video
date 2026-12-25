# Script review: 2026-12-24-six-flags-in-a-row

Blind solve (own brute force): 30 (C), agrees with the bank and the script. Variant recomputed: 84, agrees.

1. **MUST** sol2-fix L5: "Three glued flags make six rows" is wrong as heard (three PAIRS are glued) and the 6 has no source. Fix: "Three glued pairs make three times two times one, six rows".
2. **NICE** brief sol2-fix L3: 24 has no visible source. Fix: draw 4×3×2×1 = 24.

## Fixed
1. Done, sol2-fix L5: "Three glued pairs make three times two times one, six rows".
2. Done, brief sol2-fix L3: draw 4×3×2×1 = 24.
