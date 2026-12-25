# Review: c1-193, answer 17 (D), variant 27. verify.py recomputes and passes; no parent leftovers; no leaks.

1. MUST sol1-setup: the fraction's top (24 + x) touches the "total = 24 + x" row, and its 5 reaches the tile strip. Fix: spread the three rows, move strip + pills.
2. NICE asked: the three chips touch the choice row, each other and the caption. Fix: card and row up, chips at 48 px with real gaps.
3. NICE sol1-sum: the 17 badge touches the green D chip; choice row sits left of centre. Fix: badge lower, row centred.
4. NICE variant-answer: the 27 badge touches "above 10 ✓". Fix: badge lower.
5. NICE traps E: equation touches the heading and the tiles. Fix: move equation and tile row down a little.
6. MUST sol2: `x = 24/4 = 6` and `x = 7 + 4 = 11` / "Same answer!" stay under 2 s. Fix: hold them into the next line.

## Fixed

1. Rows spread (y 140 / 222 / 318), strip and pills moved; nothing touches.
2. Card, row and chips respaced; chips at 48 px, clear of the caption.
3. Badge lower, choice row centred and raised.
4. 27 badge lower.
5. Equation, tiles, fraction and "no match" chip respaced inside the card.
6. Both results now hold 40-50 frames into the next line.
