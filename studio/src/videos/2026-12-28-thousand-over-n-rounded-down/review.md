# Review

Own answer: floor(1000/31) = 32 and floor(1000/32) = 31, so 31 + 31 = 62 (D). Variant 500: 22 + 21 = 43. Both match the bank and `verify.py`.

1. MUST · sol2 L5: the box labelled "window for 31" slid on and stopped at 33.2 to 34.2, holding n = 34 (its value is 29). Fix: stop at the real window (31.25, 32.26], holding 32, before the label appears.
2. MUST · sol1-drop, sol1-small, sol1-big: the fraction tops touch the border of the "drop" boxes. Fix: more padding, rows moved.
3. MUST · sol1-big L6: the tick on choice D is white on the pale background, so half of it is lost. Fix: green tick badge.
4. MUST · recap: the divider line runs through the N of the square root. Fix: start the line under it.
5. NICE · sol2 L4: the width formula appears with no "where from". Fix: show 1000/v - 1000/(v+1) first.
6. NICE · sol2 L7-L8: the left half is empty. Fix: the two groups with "31 values" each.
7. NICE · traps C: the amber lines sit beside the green D card. Fix: move them to row C.
8. NICE · Figure B: the axis letter n runs into "n = 1 to 31: ...". Fix: put it under the axis.
9. NICE · intro, question: "round down" and "n up to 31" touch the bracket and the break mark; sol1-big choice row ends below y = 860. Fix: small moves.
10. MUST · thumb: the third dot of the dots runs into the "?". Fix: smaller dots, "?" lower.
11. NICE · variant L0 and sol2 L0 start with an empty stage. Fix: card at "Same question", the floor expression during sol2 L0.

## Fixed

1. The window stops on (31.25, 32.26] and holds only n = 32; "window for 31" shows once it is there.
2. More padding in both "drop" boxes, rows below moved.
3. Green tick badge on chip D.
4. The divider starts under the square root of N.
5. Width shown as 1000/v - 1000/(v+1), then 1000/(v(v+1)).
6. Left side shows both groups with "31 values" each.
7. Amber lines moved to row C.
8. n moved under the axis.
9. Labels moved clear; choice row moved up, clear of the axis label 60.
10. Smaller dots, "?" lower.
11. Card starts at "Same question"; the floor expression is on screen in sol2 L0.
