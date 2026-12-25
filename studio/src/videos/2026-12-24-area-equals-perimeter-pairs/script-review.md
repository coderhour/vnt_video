# Script review: 2026-12-24-area-equals-perimeter-pairs

1. Blind answer 3 (C) and variant 5 agree with bank, script and verify.py.
2. MUST sol1-pairs L1–L3: one negative factor was never ruled out. Fix: same sign first, then both negative fails.
3. MUST traps L3: "doubled both" does not say both what. Fix: "doubled those two" (the two pairs of choice B).
4. NICE sol1-factor L2: the product comes from nowhere. Fix: point to the two minus twos.
5. NICE 47 lines, one over the target. Fix: merge "That makes…" into the line before.

## Fixed
- sol1-pairs L1–L3 reworded; verify.py checks the largest both-negative product.
- traps L3 reworded.
- sol1-factor L2 reworded.
- variant-answer L3 + L4 merged (46 lines); brief line numbers updated.
