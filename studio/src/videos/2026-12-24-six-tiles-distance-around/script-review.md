# Script review: 2026-12-24-six-tiles-distance-around

Blind solve (own code, before opening the files): 3 (B), variant 4. Agrees with the bank and the script.

1. MUST: sol2 L4: says 12 is the only even number in between, but never that a shape reaches it, so the solution is incomplete. Fix: L5 now says the block with a tail makes twelve; the "when to pick" remark is merged into it.
2. MUST: variant-answer L4: "every even number … can be built" is only claimed. Fix: names 14 and 16 (blocks with tails) and says odd perimeters cannot happen.
3. NICE: sol1-answer L1: six shared sides has no "where from". Fix: block shares four, tail adds two.
4. NICE: verify.py, brief.md: tail shapes for the variant not asserted or drawn. Fix: asserted 14 and 16 with eight squares; brief updated.

## Fixed

1. sol2 L4: L5 now says the block with a tail makes twelve; the "when to pick" remark is merged into it.
2. variant-answer L4: names 14 and 16 (blocks with tails) and says odd perimeters cannot happen.
3. sol1-answer L1: block shares four, tail adds two.
4. verify.py, brief.md: asserted 14 and 16 with eight squares; brief updated.
