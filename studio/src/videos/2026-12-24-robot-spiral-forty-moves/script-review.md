# Script review: 2026-12-24-robot-spiral-forty-moves

Blind answer (own code) agrees with correct_index, the script and the variant.

1. MUST traps L5: "The west moves undo it all" is not exact: undoing all 200 would leave the robot at 0 (choice A). Say the west total, 220.
2. NICE brief asked L2: a "ruler" contradicts "no ruler or grid before the pause". Use a plain arrow.

## Fixed
1. traps L5 reworded with the west total 220; verify.py checks it.
2. brief asked L2 is an arrow without tick marks.
