# Script review: 2026-12-24-triple-the-shortest-50

Blind answer (own brute force) = script answer = `correct_index`; variant recomputed from its spoken wording: agrees.

1. **MUST** traps L3-4: skipping check one lets in both 7 and 8, so the story as told does not give exactly 7. Fix: "...and took the first triangle that closes", then its three sides.
2. **NICE** verify.py: that trap was only a constant check. Fix: the list of closing tries [7, 8] is derived.

## Fixed

1. traps L3-4: done.
2. verify.py: done.
