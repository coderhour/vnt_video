# Review
1. MUST, sol1-eq, sol1-solve, recap L1: the slid ladder is a sketch (foot +130 px, top −130 px), so it is drawn about a quarter shorter than the dashed start ladder although "25" and "the ladder is still 25" say otherwise. The small sol1-solve copy has no "Not drawn to scale" tag. Fix: draw the true end position (24 out, 7 up) with a ladder of fixed length; both d arrows are then really equal and no tag is needed. It is after the pause, and no 17 is written.
2. MUST, recap L2: the ladder flips on "before", so the picture shows "after" while the voice says "before". Fix: flip on "after".
3. NICE, sol1-start L3: "− 49" shows 1.3 s before "forty-nine" is spoken. Fix: cue on the number.
4. NICE, variant-answer L4: "− 12" shows 0.8 s before "twelve". Fix: cue on the number.
5. NICE, sol1-eq L1: the ground label "7" jumped 34 px down at the scene cut (the figure reserved room for an arrow that was not there yet). Fix: no slide arrows before "d".
6. NICE, sol1-eq L1: both arrows said "d" while the ladder was still moving, when they are not equal yet. Fix: the two d labels appear at the end of the move.

## Fixed
1. New `slid()` helper draws the ladder at fixed length in sol1-eq, sol1-solve and recap L1; tags removed there, equations moved right, "25" added to the small copy, brief.md updated.
2. The recap flip starts on "after"; the start triangle stays up on "before".
3. Cue moved to "forty-nine".
4. Cue moved to "twelve".
5. The arrows are left out until "d", so "7" stays put.
6. The d labels fade in as the ladder arrives.
