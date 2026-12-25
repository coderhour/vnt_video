# Script review: 2026-12-24-six-grid-area-twelve
Blind answer (own code, before opening the files): 34 (D), variant 92. Agrees with the bank and the script.

1. MUST · sol1-shapes:1: the list of pairs gives no reason why it stops. Fix: next is 4 × 3, the last pair turned.
2. MUST · sol2:1: only wide to tall was said; doubling needs tall to wide as well. Fix: say both directions.
3. NICE · sol1-spots:2: why the strip stops at height 4 is not said. Fix: its top edge reaches the top of the grid.
4. NICE · sol1-shapes:2: "six squares across" leaves out standing up. Fix: "six squares each way".
5. NICE · brief intro: two different shapes shown in the intro start the list of shapes. Fix: one shape in two spots.

## Fixed
1. new line; brief renumbered; assert.
2. reworded; assert both ways.
3. new line; brief renumbered; assert.
4. reworded.
5. brief changed.
