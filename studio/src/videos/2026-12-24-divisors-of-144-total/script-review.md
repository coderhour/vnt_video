# Script review

1. NICE sol2 L4: the list never says why it is complete. Compare the count with the grid.
2. NICE verify.py: the six 12s of the 6 × 6 table (brief) and the variant grid rows were not checked.
3. NICE recap L3: a flat grid needs exactly two different primes, so "a number you like" can fail (30). Name one that works.

## Fixed
- sol2 L4 adds "That's fifteen divisors, just like the grid."; brief tag added
- asserts added
- recap L3 now says fifty (2 × 25)
