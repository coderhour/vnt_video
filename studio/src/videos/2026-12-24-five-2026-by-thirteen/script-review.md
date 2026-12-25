# Script review: 2026-12-24-five-2026-by-thirteen
Blind answer agrees with correct_index, the script and the variant.

1. MUST recap L0: "the remainders of powers run in a loop" is not true for every divisor (powers of 2 divided by 12 leave 2, 4, 8, 4, 8, …, never back to 2), so the exponent rule in L1 would fail. Fix: "once the remainders reach one".
2. NICE variant-answer L1: 51 has no "where from". Fix: "which is three seventeens".
3. NICE verify.py: nothing checked that each spoken "Choice X, number" is under its own letter. Fix: derive it from the choices.
4. NICE traps, the "one/two extra steps" line: "is what three would give" sounds like the number 3. Fix: "three extra steps".

## Fixed
1. recap L0 now "once the remainders reach one, they loop"; verify.py shows why the condition is needed.
2. variant-answer L1 names three seventeens.
3. verify.py checks every trap letter against the choices.
4. traps line now says "three extra steps".
