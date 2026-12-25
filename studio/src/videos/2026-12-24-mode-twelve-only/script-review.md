# Script review: 2026-12-24-mode-twelve-only
Blind solve (own enumeration of all lists): 31, agrees with the bank and the script. Variant from its spoken wording: 48, agrees.
Every spoken number, rule, trap story, caption, brief label and the meta text checked.

1. NICE sol2 L3: "Use the same small numbers" leans on solution 1 without saying why low numbers belong here. Fix: "Go as low as the rules allow: one, two and three are…".
2. NICE verify.py: the balance rule (below = above) and "as low as the rules allow" were not recomputed over all lists. Fix: two asserts.

## Fixed
1. sol2 L3 reworded.
2. Both asserts added, pass.
