# Script review: 2026-12-24-sum-36-gcf-four

Blind answer 3 (B); variant 4: agrees with the bank and the script.

1. NICE — asked L0: "GCF" is used in sol2 but never introduced. Fix: "greatest common factor, or GCF,".
2. NICE — sol2 L1: no reason why the list ends. Fix: "Then they flip."; assert and brief note added.
3. NICE — recap L1: "share a factor": every split shares 1. Fix: "share a prime".
4. MUST — traps L4: "added zero plus nine to the four splits" sounds like a sum of numbers, and the caption is 97 characters. Fix: "is what you'd get if you also counted zero plus nine".
5. NICE — verify.py: several trap and solution lines were not tied to the computed values. Fix: said() ties added.

## Fixed

1. asked L0: "greatest common factor, or GCF,".
2. sol2 L1: "Then they flip."; assert and brief note added.
3. recap L1: "share a prime".
4. traps L4: "is what you'd get if you also counted zero plus nine".
5. verify.py: said() ties added.

lint.py OK, verify.py OK.
