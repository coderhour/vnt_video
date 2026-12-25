# Script review: 2026-12-24-ab-times-b-cab
Blind solve (own code) agrees with the bank, the script and the variant.

1. MUST traps L4: "450 would need another value: 325" is not strictly true (other sums make 450); give it as a slip.
2. NICE verify.py: the first two traps and the take-one-copy-away step were not checked.

## Fixed
1. Reworded as "what you'd get if you added 325, not 375"; brief trap updated.
2. Asserts added.
