# Script review: 2026-12-24-six-n-square-twelve-n-cube
Blind answer 486 (D), variant 72: both agree with the script. Every trap's square / cube test is right as spoken.
1. MUST primes:3: "one thousand: three of each" is a leftover. The parent's primes were 2 and 5; here they are 2 and 3, so "each" sounds like twos and threes, which is false. Fix: "three twos and three fives".
2. MUST list:9 and variant-answer:4: captions "486!" and "72!" read as factorials. Fix: no "!" after the number.
3. NICE list:7 "9 times 9 times 9!" and twos:3 "start at 1!": same problem.

## Fixed
1. primes:3 reworded; brief and verify.py say the same.
2. Both reveal lines reworded.
3. Both lines reworded (caption override too).
