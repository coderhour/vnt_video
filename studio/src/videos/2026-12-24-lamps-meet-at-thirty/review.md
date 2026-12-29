# Review: 2026-12-24-lamps-meet-at-thirty

`verify.py` passes (12 = C, variant 6). Checked by hand against the scenes: divisors of 30 and 12, blink times (2s and 5s to 10, 6s and 10s to 30), all 12 pairs, all 21 divisor pairs with the 9 early ones, 27 / 26 / 13 / 12, every slot colour. No answer leaks, nothing left over from three-lights-blink-pairs.

1. MUST sol1-divisors L3-L4: the right side is nearly empty for about 5 s. Fix: keep the lamps "every a s / every b s" there with dots at 0 and 30; they turn into 2 s and 5 s on L5.
2. MUST sol1-divisors L5: "meet at 10" shows 0.6 s before "ten", because the scene ends 1.6 s after the word. Fix: hold 0.5 -> 1.1, reveal on "ten".
3. MUST sol1-divisors L5: the 2 s / 5 s timeline has no dots at 0, though both lamps blink at time 0. Fix: dots at 0 and 30.
4. MUST traps L5 (E): "= 12" shows on "too", before the reason is finished. Fix: hold 0.6 -> 1.1, reveal on "early".
5. MUST sol2 L1: "3 options each" is up for 1.4 s. Fix: keep it until the first 3 of 3 x 3 x 3.
6. MUST sol2 L3-L5: a and b tags vanish for 10 frames at each step (blink); (2, 15) is up for 1 s; a = 30, b = 30 and a = 1, b = 30 show about 1 s before they are spoken. Fix: tags stay up, swap to (15, 2) after "orders", numbers on their words.
7. MUST traps L2 (B): "only if a x b = 30" is up for 1.9 s. Fix: start on "that multiply".
8. NICE asked L1: lamp a's label "10" shows 0.7 s before "ten". Fix: on "ten".
9. NICE asked L2: "same pair, counts once" next to (2, 5) can read as "2, 5 counts", just after it failed. Fix: "same pair, not a new one".
10. NICE sol1-divisors L4: "one slot per prime" fades to nothing before the next label. Fix: straight cut.
11. NICE sol1-thirty L1: the right side holds only "with b = 30" for 4 s. Fix: "b brings all three primes" from "covers" until the first pair.
12. NICE variant-answer L1: small timeline on the left, right side empty for 7 s. Fix: wide timeline until "b is twelve".
13. NICE sol2 L7: the pill ends 17 px above the caption box. Fix: smaller, slightly higher.
14. NICE captions: "a 3: 6. 6 only", "or 6. 4 pairs", "3 or 6. 2 more pairs" run numbers together. Fix: a sentence that starts with a number starts with the word; "BOTH 2s".

## Fixed
1. Lamps a and b stay on the right during L3-L4 and turn into 2 s and 5 s on L5.
2. "meet at 10" lands on "ten" and stays 2.2 s (hold 1.1).
3. Dots at 0 and 30 on both rows.
4. "= 12" lands on "early" and stays 2.5 s (hold 1.1).
5. "3 options each" stays until the first 3.
6. Tags no longer blink; (2, 15) and (15, 2) are up over 2 s each; 30 / 30 and 1 / 30 appear on their words.
7. Starts on "that multiply", up 2.3 s.
8. Label on "ten".
9. Label is "same pair, not a new one".
10. Straight cut.
11. "b brings all three primes" added.
12. Wide timeline until "b is twelve".
13. Pill 48 px, ends about 27 px above the caption box.
14. Caption overrides, no re-voicing; "2 times 2 times 3" stays on one line. Chapter times in meta.json updated.
