# Script review (independent check)
Blind answer 12 agrees with the bank and the script; variant 20 recomputed from its spoken wording. Every number, choice letter, trap story, brief coordinate and meta text checked; hook, title and variant differ from the siblings.

1. MUST sol1: "10² − 8²" comes from nowhere, the Pythagorean theorem is never named. Add one line, start the next with "So subtract."
2. MUST sol2: "eight minus y, squared" is heard as 8 − y². Say "the square of eight minus y" (2 lines).
3. NICE sol2: "Call B E y" is heard as a triangle BEY. Say "Let y be the length of B E."
4. NICE verify.py: the expansion was not checked, only its numbers. Add asserts.

## Fixed
1. Line added at sol1:3; NUM and the brief's line numbers moved.
2. Both lines reworded, captions keep (8 − y)².
3. Reworded.
4. Asserts added for the expansion and that y = 3 is the only whole solution.
