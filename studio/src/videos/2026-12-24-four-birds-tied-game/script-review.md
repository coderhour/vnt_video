# Script review: 2026-12-24-four-birds-tied-game
Blind solve (own brute force) agrees with the bank, the script and the variant answer.

1. NICE sol1-total:4 caption "is 17. 1 point" can be read as 17.1: write "One point".
2. NICE sol2:3 "But then the Owls would have a tie" can be heard as following from "one win": say which case.
3. NICE traps:1 "five points" with no where-from: five MORE points, after the tie.
4. NICE traps:2 "three points" does not say whose: the Jays'.
5. NICE traps:3 "mixed up the lists": no two lists were named; name the scores that wins alone can make.

## Fixed
- 1: caption override.
- 2: "But three ties would include the Owls."
- 3: "five more from two games"; asserted in verify.py.
- 4: "the Jays' three points".
- 5: "picked the two scores wins alone can make".
