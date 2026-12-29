# Review: 2026-12-24-longest-no-prime-streak

Re-solved blind: primes 101 103 107 109 113 127 131 137 139, widest gap 114 to 126, 13 numbers, C. Variant 90 to 96, 7. verify.py passes.

1. MUST recap L1: a big red ✗ covers the word "prime" on both posts, so it reads "these are not prime". Fix: no cross; the numbers in between light up, "count only the numbers in between".
2. MUST traps L0, L1: ✗ under the primes 127 and 113 has the same misreading. Fix: a red "prime" label under them (the reason they can't count).
3. MUST sol2 L5: the 13 leaves about 1.2 s after it is spoken. Fix: keep the sum until "below one hundred thirteen".
4. MUST sol1-primes L2: "no divisor → prime" is false (a prime has 1 and itself). Fix: "none divides it → prime".
5. NICE sol2 L0: the stage is empty until "120". Fix: show the lit streak 114 to 126 first.
6. NICE traps L3: ✗ under 114 and 126, but "missed" in L2 for the same mistake. Fix: "missed" on both.
7. NICE equations built in parts: tight operators ("6+ 6+ 1"). Fix: normal operator spacing.
8. NICE thumb: "prime" almost touches the edges of its sign; the "…" sits below the stones (also in asked, try1, recap). Fix: wider signs, dots raised.
9. NICE sol1-count L3: the choice row touches the logo. Fix: 16 px higher.

## Fixed

1. No cross; tiles light up on "strictly" with "count only the numbers in between".
2. Red "prime" labels under 127 and 113, moved in from the card border.
3. The sum stays until "below", about 3.8 s.
4. "none divides it → prime".
5. The lit streak 114 to 126 shows until the flag lands on 120.
6. "missed" under 114 and 126.
7. Operator spacing set.
8. Thumb signs widened, dots level with the stones.
9. Choice row at y 764.
