# Script review: 2026-12-24-four-copies-of-itself
Blind answer 72 (C) agrees; variant 75 agrees (own code).
1. MUST sol2 line 4: "that long side is exactly the big short side" gives no reason (a piece has two sides, 3 and w). Fix: a piece is 3 by w, so the 6 must be w.
2. MUST variant-answer line 4: same gap for the 5. Fix: 9 pieces share 15, each is less than 2 wide, so the 5 is the big short side; "Fifteen times five is…" on its own line.
3. NICE verify.py: assert both of these steps.

Hook, title and variant compared with both nearest videos and the other four of group 57: all different.

## Fixed
1. Line replaced, brief sol2 line 4 updated.
2. Line replaced and split, brief variant-answer lines and the "not before" line numbers updated.
3. Asserts added.
