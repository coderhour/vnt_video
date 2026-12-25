# Script review: 2026-12-24-fifteen-factorial-more-zeros
Blind answer: 25 (C); variant 125. Agrees with the bank and the script.

1. MUST traps:2. "Choice B, ten, is what you'd get if you added just one zero": the smallest k that adds one zero is 5, not 10. Fix: say what ten does (one five, one more zero).
2. NICE traps:0. "added two more twos" for a product. Fix: "multiplied by two more twos".

## Fixed
1. traps:2 reworded, caption override moved with it, brief trap line updated, assert added in verify.py.
2. traps:0 reworded.
