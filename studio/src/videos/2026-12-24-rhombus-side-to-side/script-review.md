# Script review: 2026-12-24-rhombus-side-to-side

Blind solve (own code, before opening the script): agrees with the bank and the script; variant agrees too.

1. NICE variant-answer L1: side 13 has no reason. Name the 5-12-13 triangle.
2. NICE sol2 L4: "just as far" does not say the two heights point opposite ways, which is why they add. Say "the other way".
3. NICE traps L4 (B): says what 20 is, not why it fails. Add "not side to side".
4. NICE verify.py: the cut-and-slide rectangle and the box halves were not derived. Add them.
5. NICE brief thumb "Side to Side?" repeats the title's "Sides". Use "How Wide?".

## Fixed
1. variant-answer L1 names the 5-12-13 triangle.
2. sol2 L4 says "the other way".
3. traps L4 says why 20 fails.
4. verify.py derives the slid rectangle and the box.
5. thumb hook is now "How Wide?".
