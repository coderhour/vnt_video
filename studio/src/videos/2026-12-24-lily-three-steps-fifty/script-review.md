# Script review: 2026-12-24-lily-three-steps-fifty
Blind solve (own brute force) agrees with the bank, the script and the variant answer.

1. MUST sol2:3-4 never says why different extras give different starts (3 x start + extra = 50 was only in the brief's header), so solution 2 is not a complete argument.
2. NICE sol2:4 "four minus three, one. Or four minus one, three." sounds like a list of numbers.
3. NICE verify.py did not check that each order equals 3 x start + its extra.

## Fixed
- 1: new line "So three times the start, plus an extra, makes fifty. A different extra means a different start."; brief.md renumbered.
- 2: "that's one", "that's three".
- 3: asserted for all six orders.
