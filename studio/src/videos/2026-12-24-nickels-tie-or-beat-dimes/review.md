# Review: 2026-12-24-nickels-tie-or-beat-dimes

Own solve first: rows 7 + 6 + 4 + 2 + 1 = 20 (A), variant 6 + 4 + 3 + 1 = 14. Agrees. `verify.py` ok.

1. MUST sol1-pairs L3: one "15¢" chip beside THREE pairs (45¢). Fix: a 15¢ chip under each pair.
2. MUST sol1-pairs L4: the "left" box holds 3 pairs + 3 nickels = 60¢: never an amount left (100, 75, 50, 25, 0), and a fourth 15 would fit. Fix: 3 pairs + 1 nickel = 50¢ (assert in verify.py).
3. MUST thumb: heaps of 9 N + 10 D = $1.45 under a "$1" tag; the tag is clipped at the top and touches a coin. Fix: 6 N + 7 D = $1 (breaks the rule, so no valid mix), tag inside the frame.
4. MUST asked L1: "more D ✗" is on screen for 13 frames, "more N ✓" under 1 s, then an empty card. Fix: hold the three cards until "if you use" in L2.
5. MUST asked: no coin figure until "tie" (4 s empty). Fix: the three named coins at the start.
6. MUST pauses + variant: 5¢ / 10¢ coins have no name or letter, so only colour and size link them to N and D of the rule. Fix: "nickel", "dime", "quarter" under them.
7. MUST sol1-rows L1: 7 × 15 = 105 is gone after 1.3 s, its cross after 1 s; the cross also marks a true equation. Fix: hold through L2, "too much" instead of the cross.
8. MUST sol2-bad L1: "6 N" is gone after 1.4 s. Fix: hold into L2.
9. MUST traps L1: the cross comes before its card, and covers the ≥. Fix: card at "drops", greyed at "rule", cross on the corner.
10. MUST answer rows: the 20 chip shrinks to nothing when it turns green and the row jumps. Fix: small bump, room kept for the ✓.
11. MUST traps choice row and the table headings sit against the chapter pill. Fix: all moved down.
12. MUST try2: "How many combinations?" touches the countdown ring. Fix: moved left, under the 80¢ card.
13. NICE sol1-rows L5: "only one fifteen fits" has no working on screen. Fix: 1 × 15 ≤ 25.
14. NICE sol1-pairs L1: empty for 4 s. Fix: a big Q "biggest coin first", then 0–4 quarters drawn in the rows.
15. NICE traps: 29 − 4 and 29 − 5 without their results; "dimes win by one" for 1.2 s. Fix: = 25, = 24; starts at "but".
16. NICE try1: the question card almost touches "Pause & try it!". Fix: narrower card.
17. NICE recap L1: "in the rest" for 0.8 s; intro: first frames empty. Fix: both earlier.
18. NICE unused parent helpers (Slots, W). Fix: deleted.

## Fixed

1. A 15¢ chip under each pair, in L3 and L4. Done.
2. Box = 3 pairs + 1 nickel = 50¢, label "an extra nickel fills the gap", asserted in verify.py. Done.
3. 6 N + 7 D = $1, tag inside the frame and clear of the coins, asserted in verify.py. Done.
4. Cards held into L2 ("more D" now about 2.7 s). Done.
5. Named coins from the first frame of the scene. Done.
6. Names under the 5¢, 10¢ and 25¢ coins in try1, variant and try2. Done.
7. Both products held through L2, "too much" label. Done.
8. Held until "that's four". Done.
9. Card, then grey, then the cross on the corner. Done.
10. Small bump, room kept for the ✓. Done.
11. Choice row, headings and tables moved down. Done.
12. Chip under the 80¢ card. Done.
13. 1 × 15 ≤ 25. Done.
14. Big Q and the 0–4 quarters in the rows. Done.
15. = 25, = 24; "dimes win by one" from "but". Done.
16. Card 1260 wide. Done.
17. Both earlier. Done.
18. Deleted. Done.
