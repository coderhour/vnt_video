# Script review: 2026-12-24-nine-rows-of-ones
Blind answer agrees with correct_index, the script and the variant.

1. NICE sol1-count L2: "a one for each odd number of digits" is hard to follow by ear, and why the remainders may be added is not said. Fix: say the pairs are all elevens, so only the leftover ones are added.
2. NICE verify.py: nothing checked that each spoken "Choice X, number" is under its own letter. Fix: derive it from the choices.

## Fixed
1. sol1-count L2 now: "The pairs are all multiples of eleven, so just add up the leftover ones. N leaves…"
2. verify.py checks every trap letter against the choices.
