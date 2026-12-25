# Script review: 2026-12-24-random-grid-square
Blind answer 13/63 (C), variant 4/15: both agree. All spoken numbers, both solutions and the four trap stories checked.

1. MUST brief.md sol1-widths: says the scene has 7 lines, it has 6. Fix: "6 lines".
2. NICE variant:1: "picked at random" never says each rectangle is equally likely, as the main question does. Fix: say it.
3. NICE verify.py: several spoken numbers (traps, variant sizes) were typed constants, not read from the narration. Fix: assert the lines.

## Fixed
1. brief line count corrected.
2. variant:1 reworded (new voice line).
3. verify.py now compares the spoken numbers with the computed ones.
