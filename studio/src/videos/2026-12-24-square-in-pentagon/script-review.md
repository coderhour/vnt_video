# Script review: 2026-12-24-square-in-pentagon

Blind solve agrees with the bank and the script: 81, choice D; variant 65.

1. MUST sol1-split L1: "splits its 108 degrees in two" sounds like in half (54 and 54); the parts are 90 and 18. Fix: "into two parts" (line + caption).
2. NICE verify.py: the 72 trap and "no right angle" were unchecked. Fix: asserts added.
3. MUST title + thumb hook: title nearly the same as the sibling 2026-12-24-square-inside-pentagon (same figure, asks AEG), thumb hook "Find This Corner" the same as 2026-12-24-pentagon-square-ring. Fix: "How Big Is Angle AGE? | AMC 8 Pentagon Problem", hook "What's at G?".

## Fixed

1. sol1-split L1: "into two parts" (line + caption).
2. verify.py: asserts added.
3. title + thumb hook: "How Big Is Angle AGE? | AMC 8 Pentagon Problem", hook "What's at G?".
