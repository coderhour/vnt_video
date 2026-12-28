# Review

Re-solved blind: 13x + 12 = 792 gives x = 60 (D); 99 - 39 = 60; variant 20. `verify.py` passes. All numbers on screen are right, no parent leftovers.

1. MUST intro / question: card and choices only from frame 260. Fix: fade the card in at the end of the intro.
2. MUST sol1-count L1: "1 in every 13" printed over the binomial. Fix: move it below.
3. MUST sol1-climb L2: clock bottom under the caption; the "only 13 works" reason came in the last frames. Fix: smaller clock, earlier label.
4. MUST variant-answer: 10 and the answer 20 stayed about 1 s. Fix: size column that stays, 20 held until "at size four".
5. MUST sol2-flip L3: 60 stayed about 1 s, then an empty screen. Fix: hold it through the first half of L4.
6. MUST sol2-rule: "use 0" box ran past x 1880 as it popped in; the bar pairs had no colour key. Fix: no overshoot, legend, "pile 0" labels.
7. MUST try2: question line under the chapter pill. Fix: y 130.
8. MUST traps L4: stray red dot before the strike, strike cut off. Fix: gate it, chip earlier.
9. NICE sol1-shift L2: "+5" barely seen. Fix: on "grew", held into the next line.
10. NICE sol1-cycle: why prime matters not shown; arrow touched the pill; "one cycle" unclear. Fix: factor line, smaller arc, "remainders in one cycle".
11. NICE sol1-count L2: labels left without their equation. Fix: keep 1287 / 13 = 99.
12. NICE sol1-climb L1 half empty, binomial rows touching. Fix: "size 5 = 99 - size 4" rows, more spacing.
13. NICE sol2-flip L1: "ahead by one" still up while the voice says behind. Fix: +1 / -1 key, "size 5: -1" chip in L2.
14. NICE asked / pause cards: clumsy question wording. Fix: "How many ... sum to a multiple of 13?".
15. NICE variant card half empty; variant working pushed right. Fix: shorter card, two columns.

## Fixed
1-15: all fixed in Composition.tsx, stills re-rendered and looked at. Narration unchanged.
