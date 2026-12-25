# Script review: 2026-12-24-longest-no-prime-streak

Blind solve, bank answer, script answer and variant agree.

1. MUST asked L1: "has some smaller factor" is true of primes too (one is a smaller factor).
2. MUST sol1-primes L1: jumps from 144 to the list of test primes without the reason.
3. NICE sol1-primes L2 caption "none of those 5 divides" reads as the number 5.

## Fixed

1. "a factor besides one and itself"; brief tag too.
2. Lines give the reason (two factors that are both twelve or more make at least 144) and keep "here"; verify.py checks it for 101 to 139; brief L1, L2.
3. Line reworded.
