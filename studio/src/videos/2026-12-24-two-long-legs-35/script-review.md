# Script review: 2026-12-24-two-long-legs-35

Blind answer (own brute force) = script answer = `correct_index`; variant recomputed from its spoken wording: agrees.

1. **MUST** captions, sol2 L6 and recap L2: "pick this 1" and "count from 1 number to another" turn the pronoun/word "one" into a digit. Fix: caption keeps "one".
2. **NICE** verify.py: the trap stories and the variant bounds were compared as constants, not matched to the spoken lines. Fix: spoken phrases are now built from computed numbers.

## Fixed

1. captions, sol2 L6 and recap L2: done.
2. verify.py: done.
