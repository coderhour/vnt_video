# Script review: 2026-12-24-tilted-square-two-lines

Blind answer 62 = bank answer; variant 67 recomputed from the spoken wording. Every number, Z pair, trap and off-scale coordinate checked.

1. MUST · meta.json pinned_comment · "the angle between CB and n" fits both 62 and 118, and both are choices. Fix: say the right of A and of C.
2. MUST · variant L3 · same ambiguity as heard (67 or 113). Fix: say that x is still on the right of C.
3. NICE · meta.json description · "what angle does it make" (the square? which side?). Fix: name the next side.
4. NICE · verify.py · the spoken variant's numbers and the brief's coordinates were not checked against the solved ones. Fix: assert both.

## Fixed
1. pinned_comment names the right of A and of C.
2. variant L3 rewritten.
3. Description reworded.
4. Asserts added.
