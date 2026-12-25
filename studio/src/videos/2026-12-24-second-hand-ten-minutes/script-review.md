# Script review: 2026-12-24-second-hand-ten-minutes

Blind solve (own code): 9 passes (10-minute window), 29 in the variant. Agrees with the bank, the script and the variant answer.

1. MUST sol1-later L2: "about one more second for each mark" is muddled (one second per mark, or one more per minute?). Fix: say each minute adds one mark, so the catch-up takes about one second longer.
2. NICE sol1-later L1: "Each pass is a little later than the last" is trivially true and says nothing. Fix: dropped; L2 now says it properly.
3. NICE intro: "How often does the fast hand pass?" does not say pass what. Fix: "pass the slow one".
4. NICE verify.py did not check one pass per minute 1 to 9, or the one-second-longer rule. Fix: asserts added.
5. NICE brief: "never show 9" clashes with the clock numeral 9. Fix: exception added.

## Fixed
1. Done.
2. Done.
3. Done.
4. Done.
5. Done.
