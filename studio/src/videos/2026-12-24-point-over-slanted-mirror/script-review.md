# Script review: 2026-12-24-point-over-slanted-mirror

Blind answer (1, 6) = B, agrees with the bank and the script. Variant coded from its wording: (9, 1), agrees.
Checked: every step of both walks, the 45° turn, the five choices, halfway points (3, 4) and (3, 3).

1. MUST: brief, Thumb. Hook "Not Just a Swap" rules out choice C, the swapped point (2, 5). New hook.
2. NICE: sol1-walk L4. Why left and up, not right and down? Say the point is below the mirror.
3. NICE: brief, sol1-walk L3. The lit square had the corner (3, 4), the meeting point, before sol1-land L2. Use another square.
4. NICE: verify.py did not check the turn "down becomes left", the side of the mirror, or the path points before the reveal.

## Fixed
1. Hook is now "Flip This Point", with a warning not to mention a swap.
2. Line reworded, with a caption.
3. The square is now (1, 2) to (2, 3).
4. Asserts added; verify.py passes.
