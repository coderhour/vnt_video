# Script review: 2026-12-24-mia-skips-counting

Blind answer 374 (D) agrees; variant 139 agrees. Every spoken number, trap and count recomputed.

1. NICE, sol2 L4: "The last number is a skip, so number two hundred is right before it" never says that the number before is a kept one, so solution 2 leans on solution 1. Fix: say 375 is a skip and the number before it isn't.
2. NICE, verify.py: that step was not asserted. Fix: check the line's digits, that 375 is skipped, and that 374 is kept in place 200.

## Fixed
1. sol2 L4 reworded.
2. Asserts added; verify.py and lint.py pass.
