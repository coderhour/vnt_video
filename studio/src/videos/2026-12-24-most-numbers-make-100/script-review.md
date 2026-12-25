# Script review: most-numbers-make-100

Blind answer (own code): 8 (C), agrees; variant 9. Variant recomputed from its spoken wording: agrees. Every spoken number, list and trap was rechecked.

1. MUST pairs: "the pairs times the pair sum make one hundred" needs every pair to have the same sum, which was never said.
2. NICE verify.py: equal pair sums not checked.

## Fixed
1. New line pairs L2 explains the equal pair sums; the brief's and verify.py's line numbers moved by one.
2. Assert added.
