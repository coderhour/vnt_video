# Review: 2026-12-24-one-is-the-mean

Blind solve: 7 + 5 + 3 + 1 = 16 of 84 = 4/21 (B); variant 5 + 3 + 1 = 9 of 35 = 9/35. Both match the bank and the script.

1. MUST sol1-count L4: the off-line "11" only got a small "past 9" at the last moment, and its cross sat on the red arc. Fix: cross beside the ball, "too big! / not on the list" under it, on screen longer.
2. MUST variant-answer L2-L3: the off-line "9" had no label at all, and stayed (red, crossed out) next to "5 + 3 + 1 = 9". Fix: same label as 1, a "gap 4" chip, and the red set leaves before "= 9".
3. MUST sol1-count, variant-answer: sliding balls stood between two numbers while showing one of them. Fix: hop from number to number.
4. MUST sol1-gap L2: "gap = gap" touched the arc and came before the second gap was drawn. Fix: line lower, second arc on "equals", chip after it.
5. MUST traps L4: "4 x 7 = 28" was on screen for under 1 s. Fix: hold it until the count shrinks.
6. MUST traps L6: "only two picks, not three" was on screen for under 2 s. Fix: start it on "eight".
7. MUST asked: the working rows touched the number line, which nearly touched the caption. Fix: rows to the right of the choices, line higher.
8. MUST traps: cards nearly touched the caption, fractions sat tight under the top border. Fix: shorter cards, content lower.
9. NICE sol1-count, variant-answer: "gap 1 · 7" reads as a product. Fix: "gap 1: 7 sets".
10. NICE all equations: uneven spacing ("7 +5 +3"). Fix: same space on both sides of an operator.
11. NICE sol2 L3: no reason on screen for dividing by 2. Fix: "2 orders per pair".
12. NICE intro: the three "?" balls were off centre. Fix: centred over the line.
13. NICE variant-answer L2: the gap 2 hops took under half a second. Fix: slower.

## Fixed

1. Done (shared `TooBig` component).
2. Done.
3. Done; verify.py now checks every drawn set, the undrawn ones, and the ball positions, for 1-9 and 1-7.
4. Done.
5. Done.
6. Done.
7. Done.
8. Done.
9. Done.
10. Done.
11. Done.
12. Done.
13. Done.
