# Script review: 2026-12-24-hexagon-square-corner-odds

Blind answer 3/5 = E; variant recomputed: 112/560 = 1/5. Every count, angle and trap checked.

1. NICE title: "AMC 8 Odds" (odds are not a probability). Fix: "3 Hexagon Corners: Right Triangle? | AMC 8 Probability", in narration.json and meta.json.
2. NICE verify.py: "a right angle always faces a side through the center" and the list of gap triples were not checked. Fix: asserts for 6 and 16 corners.

## Fixed

1. title: applied as written above; lint OK, verify.py passes.
2. verify.py: applied as written above; lint OK, verify.py passes.
