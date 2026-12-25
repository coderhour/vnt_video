# Script review: 2026-12-24-eighty-four-n-cube
Blind solve (own code) agrees with correct_index, the script and the variant.

1. MUST sol2 L6: doubling the odd divisors gives ALL even ones only because n has exactly one 2; the reason was missing.
2. NICE verify.py: that step and 42 as the smallest number with 2, 3 and 7 were not computed.

## Fixed
1. Reason added, "Eighteen in all!" split into its own line (43 lines); brief sol2 L6-L8 renumbered.
2. Asserts added.
