# Script review: drop-onto-diagonal
Blind answer 6.4 (D), agrees; variant 16 agrees. All spoken numbers and the four traps recomputed.
1. MUST asked L1: "cuts the diagonal in two" can be heard as "in half" (it is 6.4 and 3.6).
2. MUST recap L0: "drop a line" gives smaller copies only if it is perpendicular.
3. MUST sol2 L2-L3: 64 − x² and 36 − (10 − x)² come with no reason; name Pythagoras and the longest sides.
4. NICE variant-sol L3: "four fifths of A B, which is twenty" can be heard as the answer being twenty; "And that makes… Sixteen units long" does not join up.
5. NICE verify.py: check the "two smaller copies" claim.
## Fixed
1. "into two pieces. We want the one touching A."
2. "Drop a perpendicular…"
3. Both lines reworded; brief sol2 L2-L3 updated.
4. "That's four fifths of twenty, so A E is…"
5. Assert added: both pieces scale to 6 : 8 : 10.
