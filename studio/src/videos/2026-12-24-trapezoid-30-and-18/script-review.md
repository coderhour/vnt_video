# Script review: blind answer 12 (C) agrees with correct_index, script and variant (20)

1. NICE, verify.py: sol2 says it also suits questions about the top triangle; nothing computed that triangle. Fix: assert CDP = 8.

Checked, no change: both solutions complete, traps A to E under their own letters, no leak before the pause, hook, title and variant unlike the siblings.

## Fixed
1. verify.py asserts CDP = 8 = 2/3 of either side triangle.
