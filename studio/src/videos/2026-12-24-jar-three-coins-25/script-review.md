# Script review: 2026-12-24-jar-three-coins-25
Blind answer 3/20 (C), variant 8/35: both agree with the script and the bank (own code, all 20 and 35 groups).
1. NICE brief.md Thumb: "Will They Match?" says nothing about this question (nothing has to match). Fix: "Hit the Target?".
2. NICE verify.py: trap lines are only checked as constants, not against the spoken text. Fix: derive the spoken fractions and counts.
No MUST: every line, trap letter and count is right; no leak.

## Fixed
1. Thumb hook changed.
2. Asserts for the four trap lines added.
