# Script review

Blind answer D 30; variant 28 (own code): agrees with the bank and the script.

1. NICE variant-answer L1: the list of sizes had no reason to stop. Say the width can be 1, 2 or 3; verify.py asserts it.
2. MUST traps L4: 20 is not in the bank's choice notes: "Twenty is what you'd get if you counted the little squares."

## Fixed

1. Applied: NICE variant-answer L1.
2. Applied: MUST traps L4, with an assert.
