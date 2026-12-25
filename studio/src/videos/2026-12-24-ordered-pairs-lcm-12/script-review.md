# Script review: 2026-12-24-ordered-pairs-lcm-12

Blind answer 15 (D) and variant 27 agree. Every number, partner count, trap and leak rule checked.
1. MUST, partners L1: a kid asks "why can't each bring one two?" and solution 1 rests on it. Say that one from each won't do.
2. NICE, traps L3: "the twos corner" is unclear when heard. Say the corner of the twos grid.
3. NICE, asked L3 caption: "3, 4 and 4, 3 are 2" is a row of loose numbers. Show (3, 4) and (4, 3).
4. NICE, verify.py: assert lcm(2, 2) = 2.
5. MUST, traps L1: the bank gives no note for A, so the story may not be told as fact.

## Fixed
1. partners L1 reworded (+ caption); brief gets the note `lcm(2, 2) = 2`.
2. traps L3 reworded.
3. asked L3 caption override; spoken text unchanged.
4. assert added.
5. traps L1 now "is what you'd get if you counted the factors".
