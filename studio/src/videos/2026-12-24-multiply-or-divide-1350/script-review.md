# Script review: 2026-12-24-multiply-or-divide-1350
Blind answer 70 (C), variant 42: both agree.
1. MUST sol2 L1-L2: "the big one ... so of two, three and five" and "that's a multiple of thirty" are unclear when heard (which one?). Fix: say "1350 times n" and "that number".
2. MUST traps L1-L2: B and A never say the wrong n or m, so 52 and 30 can't be rebuilt. Fix: "so n is two", "so m is ten".
3. NICE verify.py: tie those trap values to the script.
## Fixed
1. sol2 L1 and L2 reworded.
2. traps L1 and L2 reworded, with captions.
3. Asserts added.
