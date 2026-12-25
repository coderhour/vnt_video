# Script review: 2026-12-24-box-360-least-wrap

Blind answer agrees: 312 (A), variant 144. Every line, trap and brief coordinate checked.

1. MUST · sol2 L5: the list stops at edge 20 with no reason ("only make it worse"). Fix: give the reason: longer boxes get thinner; brief L5 updated, verify.py asserts the surface strictly grows from 20 up.

## Fixed
1. give the reason: longer boxes get thinner; brief L5 updated, verify.py asserts the surface strictly grows from 20 up.
