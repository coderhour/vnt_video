# Script review: 2026-12-24-square-past-ten-thousand
Blind answer: 18 (C); variant 27. Agrees with the bank and the script.

1. MUST sol1-primes:1. "Eight is three twos, and eighty-one is four threes" sounds false (three twos are six). Fix: "three twos and four threes, all multiplied together".
2. MUST sol2:1. "the square of thirty-six times k" is heard as 36 squared times k. Fix: "thirty-six k, all squared".

## Fixed
1. sol1-primes:1 reworded, assert added in verify.py.
2. sol2:1 reworded with a caption override "(36k)²" (the brief already shows (36k)^2).
