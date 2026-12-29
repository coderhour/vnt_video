# Review: 2026-12-24-next-bus-passes-eli

Own answer before opening the scenes: space 5 miles, gain 20 mph, 15 min (D); variant 10 miles / 25 mph = 24 min. verify.py passes.

1. MUST traps B: the buses stood still while Eli rode off, so the bike outran 30 mph buses. Fix: in "10 min" the buses go one space (600 px) and Eli 200 px; the next bus is where he started and he is still ahead.
2. MUST sol2 L1-3: the first bus faded out on the road, the next one popped up at the mark, and Eli's speed halved between the two phases. Fix: one clock for all three (buses go 3x Eli's distance).
3. MUST intro: both buses braked to a stop while Eli kept rolling. Fix: steady 9 px / 3 px per frame, equal bus spacing.
4. MUST sol1-gain, sol1-space, traps C, variant-answer: fraction rows ran into the row above (the 5/20 numerator touched "30 - 10") and one touched the chapter pill. Fix: rows side by side or further apart.
5. MUST sol2: the 1/3 overlapped Eli's time bar. Fix: smaller and lower.
6. MUST figure A (question, variant): "30 mph" and "10 mph" touched their arrowheads. Fix: longer arrows, labels shifted.
7. MUST variant, try2: "Your turn!" touched the card; try1 card was tight under the chapter pill. Fix: moved.
8. NICE variant-answer: the 24 badge sat on the caption. Fix: beside its row.
9. NICE sol1-space: "same speed" touched an arrowhead. Fix: raised.
10. NICE sol2: the catch-up line was drawn over Eli, and "10 min" showed before the bus reached the mark. Fix: line behind the road, chip on "minutes".
11. NICE traps: the A and E figures stayed under the next trap's chip. Fix: held 40 frames, "20 min" still shows 2 s.
12. NICE pause cards: the road ran behind the countdown ring. Fix: ends before it.
13. NICE recap: heading tight on the first formula. Fix: spaced.
14. NICE verify.py: no check on the road motion or the variant's figure. Fix: asserts added.

Checked, no change: wheels never turn, so nothing can flicker; everyone faces and moves right; sol1-gain ends level (1500 px vs 500 px = 3 : 1); trap C is 4 : 1; the thumb ("Right Behind You!") shares no word with the title.

## Fixed
1. buses and Eli share one ride value, 600 : 200 px.
2. d = Eli's ride, buses 3d; at the mark after 90 frames, level after 45 more.
3. steady 3 : 1 speeds.
4. rows re-spaced in all four scenes.
5. 1/3 clear of the bar.
6. labels clear of the arrowheads.
7. chip and cards apart.
8. badge moved to the right of the 24 row.
9. label raised.
10. line behind, chip later.
11. windows shortened.
12. road shortened.
13. heading raised.
14. asserts for the motion ratios and the variant's figure.
