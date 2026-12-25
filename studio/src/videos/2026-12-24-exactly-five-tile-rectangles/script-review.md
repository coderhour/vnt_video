# Script review: 2026-12-24-exactly-five-tile-rectangles
Blind answer 36 (C), variant 12: both agree with the bank and the script.
1. MUST sol1-pairs L7: "exactly five rectangles" never says why five rows is missing from the list, though 24 got that check. Say it.
2. NICE verify.py: assert that five rows fail, that pairs flip past six rows, and the factor count of every choice.

## Fixed
1. sol1-pairs L7 now ends "Five rows won't work, so we get exactly five."; brief.md shows "5 rows ✗" there.
2. Asserts added.
