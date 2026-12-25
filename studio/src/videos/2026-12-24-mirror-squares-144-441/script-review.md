# Script review: 2026-12-24-mirror-squares-144-441

Blind solve agrees with the bank, the script and the variant answer.

1. MUST sol1-small L4-L5: voice and caption differed; 'the twenties start with five' meant the squares; 'the rest top one thousand' was not a reason to fail. The squares of 32 to 39 all start with 1, not 9: say that.
2. MUST sol1-big L1: why a 6 is needed was not said (4 squared ends in 6).
3. MUST variant-answer L3: 'the flipped double' is the wrong object; it is the flip's double that would end in 1.
4. NICE sol2: never said that the pairs count both ways round to give the same six. Say it.
5. NICE meta description: 'how many other numbers' asks for a different count than the question.
6. NICE verify.py: first digits of 32² to 39², the no-carry pairs, no double ends in 1.

## Fixed
1. sol1-small L4, L5 reworded; brief row 3 updated.
2. sol1-big L1 reworded with the reason.
3. variant-answer L3 reworded.
4. sol2 L7 reworded to say it (no extra line); brief updated.
5. meta.json description reworded.
6. verify.py asserts added.
