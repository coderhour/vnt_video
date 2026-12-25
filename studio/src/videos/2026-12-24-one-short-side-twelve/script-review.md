# Script review: 2026-12-24-one-short-side-twelve

Blind solve (own code, before opening the files): 4 (C), variant 3. Agrees with the bank and the script.

1. MUST: variant-answer L3: the pair 1 x 256 is never mentioned, so the list of factor pairs is incomplete. Fix: says one has an even partner, so that pair is out; verify.py and brief updated.
2. NICE: sol1-build L1: half the difference is b, stated without a reason. Fix: says the sum is 2c and the difference is 2b.
3. NICE: sol2 L3-L4: the runs of odd numbers appear from nowhere. Fix: gives the averages 72 and 36 first; asserted in verify.py.
4. NICE: sol2 L6: "starts from zero, so it's flat": unclear what is flat. Fix: "makes b zero: a flat triangle".
5. NICE: traps L4: "only one, three and nine are left" sounds like single factors. Fix: "the other pairs start with one, three, or nine".

## Fixed

1. variant-answer L3: says one has an even partner, so that pair is out; verify.py and brief updated.
2. sol1-build L1: says the sum is 2c and the difference is 2b.
3. sol2 L3-L4: gives the averages 72 and 36 first; asserted in verify.py.
4. sol2 L6: "makes b zero: a flat triangle".
5. traps L4: "the other pairs start with one, three, or nine".
