# Script review: 2026-12-24-goat-8-shed
Blind answer 53 pi (D), variant 121 pi: both agree. No leftover metres; every wall, radius, area and trap checks out; no early answer.
1. NICE verify.py: "the pieces don't overlap" was only checked through the total area. Fix: test it point by point, for both sheds.

## Fixed
1. Assert added; the script, brief and meta are unchanged.
