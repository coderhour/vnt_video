# Script review: 2026-12-24-eighteen-n-cube
Blind solve, bank answer, script answer and variant all agree. Numbers, traps, leaks, brief and meta checked line by line.

1. NICE intro: 13 words, limit is 12. Shorten.
2. NICE recap L3: "count them in threes" is untrue for blocks (a 2 × 2 × 2 cube has 8). Count one edge and cube it.
3. NICE verify.py: the prime rule and 18³ ÷ 18 were not checked.

## Fixed
1. Hook cut to 12 words.
2. Recap line now counts one edge, then cubes it.
3. Asserts added.
