# Script review: 2026-12-24-all-ones-by-ninety-nine

Blind answer (own code) agrees with the bank, the script and the variant answer.

1. MUST sol1-eleven L2: only "if… then 11 divides" is stated, but L5 uses the converse to rule out odd n. Say "exactly when".
2. MUST traps L5: "ninety-nine is odd, so eleven doesn't divide that number" is heard as 11 not dividing 99, which is false.
3. NICE sol2 L4: shown for 1111 only, then used for longer numbers. Say it carries on.
4. NICE variant-answer L2: "when" should be "only when".
5. NICE description: "keep adding ones" sounds like + 1.

## Fixed

1. sol1-eleven L2 says "exactly when"; verify.py checks both directions up to 100,000.
2. traps L5 names the ninety-nine ones and the failed test.
3. sol2 L4 says longer numbers work too.
4. variant-answer L2 says "only when".
5. description says "keep writing more ones".
