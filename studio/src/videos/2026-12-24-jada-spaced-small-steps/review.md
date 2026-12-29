# Review: 2026-12-24-jada-spaced-small-steps

Maths: verify.py passes (7, C; variant 12). Listed by hand: 8 steps = 2222 + 12122, 12212, 12221, 21212, 21221, 22121 = 7;
10 steps = 22222 + 10 pairs from 5 gaps + 1212121 = 12. Every row drawn adds up to the right total and keeps the rule, except the ones shown as broken.

1. MUST, sol1-gaps L1, sol1-total L1: the green row [1][1] / [1][1][1][1] fades out while the violet row fades in at other places, so chips overlap for about 9 frames. Fix: hard cut.
2. MUST, traps (every change) and variant-answer (0 -> 2 -> 4 -> 6 singles): the same overlap of two pictures. Fix: hard cut, the choice chip on the same frame.
3. MUST, sol1-gaps L3: the refused second single covers the top of the single already in gap 2. Fix: hold it higher, drop it only once it is over gap 3.
4. MUST, sol1-gaps L4: "pick 2 gaps" is up for 1.9 s. Fix: own slot under the working, for the whole line.
5. NICE, sol1-gaps, sol1-total: texts that replace each other in one slot overlap while fading. Fix: hard cut.
6. NICE, sol1-gaps L5: the single in gap 1 vanishes and drops into gap 1 again. Fix: keep it.
7. NICE, sol2-rule L2: Jada already stands on step 6 before her last move is drawn. Fix: she hops 4 -> 6 with the arc.
8. NICE, sol2-climb: the double's arc fades out and is drawn again at once for the next step. Fix: keep it one row longer.
9. NICE, traps B: only "2 singles" under the choices for the first 0.8 s, because "6 ways" waits for its word.

## Fixed

1. Hard cut (`FD`), consecutive frames checked.
2. Hard cut (`FD`), chip and picture change on the same frame; consecutive frames checked.
3. Sits above the row, clear of the card; moves over, then drops into gap 3.
4. Stays for the whole line (6.6 s), below the working.
5. Hard cut.
6. Kept in place.
7. Hops 4 -> 6 with the arc.
8. Arc kept one row longer.
9. Left as is: showing the 6 earlier would put it before its word.
