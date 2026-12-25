# Script review: 2026-12-24-three-primes-make-fifty

Blind answer 5 = choice C, agrees with the bank and the script. Variant recomputed: 3, agrees.

1. MUST sol2:7: "Any multiples of seven left? 21 and 35 are gone" is untrue: 7 itself (7 + 41) is still in; and nothing says why the pairs left are all prime. Fix: say why 3 and 5 are enough: with neither factor, the first odd non-prime is 7 x 7 = 49, over 47; brief sol2:7 follows.
2. MUST verify.py: the new rule and the spoken pairs were not checked. Fix: verify.py now reads the spoken lists back from the captions and compares them with the computed ones; the 49 rule is computed.

## Fixed
1. sol2:7: done.
2. verify.py: done.
