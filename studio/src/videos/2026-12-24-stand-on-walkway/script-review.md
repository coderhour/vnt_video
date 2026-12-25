# Script review: 2026-12-24-stand-on-walkway

Blind answer 90 (C) agrees; variant 50 agrees.

1. **NICE** traps L3: "he was walking on both trips" doesn't say why averaging fails. Fix: "that average still has his walking in it"; verify.py asserts 60 s would need a gap of 3, not 2.
2. **NICE** sol2 L1: "a longer walkway" can sound like a different walkway with its own speed. Fix: "Make the walkway longer".
3. **NICE** verify.py: the leak check stopped one line short of the reveal. Fix: now covers every line before it.

## Fixed

1. traps L3: "that average still has his walking in it"; verify.py asserts 60 s would need a gap of 3, not 2.
2. sol2 L1: "Make the walkway longer".
3. verify.py: now covers every line before it.
