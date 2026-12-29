# Review: 2026-12-24-one-wet-stair

Solved again by listing the climbs: he must stand on 4 and 6; 1111, 211, 121, 112, 22 = 5 ways up four steps, so 5 x 5 = 25 (A). Variant: 5 to 7, 8 x 2 = 16. verify.py agrees.
Checked right: 10 steps with the puddle on 5, 9 steps with it on 6, 8 steps in trap B, every sample hop, every count badge (1 1 2 3 5 0 5 5 10 15 25; variant 3 5 8). No parent numbers left.

1. MUST sol1-jump L2, variant-answer L1: Eli flies 0 to 3 and 0 to 5 in one hop, which the rules forbid. Fix: he hops 0, 1, 3 and 0, 1, 3, 5.
2. MUST variant: the card lines light up in the wrong order ("Moves" when the voice says step six is wet, "Step 6 is wet" on "same moves"). Fix: reorder the card to the voice.
3. MUST recap card 1 "Split at the wet step" (and the Solution 1 chapter name) is exactly trap D's mistake; the voice says to split at the steps every climb must use. Fix: "Split at must-use steps"; chapter "split around the wet step".
4. MUST asked L1: "= 10" is gone after under 1 s. Fix: hold it into L2; the same for the 2-then-1 chips into L3.
5. MUST sol2 L5: "0 + 5 = 5" is on screen about 1 s. Fix: a list of rows that stays.
6. MUST traps C: "= 40" is gone after 1 s; D's equations stay under the C heading. Fix: hold C until B's number, end D in one go before C's number.
7. MUST bands are painted over the "wet" tag, the puddle and the house (tag washed out in 6 stills). Fix: draw bands behind them.
8. MUST question and variant cards: dimmed text at 35% is too faint to read. Fix: 60%.
9. NICE sol2: the card says "1 below + 2 below" but every sum is said and written the other way round, and 10 and 15 have no "where from". Fix: "2 steps below + 1 step below", rows for steps 8 and 9 too.
10. NICE "wet" tag nearly touches the 4 to 6 arc. Fix: raise it, "Splash!" above it.
11. NICE sol1-jump L3: Eli never makes the jump the voice describes. Fix: he hops to 6.
12. NICE arcs are drawn across Eli's face. Fix: Eli on top.
13. NICE uneven spacing in "1 +3 +1 = 5" and "5x 1x 5"; asked equation starts left of the card.
14. NICE traps B: the cross touches step 6 of the short stair. traps E: "forgot step 5" should be "forgot the wet step".
15. NICE short-lived arcs: question L1 two-step, variant-answer 1 + 1; recap card 3 before the sign-off.

## Fixed

1. Eli hops 0, 1, 3, 4, 6 and 0, 1, 3, 5, 7; verify.py asserts every drawn route (1 or 2 steps, never the wet one).
2. Variant card reordered to the voice.
3. Recap card "Split at must-use steps"; chapter "Solution 1: split around the wet step" (narration, timeline, meta, script.md; no line re-voiced).
4. "= 10" and the 2-then-1 chips stay 2 s.
5. Sums for steps 6 to 10 are a list of rows that stays.
6. D ends before C's number; C stays until B's number (2 s).
7. Bands are drawn behind the puddle, house and tag.
8. Dimmed text at 60%.
9. Card "2 steps below + 1 step below", rows 5 + 5 = 10 and 5 + 10 = 15 added.
10. Tag raised, "Splash!" above it.
11. Eli jumps to 6 with the voice.
12. Eli drawn on top of the arcs.
13. Even spacing in both equations; asked equation inside the card's width.
14. Cross raised; "forgot the wet step".
15. Arcs and recap card 3 stay longer.
