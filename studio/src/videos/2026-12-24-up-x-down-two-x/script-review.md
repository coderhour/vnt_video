# Script review: 2026-12-24-up-x-down-two-x

Blind solve and coded variant agree with the bank and the script.

1. MUST | sol2 L2 + brief | "down more than 2x, so the bigger x is, the lower we end" does not follow: it only shows a loss of more than x | Fix: the loss is x plus the extra piece, and both grow with x
2. NICE | verify.py | the growth claim and the off-scale drawing had no assert of their own | Fix: added both asserts

## Fixed
1. the loss is x plus the extra piece, and both grow with x
2. added both asserts
