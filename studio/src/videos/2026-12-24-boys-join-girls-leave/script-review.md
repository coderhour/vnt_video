# Script review: 2026-12-24-boys-join-girls-leave

Blind answer (own code) agrees with correct_index, the script and the variant.

1. MUST sol2 L5: "five k equals four y. So four goes into k" skips the reason (4 and 5 share no factor).
2. MUST variant-answer L2: "eleven k equals three y, and three goes into k" skips the reason (3 does not go into 11).
3. NICE traps L5: "we need a multiple of ten" has no "where from": the start gives 10k points.

4. MUST sol2 L2: "the class total never changes" sounds like the number of students, which does change. Say "the point total".

## Fixed
1. sol2 L5 gives the reason; "k is four" moved to L6.
2. variant-answer: the reason opens L3.
3. traps L5 says the start gives 10k. verify.py and brief.md updated to match.
4. sol2 L2 now says "the point total never changes".
