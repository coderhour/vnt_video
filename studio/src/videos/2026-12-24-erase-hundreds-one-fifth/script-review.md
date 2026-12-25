# Script review: 2026-12-24-erase-hundreds-one-fifth

Blind solve: 3 (C), variant 4. Agrees with the bank and the script.

1. NICE traps L6: "Five hundreds would need…" didn't connect to the choice five. Fix: it would use five hundred too, whose rest is too big.
2. NICE sol1-list L5: "the rest is under one hundred" had no reason. Fix: "has only two digits".
3. NICE verify.py: choice five was not checked. Fix: assert its rest is over 99.

## Fixed

1. Done: it would use five hundred too, whose rest is too big.
2. Done: "has only two digits".
3. Done: assert its rest is over 99.
