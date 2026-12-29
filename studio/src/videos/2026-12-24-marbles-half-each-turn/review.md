# Review: 2026-12-24-marbles-half-each-turn

Blind solve before opening the scenes: (16,16,16) <- (8,8,32) <- (4,16,28) <- (8,14,26). Ann = 8 = B, agrees with the bank. Variant 12. verify.py passes.

1. MUST variant-sol L2-L3, trays: when Dan's start 12 lands, Eve and Fay still show 12 and 13 (their counts AFTER Dan's turn), so the trays read 12, 12, 13 = 37 marbles, not 31. Fix: "?" at "plus", then 9 and 10 once 12 is said, in the trays and the start row.
2. MUST asked L1, trays: "Ann keeps 1/2" and the 1/4 gifts (her FIRST turn) are drawn on trays showing the final 16s, as if she halves 16. Fix: trays go back to "?" when L1 starts.
3. MUST sol2 L6: the tip line touches the caption box (y 845 vs 848). Fix: both equations on one row, tip moved up.
4. MUST variant, try2: the "Your turn!" chip sits against the chapter pill and repeats it. Fix: remove the chip, move the try2 card up.
5. NICE variant-sol L0: both 4-gifts land on "nine", and Fay jumps to 16, while Eve still shows 10 until "six". Fix: Eve's gift lands on "six", Fay changes then.
6. NICE question, asked: the giver ring touches the name label ("1/2", "Ann"). Fix: 12 px more gap.
7. NICE try1, try2: "Pause & try it!" starts 10 px from the question card. Fix: narrower card.
8. NICE sol2 L0: only the word "Ann" on screen for about 3 s. Fix: an empty dashed bar from frame 0.
9. NICE sol2: the "from Ben" label crowds Ben's 16. Fix: Ben's bar 20 px lower.
10. NICE thumb: Cy's ring is cut off at the right edge, and the arrowheads don't follow their arcs. Fix: trays 5 px left, heads turned to the arc.

Font sizes: the grep over Composition.tsx was run to the end, the smallest is 48 px.

## Fixed

1. Eve's and Fay's trays and start cells go "?" at "plus", then 9 and 10 after "Twelve marbles!" (12 + 9 + 10 = 31).
2. asked L1 trays show "?".
3. sol2 equations share one row, the tip is at y 742, clear of the caption.
4. "Your turn!" chip removed (and the unused Chip component), try2 card at y 140.
5. Eve's gift lands on "six", Fay turns 16 then.
6. Name labels 12 px further from the trays.
7. Pause cards 1300 px wide.
8. Dashed empty bar from frame 0 of sol2, faded out once the bar is full.
9. Ben's bar at y 450.
10. Thumb trays moved 5 px left, arrowheads follow their arcs.
