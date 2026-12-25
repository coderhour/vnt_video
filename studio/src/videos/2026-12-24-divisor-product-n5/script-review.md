# Script review: 2026-12-24-divisor-product-n5
Blind answer 48 = correct_index 2 (n > 1 is needed: n = 1 also fits). Variant n^7 -> 192, brute force. All lists, counts, splits and trap numbers check out.
Hook, title and variant differ from the parent, the group and 2026-12-01-divisor-product-fourth (its variant counts the n for n^5, a different question).
1. MUST sol1-pairs L7: "five pairs, so ten divisors" skips squares, whose divisors don't all pair up (five pairs plus a middle one = eleven). Both solutions rest on "exactly ten". Fix: one line saying a square's product falls between two powers of n.
2. NICE verify.py: the square case and the spoken "none to four" / "five times two" counts were not derived. Fix: asserts.
3. NICE brief.md Thumb and intro: exactly six (four) "?" chips read as "n has six (four) divisors", untrue here. Fix: "? x ? x ... x ?".

## Fixed
1. Line L8 added, with a side note on 9 (1, 3, 9 -> 27, between 9 and 81) in the brief. The script is now 51 lines (lint maximum).
2. Asserts added for squares up to 59^2 and the recipe counts.
3. Both figures changed in the brief.
