# Script review: 2026-12-24-three-from-ten-apart
Blind answer (own brute force) agrees with the bank and the script; the variant answer agrees too.

1. **MUST** intro:0 says only that 4 and 5 can't both be picked; heard alone, "how many trios are left?" is a different question (112).
   Fix: state the full rule: no neighbors at all.
2. **NICE** brief Thumb says "No 8", but the thumb shows tiles 1 to 10.
   Fix: ban 56 and the squeezed 1-to-8 line instead.
3. **NICE** captions turn "no two" into "no 2" (question:2, variant:1, recap:0).
   Fix: caption overrides.
4. **NICE** verify.py did not check the "each gap shrinks by exactly one, still at least one" argument.
   Fix: assert it for every trio.

## Fixed
- 1. New intro line (12 words); brief picture still fits; asserted in verify.py.
- 2. Brief changed.
- 3. Three captions.
- 4. Asserts added.
