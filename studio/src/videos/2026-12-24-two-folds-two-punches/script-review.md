# Script review: 2026-12-24-two-folds-two-punches
Blind solve (own code, before opening the script) agrees with the bank, the script and the variant.

1. **NICE** sol1-up L4: the paper's edge decides the next step (12 is past 10), but here nobody checked it for the copies at y = 9 and y = 7. Fix: say that both copies land on the paper.
2. **NICE** verify.py: the warning "don't double every hole at every fold" was not checked. Fix: assert that it gives 8, not 6.

## Fixed
1. line reworded, assert added.
2. assert added.
