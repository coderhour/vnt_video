# Script review: 2026-12-24-pick-till-sure-twenty
Blind answer 15 (D), variant 17: both agree. Chains, boxes, the 14-number dodge and the four trap stories checked.

1. NICE sol2:3: "Eight numbers are left over" has no "where from". The line has recorded voice (pigeonhole video), so show 20 - 12 = 8 on screen (brief).
2. NICE verify.py: the spoken chains (main and variant) were not read from the narration. Fix: assert the lines.

## Fixed
1. brief.md sol2:3 shows 20 - 12 = 8.
2. verify.py now compares the spoken chains and numbers with the computed ones.
