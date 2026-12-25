# Script review: 2026-12-24-four-mirror-shading

Blind answer 15 (D), variant 9: both agree with the script (own code, every union of mirror groups).

1. MUST sol1-total:0 "Now every group is full" is false: the four side middles are a group and stay white (sol2 says so). Say that no group is partly shaded.
2. NICE traps:1 "that top row square": two squares in the top row are shaded. Say which one.
3. NICE verify.py: assert the finished grid itself (21 shaded, four lines, no group partly shaded).

## Fixed
1. sol1-total:0 reworded; brief sol1-total:0 agrees.
2. traps:1 now says "the top row square by the corner".
3. Assert added.
