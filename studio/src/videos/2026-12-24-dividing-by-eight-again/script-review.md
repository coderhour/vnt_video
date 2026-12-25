# Script review: 2026-12-24-dividing-by-eight-again

Blind answer (own code) agrees with the bank, the script and the variant answer.

1. MUST recap L1-L2: "break the number into its prime" is not a rule for every number (12 has two primes). Say what is true for 8.
2. MUST sol1-share L3: k is never said, and "one two left over" is heard as counting 1, 2. Give k its own short line, and move the leftover to L4.
3. NICE verify.py: follow the new reveal line.

## Fixed

1. recap L1-L2 speak about 8, its twos and dividing by three.
2. sol1-share L3 is "Seven full groups, so k is seven. Choice B!"; L4 explains the single two left over.
3. verify.py updated.
