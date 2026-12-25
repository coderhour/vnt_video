# Review: 2026-12-24-lcm-ten-times-gcf
Blind solve: only 9 and 90 (sum 99, least common multiple 90 = 10 × 9), product 810 = B; variant only 16 and 24, 384. verify.py recomputes and passes. No parent leftovers; no leaks.
1. MUST sol2, chip under A: "no 7" does not say what failed (490 does have a 7 in it). Fix: "sum" with the red cross; the sum is what breaks.
2. NICE results shown 1–2 s before they are spoken: asked:1 (66 = 2 × 33), sol1-list:2 and :3 (98, 99), sol1-answer:2 (90), variant-answer:2 and :4 (40, 48). Fix: split the row, the result on its own word.
3. NICE rows built from parts ("99 ÷ 11 = 9") sit on two baselines. Fix: baseline alignment in Eq.
4. MUST traps:4: "= 990" is fully visible for under 1 s. Fix: start the row earlier (990 is already spoken).
5. NICE sol2:2 and :4: 49 and 81 show ~2 s early. Fix: split on their words.

## Fixed
1. Chip under A now reads "sum" with the red cross.
2. All listed results appear on their spoken word.
3. Eq rows align on the baseline.
4. The row starts at "what you'd get", so 990 stays over 2 s.
5. Both rows split.
