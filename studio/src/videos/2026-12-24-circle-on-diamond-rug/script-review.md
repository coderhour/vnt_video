# Script review: 2026-12-24-circle-on-diamond-rug

Blind solve (own code, before opening the script): agrees with the bank and the script; variant agrees too.

1. NICE sol2 L1: "fills half of a thirty by forty box" has no reason here. Use the quarter triangle already on screen: 150 each, four make 600.
2. NICE verify.py: the slide's rectangle and the 150 were not asserted. Add them.
3. Checked, no change: "Any circle on the rug has to fit between two opposite sides" plus "ours already fills that gap" is a complete maximality argument (grid search agrees).

## Fixed
1. sol2 L1 uses four quarters of 150; brief sol2 L1 matches.
2. verify.py derives the 150 and the slid rectangle.
3. no change needed.
