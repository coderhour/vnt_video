# Review

Re-solved with exact fractions: water 8, 6, 9/2, 27/8, 81/32. More than 3/4 juice = water under 3; 27/8 > 3 > 81/32, so 4 (C). Variant: 12, 6, 3, 3/2 against 2, so 3.
Water never equals the goal (3 or 2), so "at least" would give the same step; the scenes say "more than" / "<" throughout. verify.py OK. Bar widths and goal lines match the fractions.

1. MUST sol1-steps, sol2, variant-answer: stacked fractions as row values ran into the next row (4 1/2 on 3 3/8, 7 1/2 on the step 3 bar, 1 1/2 on 3). Fix: one-line values.
2. MUST sol1-steps last row, sol2 step 4: no value label. Fix: room beside the goal line.
3. MUST sol1-steps, variant-answer: the value sat inside the red dashed "what left" box, so "6" read as the amount that left. Fix: keep it right of the box, then slide it to the bar.
4. MUST sol1-water, variant-answer: the whole bar was juice orange before the water appeared, and juice had no name anywhere. Fix: neutral drink colour first, "juice" and "water" named on bars and tables.
5. MUST traps D: the red strike crossed out a true equation (1/4 x 8 = 2) and hit the fraction; the 3 was on screen under 1 s. Fix: no strike, "of the starting water" / "of the whole pitcher", held into the next line.
6. MUST question, pause, sol2: "first time" chip, countdown ring and goal line ran under the caption; the pitcher touched the question card. Fix: move up / shrink.
7. NICE sol1-steps: the 2 and 1 1/2 taken away had no "where from". Fix: show 1/4 x 8 = 2 and 1/4 x 6 = 1 1/2.
8. NICE sol1-steps: the last row still said "next step" after the answer. Fix: "step 4" with the reveal.
9. NICE sol1-water, sol2, variant: equations packed tight, "=?" without a space. Fix: spread out.
10. NICE traps A, B: nearly empty card, B's strike stopped halfway. Fix: story line stays while the sum appears, strike covers the row.
11. NICE intro, thumb: loop arrow crossed the pitcher's spout. Fix: smaller pitcher.
12. NICE verify.py did not check the drawing. Fix: asserts on bar widths and goal lines.

## Fixed

1. Values are one line of text; no row touches another.
2. "just over 2 1/2" right of the 3-cup line, "almost 9 1/2" right of the step 4 bar; other juice values inside their bars.
3. Value stays right of the dashed box, then slides to the bar.
4. Neutral bar first; "water" / "juice" on the bars and above every table.
5. Strike removed, both quarters named, the 3 stays about 3 s.
6. Chips at y 690, ring up, table rows closer, small pitchers clear of the card.
7. Both quarters shown, on their words.
8. Label changes to "step 4" with "4 steps".
9. Two columns in sol1-water, wider rows elsewhere, "= ?" spaced.
10. Done.
11. Done in both.
12. Asserts added, none removed; verify.py OK.

No narration change. All line-end and mid-line stills and the thumb re-rendered and read after the main edit; after the last one (sol2 values inside the bars) all mid-line stills and the line ends of sol2 and its neighbours were read again.
