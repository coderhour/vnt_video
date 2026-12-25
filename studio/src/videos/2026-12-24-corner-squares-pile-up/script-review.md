# Script review: 2026-12-24-corner-squares-pile-up
Blind solve (own code): 24 = choice D, variant 60; both agree. Every spoken number, rule and trap story checked by hand or code.

## Findings
1. NICE | traps:4 | ended on "thirty-two minus eight" without the result | fix: "take four off twice. That leaves twenty-four." (brief and verify too)
2. NICE | sol1-count:1 | "reach it" is weaker than what is needed (cover the whole piece) | fix: "cover it"
3. NICE | verify.py | which squares cover which piece was not asserted | fix: added asserts for side, center and corner pieces

## Fixed
1. traps:4: done.
2. sol1-count:1: done.
3. verify.py: done.
