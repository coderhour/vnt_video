# Script review: 2026-12-24-twelve-degree-corner-slices
Blind solve (own code, before opening the files): 15 (B); variant 9. Agrees with correct_index, the script and the variant.

1. MUST sol1 L3: "always two fewer than the sides" is claimed from two examples, with no reason. Fix: the line now says each side that does not touch the corner makes one triangle; verify.py counts those sides, brief shows it.

## Fixed
1. the line now says each side that does not touch the corner makes one triangle; verify.py counts those sides, brief shows it.
