# Script review: 2026-12-24-bare-ties-one-face
Blind solve (own code): 512 (E), variant 2744. Agrees with the bank and the script.

1. MUST, sol2: ended on "Both are 216. A tie!", and 216 is wrong choice C; the answer was never restated. Add a closing line with edge 8 and 512.
2. NICE, sol1 L4: "one inside length wide, and one tall" is heard as 1 tall. Name the square's edge instead.

## Fixed
1. sol2 L6 added (tip card is now L7); verify.py and brief.md updated.
2. sol1 L4 reworded, its captions override removed.
