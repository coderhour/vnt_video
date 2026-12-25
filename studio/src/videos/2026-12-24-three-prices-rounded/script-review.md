# Script review: 2026-12-24-three-prices-rounded
Blind solve (own code): $13.47 (C), agrees with the bank and the script. Variant recomputed from its spoken wording: $32.45, agrees.

1. NICE verify.py: the sol2 claim "at least one price is 83 / 50 cents or more above" was spoken but not computed. Fix: brute-force the smallest possible maximum share.

## Fixed
1. verify.py now computes the smallest possible maximum share (83, 50, 49) and checks both spoken claims.
