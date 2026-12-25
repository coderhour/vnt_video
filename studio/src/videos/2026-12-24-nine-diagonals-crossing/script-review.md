# Script review: 2026-12-24-nine-diagonals-crossing
Blind answer 15 by own interleaving count (agrees, C); variant 126 agrees.

1. NICE sol1-short L3: "three long, six short" has no where-from.
2. NICE verify.py: the corner splits 2|2 and 1|3 were spoken but not checked.

## Fixed
1. Three opposite pairs give the three long ones, the other six are short; brief updated.
2. Splits and products asserted for every diagonal.
