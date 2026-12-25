# Script review: 2026-12-24-climbing-digits-sum-ten

Blind solve (own code): 9 numbers, 10 in the variant. Agrees with the bank, the script and the variant answer.

1. MUST sol2 L1: the voice ends "...twelve thirty-four. Five.", heard as one more digit (the caption already says "That's 5"). Fix: "That's five."
2. MUST sol1-four L0: does not say why 1234 is the only four-digit number. Fix: "exactly ten, so it's the only one" (the smallest choice already uses the whole sum).
3. NICE variant-answer: the list ends at four digits without a reason. Fix: new L4, five digits add to fifteen or more; brief line numbers moved.
4. NICE asked L2: "the number can have any number of digits" is clumsy. Fix: "as many digits as you like".
5. NICE verify.py did not check where the lists stop. Fix: asserts added.

## Fixed
1. Done.
2. Done.
3. Done.
4. Done.
5. Done.
