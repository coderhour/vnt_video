# Script review: 2026-12-24-two-crossed-squares
Blind answer 18 (choice E), variant 11: both agree with the bank and the script.

1. MUST, sol2 L1: "Every triangle here has a right angle" had no reason, and the whole sort depends on it. Fix: say the lines run only four ways, and any three include a right-angle pair.
2. NICE, intro: "spot them all" never says what to spot when heard without the picture. Fix: "every triangle".
3. NICE, sol1-both L2: did not say why a triangle in both squares needs the top or bottom edge. Fix: "cross it, so we need one".
4. NICE, verify.py: the four directions and the "only two edges cross the wall" claim were not checked.

## Fixed
1. sol2 now opens with two lines giving the reason; brief.md and verify.py line numbers moved by one.
2. Intro reworded.
3. sol1-both L2 reworded, brief.md matched.
4. verify.py checks both claims.
