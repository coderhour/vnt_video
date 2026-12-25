# Script review: 2026-12-24-girls-between-43-44
Blind answer agrees with the bank. Every spoken number and rule checked.

1. **MUST** smallest L2: "no class of 15 or fewer works" covers only seven or more girls; it never points back to the table for fewer. Fix: L2 now says the table ruled out fewer girls; verify.py checks 0-6 girls in every class size.
2. **MUST** variant-answer L4: only double plus one is tested; bigger classes are never dismissed. Fix: L4 adds that bigger classes only go lower.
3. **NICE** variant-answer L1: no reason for "double plus one". Fix: L1 gives it: under half means more than double the players; asserted.
4. **NICE** intro L1: "A class fits between two percents" makes no sense without the picture. Fix: new hook "One tiny percent window…"; brief intro matches.

## Fixed
1. Done: L2 now says the table ruled out fewer girls; verify.py checks 0-6 girls in every class size.
2. Done: L4 adds that bigger classes only go lower.
3. Done: L1 gives it: under half means more than double the players; asserted.
4. Done: new hook "One tiny percent window…"; brief intro matches.
