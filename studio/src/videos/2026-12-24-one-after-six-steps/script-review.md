# Script review (phase 1)
Blind solve agrees with `correct_index`, the script and the variant answer.

1. MUST sol2-first L4: 64 and 10 were only checked, with no reason why no other start first reaches 1 at step six. Trace back from 8 instead: 16, then 32 or 5, then 64 or 10.
2. NICE verify.py: assert the first-visit lists for steps 3 and 6 by brute force.

## Fixed
1. Line, caption and brief changed.
2. Asserts added.
