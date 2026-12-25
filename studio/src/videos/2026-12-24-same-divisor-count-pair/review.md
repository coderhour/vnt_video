# Review: 2026-12-24-same-divisor-count-pair

Blind solve: pairs (12,360), (24,180), (36,120), (60,72); only 60 and 72 match (12 each): 132, choice B. verify.py recomputes and passes.

1. MUST, sol2-knock L0-L1: the "divisors of 12" circle stuck out of the "divisors of 360" circle, so the picture denied the line. Fix: put it fully inside, show 1, 2, 3, 4, 6, 12 in it.
2. MUST, sol2-knock L2: "6 · itself" popped on the "six" of "thirty-six", about 4 s early. Fix: cue on "six pairs".
3. MUST, sol1-count L1-L2: the "five" row touched the caption, and the rows touched each other. Fix: smaller chips, moved up.
4. MUST, sol1-split L0: empty screen for about 4 s. Fix: "12 goes into both a and b" from the word "goes".
5. NICE, question/try1: "a + b" broke over two lines and jumped when marked. Fix: nowrap.
6. NICE, asked: GCF and LCM used later without being introduced. Fix: add them to the definition cards.
7. NICE, sol1-count L5: 120's row was gone about 1 s after it was spoken. Fix: hold the rows 1 s longer.
8. NICE, traps: sum, pair card and red line were on three different centres. Fix: one column.
9. NICE, variant-answer L4: "six divisors each" had no "where from". Fix: 12: 3×2 = 6 and 45: 3×2 = 6 beside the card.

## Fixed
1. Circle now fully inside, with the six divisors of 12 in it.
2. Cue moved to "six pairs".
3. Rows smaller and higher, clear of the caption and each other.
4. "12 goes into both a and b" fills the opening.
5. "a + b?" stays on one line.
6. (GCF) and (LCM) added to the definition cards.
7. Rows stay 1 s into the next line; the sum and choices follow.
8. Trap sum, card and red line share one centre.
9. Divisor counts of 12 and 45 shown.
