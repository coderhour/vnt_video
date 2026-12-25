# Script review: 2026-12-24-hands-meet-after-four

Blind answer C, 21 9/11: agrees with the bank and the script. Variant 10 10/11: agrees. No leak before a reveal; every trap recomputed.

1. **MUST** traps L2: "The minute hand only goes from twelve to four" is false: it ends a little past the 4. Fix: compare the two head starts instead.
2. **MUST** sol2 L3: eleven catches stated with no reason. Fix: "Twelve minus one is eleven".
3. **MUST** sol2 L8: "when the hands start together" is untrue here (4:00). Fix: "when the hands keep meeting, because every wait is the same".
4. **NICE** sol2 L5: why the fourth catch is ours was only asserted. Fix: each wait is a bit over an hour, so catch four is in the 4 o'clock hour.
5. **NICE** verify.py, brief.md: follow the new lines. Fix: asserts and scene notes updated.

## Fixed
1. traps L2: compare the two head starts instead.
2. sol2 L3: "Twelve minus one is eleven".
3. sol2 L8: "when the hands keep meeting, because every wait is the same".
4. sol2 L5: each wait is a bit over an hour, so catch four is in the 4 o'clock hour.
5. verify.py, brief.md: asserts and scene notes updated.
