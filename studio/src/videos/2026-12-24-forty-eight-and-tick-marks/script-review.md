# Script review: 2026-12-24-forty-eight-and-tick-marks
Blind answer (own code) agrees with the bank, the script and the variant. Variant 34 from coordinates.

1. **MUST** recap L3: "pick your own base angle" fails from 66 degrees up: angle BAC is then 48 or less and D is not on BC. Fix: "Pick your own base angle under sixty"; verify.py asserts the range.
2. **NICE** intro: nearly the hook of 2026-12-24-two-equal-pairs-at-d ("Angles B and C stay secret. Can you still find x?"). Fix: new hook "A marked angle up top, a mystery below. How big is x?"; brief intro changed.
3. **NICE** brief, not on screen too early: the half-of-48 hint was banned until the traps, but sol1-close L3 says it. Fix: ban now ends at sol1-close L3.

## Fixed
1. "Pick your own base angle under sixty"; verify.py asserts the range.
2. new hook "A marked angle up top, a mystery below. How big is x?"; brief intro changed.
3. ban now ends at sol1-close L3.
