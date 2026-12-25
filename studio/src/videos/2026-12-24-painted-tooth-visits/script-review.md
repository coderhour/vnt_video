# Script review: 2026-12-24-painted-tooth-visits
Blind solve (own code) agrees with correct_index, the script and the variant.

1. MUST sol2 L6: "visits every block before it repeats" stated the result without a reason. Say when the paint gets home: after 7 steps.
2. NICE brief Thumb: "Follow the Paint" is the name of solution 1. Use a hook that names no method.
3. NICE verify.py: the block argument (step 5 on a ring of 7) was not computed.

## Fixed
1. sol2 L6 now says it takes seven steps to get back to the start; brief sol2 L6 matches.
2. Thumb hook "Who Gets Painted?".
3. Assert added.
