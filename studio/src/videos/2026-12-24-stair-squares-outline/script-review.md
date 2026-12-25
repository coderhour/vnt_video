# Script review: 2026-12-24-stair-squares-outline

Blind solve (own code) agrees with the bank and the script; the variant was solved again separately. Every other spoken number checked.

1. MUST - traps L1 / variant-answer L1: "n times n plus three" and "n times n plus one" are heard as n times n, plus 3 (or 1). Say it with columns / "the next number".
2. MUST - sol1-find L1: 72 and 16 come from nowhere. Say eight times nine.
3. NICE - verify.py: the nine touching places were KEY - 1, and n(n + 3) was only checked at one point of the story. Derive them.

## Fixed
1. traps L1-L2 now add two to each of the n columns (n plus three each); variant-answer L1 says "the next number"; brief updated.
2. sol1-find L1 says "eight times nine is seventy-two"; nine is "the same way" (saying "nine times ten" would put the answer on screen early).
3. verify.py counts the touching pairs and recomputes the trap product.
