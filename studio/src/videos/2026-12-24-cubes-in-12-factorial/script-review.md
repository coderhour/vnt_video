# Script review: 2026-12-24-cubes-in-12-factorial

Blind answer 8 (C), variant 36: both agree with the script.

1. MUST sol2: the root's 5s, 7s and 11s were never ruled out, so "any divisor of 24" did not follow. Add a line.
2. NICE sol2 L1: "Cubing triples each prime" is fuzzy; it is the count that triples.
3. NICE sol1-primes L0: say why only 2, 4, 6, 8, 10, 12 are listed (only even numbers hold 2s).

## Fixed
1. New line sol2 L3; verify.py checks every prime's limit; brief line numbers moved.
2. Reworded: "uses each prime three times as often".
3. Reworded opening line.
