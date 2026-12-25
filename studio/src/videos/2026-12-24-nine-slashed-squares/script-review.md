# Script review: 2026-12-24-nine-slashed-squares
Blind solve (own brute force on the figure): 28 (D); variant 22. Agrees with the bank and the script.

1. MUST, sol2 L2-3: only grid points are used as ends of a slanted side, without saying that every triangle corner is a grid point (verify.py checks it).
2. NICE, brief: the variant grid had no coordinates.

## Fixed
1. sol2 L2 now says every corner sits on a grid point.
2. Added: 170 px squares, x 160 to 840, y 330 to 670.
