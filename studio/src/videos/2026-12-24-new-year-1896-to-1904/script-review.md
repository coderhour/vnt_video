# Script review
Blind answer Friday (C): agrees. Variant recomputed: Thursday, agrees. All other lines, traps and brief values checked.

1. MUST traps:2: "also counted the leap day in 1904" gives Sunday only if 1900 is counted too; alone (8 + 1 + 1 = 10) it gives Saturday. Name both years.

## Fixed
1. traps:2 now says leap days in both 1900 and 1904 (11 moves, Sunday). verify.py checks the line.
