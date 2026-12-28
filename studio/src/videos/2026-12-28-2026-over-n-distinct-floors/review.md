# Review

Re-solved: 45 values for n = 1 to 45, then 44 down to 1: 89 (D). Variant 17 + 16 = 33. verify.py passes. Bank answer right.

1. MUST sol2 L5: the box labelled "window for 44" slid over several n and stopped on n = 48; the real window holds only n = 46. Fix: true-scale window for 40 (n = 50), numbered line.
2. MUST sol2 L6: the "window for 45" box was drawn off its true place. Fix: true-scale window for 50 (n = 40), numbered line.
3. MUST sol1-small L3: "45 different values" printed over the 1980 of the fraction. Fix: own row.
4. MUST sol1 plot: the "value" axis label was hidden behind the chapter pill. Fix: "value 101" at the axis top.
5. MUST sol1-big L6: choice row ran past x 1880; the tick on D was white on the light background. Fix: row moved, tick on a white disc.
6. MUST question: choices complete only after frame 260. Fix: card and choices come in at the end of the intro line.
7. MUST sol1-big L4-L6: "... down to 1" covered dots, the dashed line struck the 45 label. Fix: moved both.
8. NICE question and variant-answer: maths touching the chapter pill; drop box tight around its fraction. Fix: moved, padding.
9. NICE sol2 L7-L8: left half empty, 44 and 45 without a "where from". Fix: two count labels, figure stays; same green label in sol1-big L6.
10. NICE variant-answer: 272 < 300 and 306 > 300 without their meaning. Fix: "drop > 1" and "drop < 1" tags.
11. NICE traps: vague labels and unlabelled dots. Fix: clearer words, "n = 45" at the dot.
12. NICE thumb: the dots touched the last tile. Fix: smaller.

## Fixed
1. Done, asserted in verify.py.
2. Done, asserted in verify.py.
3. Done.
4. Done.
5. Done.
6. Done, everything up by frame 235; the strip no longer redraws at the cut.
7. Done.
8. Done.
9. Done.
10. Done.
11. Done.
12. Done.
