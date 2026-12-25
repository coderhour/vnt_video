# Script review: 2026-12-24-two-bounce-landing

Blind answer 55 = bank answer; variant 43 recomputed from the spoken wording. Every number, Z pair, trap and off-scale coordinate checked.

1. MUST · meta.json pinned_comment · "the angle between n and CD" fits both 55 and 125, and both are choices. Fix: say which side of A and of D.
2. MUST · asked L2 · names the method (carry an angle across) before the pause. Fix: say which way the two marked angles open; this also settles 55 against 125.
3. NICE · brief Thumb · "Where It Lands?" is not good English. Fix: "Landing Angle?".
4. NICE · verify.py · the spoken variant's numbers and the brief's coordinates were not checked against the solved ones. Fix: assert both.

## Fixed
1. pinned_comment names the right of A and the left of D.
2. asked L2 rewritten, brief asked L2 updated.
3. Thumb hook changed.
4. Asserts added.
