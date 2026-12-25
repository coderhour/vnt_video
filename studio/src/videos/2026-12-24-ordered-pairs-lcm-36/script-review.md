# Script review: 2026-12-24-ordered-pairs-lcm-36

Blind answer 25 (C) and variant 21 agree. Every number, partner count, trap and leak rule checked.
1. MUST, partners L1: a kid asks "why can't each bring one two?" and solution 1 rests on it. Say that one from each won't do.
2. NICE, variant-answer L3: "the misses" was never introduced here. Say what a miss is.
3. NICE, traps L2 + L3: "both corners" sounds like two corners of one grid. Say the corner in both grids.
4. NICE, asked L3 caption: "4, 9 and 9, 4 are 2" is a row of loose numbers. Show (4, 9) and (9, 4).
5. NICE, verify.py: assert the variant's 3 by 3 miss block and lcm(2, 2) = 2.
6. NICE, brief.md thumb: the hook repeats "36" from the title.

## Fixed
1. partners L1 reworded (+ caption); brief gets the note `lcm(2, 2) = 2`.
2. variant-answer L3 reworded (+ caption).
3. traps L2 and L3 reworded.
4. asked L3 caption override; spoken text unchanged.
5. asserts added.
6. thumb hook is now "Where Do They Meet?".
