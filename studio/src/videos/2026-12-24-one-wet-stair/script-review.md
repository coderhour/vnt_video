# Script review: 2026-12-24-one-wet-stair

Blind answer 25 (A) and variant 16 agree with the bank and the script. No bank bug.

1. MUST sol1-parts L2, L3: captions "4 1-steps" / "2 1-steps" read as 41 and 21. Write the counts as words.
2. NICE sol2 L2, L3: the rule needs a count on the ground to give step two its 2 ways, and "the two steps below" can be heard as "two steps down". Give the ground a one, say "the next two steps down".
3. NICE sol2 L6: "ten plus fifteen, twenty-five" sounds like a list. Use short sentences.
4. NICE variant-answer L3: caption "a single 2. 2 ways." puts two 2s together.

## Fixed

1. Both captions now say "four 1-steps" and "two 1-steps".
2. Ground gets a one (brief badge and verify.py assert added); rule line reworded.
3. Line split into short sentences.
4. Caption ends "Two ways."

