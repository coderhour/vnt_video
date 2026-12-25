# Script review: 2026-12-24-amy-bo-picky-line
Blind answer 504 (B), variant 14: agree with the bank and the script. Every spoken number, both solutions, all four traps and the brief checked; no MUST.

1. NICE verify.py: the hard-coded fillings of solution 2 did not check that Bo's spots are "not Amy's, not the last" for every Amy spot. Fix: assert the exact set.

## Fixed
1. verify.py asserts Bo's spots = all minus Amy's spot minus the last spot. Narration unchanged.
