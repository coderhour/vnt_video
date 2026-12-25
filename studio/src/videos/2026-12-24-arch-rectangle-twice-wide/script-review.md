# Script review: 2026-12-24-arch-rectangle-twice-wide
Blind answer 36 (C), variant 60: agree.

1. MUST, area L1: says "thirty-six" two lines before the reveal. Fix: "six times six"; area L3 repeats it that way.
2. NICE, triangle L2: "the center is in the middle" of what? Fix: "halfway along the bottom side".
3. NICE, traps L3: "the corner's distance" from where? Fix: "the distance from center to corner".
4. NICE, verify.py: B inside the arc and D outside were only implied. Fix: assert both distances.

## Fixed
1. area L1 and L3, caption, brief and verify.py changed.
2. triangle L2 reworded.
3. traps L3, caption and brief row reworded.
4. Asserts added.
