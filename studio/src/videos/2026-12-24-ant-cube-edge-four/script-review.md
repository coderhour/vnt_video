# Script review: 2026-12-24-ant-cube-edge-four
Blind solve: 80, variant 125; agrees with the bank and the script.

1. NICE, sol1-pyth L2: "three or more faces only comes out longer" was not checked by verify.py. Fix: assert it.

## Fixed
1. verify.py checks front -> right -> top trips: always above 80, nearing it only as the crossing slides to G.
