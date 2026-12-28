# Script review

Own answer: gcd divides 5, works exactly for n = 2 mod 5, so 20 (C). Variant n² + 4 up to 200: factor 17, n = 8 mod 17, 12. Both match.
Changed: solution 2 counted every n with 5 | 2n + 1 without showing that each one works. Merged sol2-four L0 and L1 and
added that step as the new L4 (still 58 lines), with its visuals in brief.md and an assert in verify.py.
Every wrong choice's story, the brief's coordinates and meta.json are right. No parent leftovers.
