# Script review: 2026-12-24-two-obtuse-angles-left-out
Blind solve (own code, before opening the files): 12 sides (C), angles 150 each; variant 10. Agrees with correct_index, the script and the variant.

1. MUST sol2 L5: stops at ten triangles without ruling out an eleventh, so the second solution is not a complete argument. Fix: the line now says an eleventh would make each angle 240, too big; the count of sides is its own line (L6); verify.py and brief follow.
2. MUST variant-answer L1: "the missing pair is between 180 and 360" can be heard as each angle. Fix: now "adds up to more than 180, and less than 360"; verify.py checks it.

## Fixed
1. the line now says an eleventh would make each angle 240, too big; the count of sides is its own line (L6); verify.py and brief follow.
2. now "adds up to more than 180, and less than 360"; verify.py checks it.
