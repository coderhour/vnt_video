# Script review: prime-sum-and-difference

Blind answer (own code): 1 (B), agrees; variant 39. Variant recomputed from its spoken wording: agrees. Every spoken number, list and trap was rechecked.

1. MUST intro: "Can one prime…" says the answer (one) in the hook.
2. MUST sol1-three L6: "adding two changes the leftover" only separates neighbors; the first and third numbers (four apart) were not covered, so "one is a multiple of three" did not follow.
3. MUST variant-answer L1: the same gap for ten and twenty.
4. NICE verify.py: the differences 4 and 20 were not checked.

## Fixed
1. Hook starts "Can a prime…".
2. sol1-three L6 covers two and four and gets a leftover of zero; L7 turns it into the prime three.
3. variant-answer L1-L2 cover ten and twenty; brief updated.
4. Asserts added.
