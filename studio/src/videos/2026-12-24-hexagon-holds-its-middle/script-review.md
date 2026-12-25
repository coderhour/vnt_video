# Script review: 2026-12-24-hexagon-holds-its-middle
Blind answer 1/10 (B, 2 of 20), variant 2/5 (14 of 35): both agree with the script and the bank (own code).
1. MUST variant-answer L2: "every gap must be three or less" only says what is needed; counting all 14 also needs that this is enough. Fix: "the center is inside exactly when every gap is three or less" (half a lap or more was ruled out in Solution 2).
2. MUST variant-answer L3: "so one gap is three", but in 3, 3, 1 two gaps are three. Fix: "at least one gap".
3. NICE sol1-sort L6 and sol2 L6: "every other corner" can be heard as "all the other corners". Fix: "skip one corner each time".
4. NICE sol1-sort L3: "all different" had no reason. Fix: a triangle can't hold two opposite pairs.
6. NICE 47 lines, one over. Fix: merge the two choice E lines.
5. NICE verify.py: trap lines and item 4 not checked. Fix: asserts.

## Fixed
1. Line reworded, caption too.
2. "At least one gap is three."
3. Both lines reworded.
4. Reason added to the line and the brief.
5. Asserts added.
6. Choice E is one line now.
