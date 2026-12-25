# Script review: 2026-12-24-slide-into-quarter-turn

Blind answer (4,4) = C; variant recomputed: (5,5). Every step, line and trap checked.

1. NICE sign-off: "find its center" can mean the shape's own center. Fix: "find the center of the turn".
2. NICE variant caption: "ninety-degree" while the question caption shows digits. Fix: "90-degree".
3. NICE verify.py: the spoken walks were typed, not derived. Fix: derive them; check all three corner distances.

## Fixed

1. sign-off: applied as written above; lint OK, verify.py passes.
2. variant caption: applied as written above; lint OK, verify.py passes.
3. verify.py: applied as written above; lint OK, verify.py passes.
