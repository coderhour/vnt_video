# Script review: 2026-12-24-million-over-d
Blind answer 21 = correct_index 2. Variant 10,000 -> 12, brute force. Lists, roots and all four trap stories check out.
1. MUST variant-answer L1: "Ten thousand is four tens" is false as heard (four tens is forty). Fix: "four tens multiplied together".
2. MUST asked L1: "a square is a number times itself" fits every number; needs "whole number". The cube had only an example. Fix: the parent's two definition lines (voice recorded).
3. MUST sol1-flip L3: "each d has its own result" didn't say what a pair is. Fix: pairs multiply to one million.
4. NICE intro: "Divide a million" by what? Fix: "by a factor".
5. NICE question L2: the script switches from "divisors" to "factors" unannounced. Fix: "divisors, or factors".
6. NICE sol1-squares L2 caption "or 6. 4 options" reads as 6.4. Fix: captions override "Four options".
7. NICE verify.py: spoken lists of twos and fives not derived. Fix: assert them.

## Fixed
1. Line changed, caption override added.
2. Both parent lines used; brief asked scene renumbered. The script is now 51 lines (lint maximum).
3. Line changed; brief tag "d x result = 1,000,000".
4. Hook changed.
5. Line and caption changed.
6. Override added.
7. Asserts added for the square, cube, both and variant lists.
