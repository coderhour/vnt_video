# Review
Maths, choices, traps, variant and chapter times checked against the question, `verify.py` (35 / 81) and the timeline: all right. No leaks, no parent leftovers. 4:58.

1. MUST, traps card A 12: "only one corner" reads as "holds exactly one corner", but its rectangles grow to hold two (the count is for the bottom-left square). Fix: "bottom-left only".
2. MUST, sol2 L4: the first of the three column blocks shows for only 10 frames (0.3 s), so "three" can't be counted. Fix: step 18 frames each.
3. NICE, sol2 L7–L8: the grid sits bare for 15 s. Fix: both miss bands on L7; on L8 a red miss, then a green hit, on their words.
4. NICE, try1: choice E ends 14 px from the countdown ring. Fix: card and choices 24 px to the left.

## Fixed
1. Label is now "bottom-left only".
2. Column blocks step at 0 / 18 / 36 frames after "three".
3. Bands on L7; red miss on "misses", green hit with ✓ on "hits".
4. Card and choices moved to x = 546.
