# Script review: 2026-12-24-corners-on-circle-34
Blind answer 60 (B), variant 48: agree.

1. MUST, sol1-sides: 5, 12 is found by a guess and nothing says no other legs fit, so solution 1 is incomplete. Fix: one line on why the fit is unique.
2. NICE, sol2 L1: "don't spot that triangle? Make four copies of it" contradicts itself. Fix: copies of "the right triangle".

## Fixed
1. New sol1-sides L5; brief lines renumbered (reveal is L7); verify.py asserts the long side changes steadily with the legs.
2. sol2 L1 reworded.
