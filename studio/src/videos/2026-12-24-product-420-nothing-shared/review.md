# Review: 2026-12-24-product-420-nothing-shared
Brute force over every pair before opening the scenes: 420 has 12 pairs, gcd > 1 only for 2·210, 6·70, 10·42, 14·30 (gcd 2 each), so 8 (D). 600 has 12 pairs, 4 coprime. Bank right.
Wording: "a < b" settles order (said in `asked`, `sol2`); "no common factor greater than 1" lets 1 · 420 count (gcd 1).

1. **MUST** sol1-answer L1: the voice says "Twelve in all", the caption still said "12 pairs" (stale timeline), and the screen never said twelve of what. Fix: rebuild the timeline; labels "pairs listed" and "crossed out" under 12 and 4.
2. **MUST** sol1-list: nothing said that 1 · 420 counts, though it is one of the 8. Fix: note "1 · 420 counts too: they share only 1".
3. **MUST** sol2 L5: `(20, 21) = (21, 20)` is false for ordered pairs. Fix: drop "=", write "same two numbers".
4. **MUST** asked L2: `2 = 2 210 = 2 · 105` ran together as one false chain. Fix: two separate equations.
5. **MUST** sol2 L4: 16 was on screen only 1.5 s. Fix: L5 heading "16 ways, but each pair counted twice".
6. **MUST** traps: the red chips sat on the bottom border of their cards. Fix: smaller chip, centred.
7. **MUST** thumb: the crack read as a lightning bolt or ">". Fix: two branches from 420 to the a and b cards.
8. **NICE** traps A: the three good pairs were red and the amber row had no label. Fix: green, plus "missed these 5 ↓".
9. **NICE** sol2: 420 = 2 2 3 5 7 had no multiplication dots. Fix: dots added.
10. **NICE** variant and try2 screens left out "positive whole numbers". Fix: added.
11. **NICE** intro: "no common factor" (1 is common) and a cramped stack. Fix: "no common factor > 1", stack moved up.
12. **NICE** results stuck to their "=" sign. Fix: wider gap.

## Fixed
1. Timeline rebuilt (caption = voice, same audio); "pairs listed" / "crossed out" under 12 − 4.
2. Note "1 · 420 counts too: they share only 1" from the first pair to the end of the list; verify.py asserts it.
3. "=" removed, "same two numbers" added.
4. `2 = 2` and `210 = 2 · 105` set apart.
5. "16 ways, but each pair counted twice" keeps the 16 on screen.
6. Trap chips smaller, clear of the borders.
7. Thumb: two branches from 420 to a and b.
8. Good pairs green, "missed these 5 ↓" added.
9. Dots added.
10. "a, b: positive whole numbers" on the variant and try2 screens.
11. Chip "no common factor > 1", stack moved up.
12. Gap 12 → 20.
