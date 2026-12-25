# Script review (independent check)
Blind answer 10 agrees with the bank and the script; variant 5 recomputed from its spoken wording. Every number, choice letter, trap story, brief coordinate and meta text checked; hook, title and variant differ from the siblings.

1. MUST sol2: "half of eight times sixteen minus x" is heard as 64 − x. Give the two legs, then "half their product".
2. MUST sol1b, variant-answer: "sixteen minus x, squared" is heard as 16 − x². Say "the square of ..." (3 lines).
3. MUST sol1: "20² − 16²" comes from nowhere, the Pythagorean theorem is never named. Add one line.
4. MUST sol2: "the x parts make sixteen x" has no where-from. Own line: 10x + 10x − 4x.
5. NICE sol1b, variant-answer: "call D F x" is heard as DFX. Say "let x be the length of D F".
6. NICE verify.py: expansions and the ECF area were not checked. Add asserts.

## Fixed
1. Reworded.
2. Three lines reworded, captions keep the brackets.
3. Line added at sol1:2; NUM and the brief's line numbers moved.
4. Line added at sol2:6; NUM and brief moved.
5. Both reworded.
6. Asserts added.
