# Review

Own solution before the scenes: 45 (C), by counting all strings and by block counts (3&3 18, 4&4 8, X4 O3 12, X3 O2 3, X5 O4 1, X3 O4 3). Variant 10. `verify.py` passes.

1. MUST: sol2 L8, the second "empty" pair (3rd + 4th gap) is ringed while the 4th gap holds an X, so the picture contradicts the voice. Fix: switch to 2 1 0 0 2 = XXOXOOOXX on "Two pairs".
2. MUST: variant-answer L2, the two O cuts (O OO and OO O) sit side by side with a block-sized gap and read as one row of four blocks, six letters. Fix: "or" between them.
3. MUST: traps, letter boxes cover the top of the equations in all four cards; cards touch each other; the "+ 19 more" chip runs over the card edge and past x 1880. Fix: tighter header, 30 px between cards, chip moved left.
4. MUST: sol2 L6, the red strike goes through the true equation 2 + 2 + 2 = 6. Fix: no strike, keep the red "6 X letters: too many".
5. MUST: asked L0, the red cross sits on the 2nd and 3rd X, not centred on XXX. Fix: x 1130.
6. NICE: uneven spacing in "3 +12 +1 +3", "1 +20 +30" and "1 x 1 x2". Fix: even KaTeX spacing.
7. NICE: trap D says only "goes first". Fix: "X goes first".

## Fixed
1. sol2 L8: board, string and ring switch to 2 1 0 0 2 (XXOXOOOXX) on "Two pairs"; asserted in verify.py.
2. variant-answer L2: "or" between O OO and OO O.
3. traps: header above the equations, 30 px between the cards, "+ 19 more" inside its card (x < 1850).
4. sol2 L6: strike removed, red label kept.
5. asked L0: cross centred on XXX.
6. Even spacing in the three sums / products.
7. Trap D label "X goes first".
