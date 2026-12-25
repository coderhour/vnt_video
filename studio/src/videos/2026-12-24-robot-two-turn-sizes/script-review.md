# Script review: 2026-12-24-robot-two-turn-sizes
Blind answer 6 = bank (B). Variant coded from its wording: 8. Every spoken direction, sum and trap checked by simulation.

1. NICE variant-answer L3: "no sooner" skips the stop after walk 1. Say it is a meter away.
2. NICE brief, "Not on screen early": bans 120° until sol1-cancel, but sol1-list L1 speaks and draws it. State when each item may appear.
3. NICE verify.py: brief corner coordinates and several spoken sums were not matched. Add asserts.

## Fixed
- 1: new line "And no sooner. After one walk, it's a meter away."; brief L3/L4 updated
- 2: brief rewritten item by item
- 3: asserts added
