# Review

Question re-solved blind: 100 changes + the starting count 0 = 101 (B); variant 50 to 300: 51. verify.py passes. No wrong maths in the scenes.

1. MUST sol1-jump L1 caption: "The count jumps right over 5!" reads as "5 factorial" in a video about factorials. Fix: end it with a full stop.
2. MUST sol1-125 L1 caption: "from 28 to 31. 29 and 30 both vanish" breaks as "31. 29", which reads like a decimal. Fix: write the second pair in words. Same for "5. 3 fives" (L0) and "each. 4 fives" (sol1-range L3).
3. MUST variant L0: the chip "not from 1!" reads as "1 factorial", and the stage is empty for 2 s before it. Fix: show "n from 1 to 500" at once and strike it on "don't start".
4. MUST boards and choice B: when a cell or the B chip changes colour it pops from size 0, so holes run through the board and the answer chip vanishes at the reveal. Fix: pop from 0.8.
5. NICE sol1-range L0: empty stage for 2.5 s. Fix: a "first count: ?" chip on "start", which turns into the 0 cell labelled "first count".
6. NICE split equations: a part that ends in +, x, = or an arrow has no space before the sign ("100+ 20+ 4", "5x 5"). Fix: let KaTeX space it.
7. NICE sol1-range and variant-answer: stacked chips touch. Fix: smaller / further apart.
8. NICE traps E: "every number, 0 to 124?" sits right under the choice chips. Fix: 22 px lower.

## Fixed

1. Caption override ends "right over 5."
2. Caption overrides: "Twenty-nine and thirty", "TWO fives", "THREE fives", "Four fives". Voice and timings unchanged.
3. Chip "n from 1 to 500" from frame 0, struck on "don't start".
4. Board cells and the B chip pop from 0.8.
5. "first count: ?" chip added; it becomes the 0 cell with the label "first count".
6. `EqSplit` adds an empty operand after a trailing operator.
7. sol1-range chips at 48 px; variant-answer chips spaced apart.
8. The traps E header moved down 22 px.
