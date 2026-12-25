# Script review: 2026-12-24-aabb-by-36

Blind solve (own code) agrees with the bank and the script; variant coded from its spoken wording also agrees.
1188, 5544, 9900, the 25 multiples, the nine variant numbers and all four trap stories checked.

1. **MUST** sol1-nine:2-3 rules out a sum of 18 but not 0, which is also a multiple of nine: "exactly nine" does not follow yet.
2. **MUST** sol2:2 and recap:0 say "share no factor"; every pair shares the factor 1 (sol1-four:1 says it right).
3. **NICE** verify.py does not check coprimality or that 9 is the only possible sum.

## Fixed
1. sol1-nine:3 now says A isn't zero, so the sum isn't zero.
2. both now say no factor bigger than / above one; brief label too.
3. asserts added.
