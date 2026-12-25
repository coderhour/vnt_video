# Script review: 2026-12-24-divisors-make-fifteen-twos

Blind answer agrees with the bank and the script; variant re-solved by separate code and agrees.

1. MUST sol2 L4: "Two lists of fifteen" sounds like lists with fifteen numbers in them. Fix: "Each list adds up to fifteen, so both make thirty."
2. NICE sol1-table L2: never said why the counts are added. Fix: "The product has six twos."
3. NICE recap L2: "until they match" does not say match what. Fix: "Add up those counts to match the power".
4. NICE verify.py: reveal() did not check for leaks; choices were typed only. Fix: leak check + bank comparison.

## Fixed

1. Applied as written above.
2. Applied as written above.
3. Applied as written above.
4. Applied as written above.
