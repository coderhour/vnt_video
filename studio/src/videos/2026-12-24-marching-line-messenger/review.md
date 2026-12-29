# Review
Blind solve: 210/(5-2) = 70, 210/(5+2) = 30, total 100 (D); variant 40 + 24 = 64. Script, bank and scenes agree.
1. MUST sol1-forward / sol1-back / sol2 / variant-answer, motion: each leg was stretched to its own voice cue (sol1: 70 s in 76 frames, then 30 s in 75; sol2 225 / 311; variant 77 / 191), so the messenger and the line slowed down 2-4 times on the way back. Fix: one `PACE` (0.5 s of story per frame) for both legs.
2. MUST sol2 L3-L4: "t = 70" is on screen under 1 s (cleared when L4 starts). Fix: keep it through L4, the 5 x 70 and 2 x 70 rows go in a right column.
3. MUST question: the card's highlights change the text weight, so the words reflow and the card grows to 5 lines, touching the choices. Fix: highlight without changing the layout.
4. MUST try1 / try2: the ground line runs through the countdown ring. Fix: shorter ground.
5. MUST thumb: the messenger is drawn below the ground. Fix: ground under the messenger.
6. NICE sol2 L6: 7n = 210 comes with no "where from". Fix: side note "add 5n, take away 140".
7. NICE sol1-forward: "3" shows under 2 s; tiny one-second bars, "+5" crowds the title, a stray line over the 3. Fix: keep the row, bigger bars, no line.
8. NICE sol1-back: the "2" shows before it is said; road and "leg 1" chip jump between the two legs; "leg" chips touch (also in asked). Fix: cue, same position, more space.
9. NICE traps: the lower half of the card is empty; "the front runs away" sits far from its row. Fix: the road plays each trap's story; note moved, "the front moves away" as spoken.
10. NICE "210 +2t" / "350 -5n" spacing; the answer boxes sit far from "=". Fix: binary spacing, boxes moved left; variant "120 / 5 =" starts at "that takes".
## Fixed
1. One `PACE` for every run; measured on stills: out 100 m vs 40 m in 20 s (5 : 2), back 50 m vs 20 m in 10 s. `verify.py` asserts no leg is timed on its own.
2. t = 70 stays through L4; 5 x 70 and 2 x 70 at the right until L8.
3. Highlight no longer changes weight or padding; card stays 4 lines.
4. Ground ends at x 1320 on both pause cards.
5. Thumb: messenger stands on the ground.
6. Side note added next to 7n = 210.
7. 5 - 2 = 3 stays; bars twice as long, stray line removed.
8. "5", "+ 2 =", "7" each on their word; road and chip keep their place; chips 105 / 100 px apart.
9. Road plays each trap's story; note next to its row, "the front moves away".
10. Spacing, boxes and the 120 / 5 cue done.
