# Script review: 2026-12-24-aba-plus-bab-1221
Blind solve (own code) agrees with the bank, the script and the variant.

1. NICE verify.py: the identity ABA + BAB = 111 × (A + B) and the 7/7 clash were not checked. Every spoken line is correct; no MUST.

## Fixed
1. Asserts added; narration unchanged.
