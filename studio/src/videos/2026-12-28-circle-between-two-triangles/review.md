# Review: 2026-12-28-circle-between-two-triangles
Own answer before opening the scenes: 84 · r/(2R) = 84 · 16/65 = 1344/65 (A). Variant 60/13. verify.py passes. No wrong number, letter or equation on screen, no parent leftover, no "AMC 8".

1. MUST sol2-shoelace: "÷2 = 1344/65" ran through its green box; the terms vanished and left a half-empty screen; no hint where the three terms come from. Fix: one grid that stays, answer beside the total, rule "each x × (next y − previous y)", second term written as 46/5 (72/13 − 0).
2. MUST sol1-corners / sol1-answer: AF, AE and DEF are used, but D, E, F are not on the figure. Fix: show the letters.
3. MUST sol2-points: "6/13" sat on the y-axis, label F was far above its dot, 6/13 touched the badge, the scene opened empty, corners had no names, (−9, 12) came from nowhere. Fix: move labels, draw the triangle first, "A (5, 12)" etc., show 5 − 14 = −9.
4. MUST sol1-answer: 4116 touched the badge, "65" touched the answer box, box and chips crowded. Fix: respace.
5. MUST try1: question card under the chapter pill, A touching the card, 14 and the countdown touching the caption. Fix: tighter card, smaller figure, move chips and countdown up.
6. MUST question / asked: choice A touched corner label C. Fix: chips up.
7. MUST sol1-area and sol1-tangents: answer boxes cut the row above; y = 6 and z = 8 had no working. Fix: respace, "y = 21 − 15 = 6", "z = 21 − 13 = 8".
8. MUST sol1-corners: fraction rows touched; 1664/65 stayed under 2 s. Fix: respace, show each result on "eighty-four".
9. NICE traps: true facts in red, rows crowded, dot D unnamed. Fix: ink colour, "corners:" label, "D: 6".
10. NICE try2 card ended at x 1880; variant-sol lost the side lengths while using them, rows crowded. Fix: narrower card, sides stay until the pieces appear, respace.
11. NICE thumb: white "?" hard to see. Fix: dark and bigger.
12. NICE figure before the pause is to scale. No redrawing helps: A is the smallest choice and any drawn triangle gives at most the true area with one of its labels as ruler; A and B are under 2% apart, so a ruler can't tell them apart. Fix: asserted in verify.py, figure kept.
13. NICE captions break "B / C", "forty- / two", "sixty- / four" and "eighty- / four" across lines (shared caption code). Left: 2 lines, readable.

## Fixed
1. Fixed: one grid stays to the end, answer boxed beside the total, rule on screen.
2. Fixed: D, E, F shown in both scenes.
3. Fixed: labels moved, triangle from the first frame, named corners, 5 − 14 = −9.
4. Fixed: rows, box and chips respaced.
5. Fixed: card, figure, chips and countdown have clear gaps.
6. Fixed: chips moved up.
7. Fixed: boxes clear of the rows, working shown for y and z.
8. Fixed: respaced; results appear on "eighty-four" (1664/65 stays 2.5 s).
9. Fixed: ink colour, "corners:", "D: 6".
10. Fixed: card narrower, side lengths shown until the pieces appear, rows respaced.
11. Fixed: dark, bigger "?".
12. Fixed: assertion in verify.py, figure kept to scale.
13. Left: shared caption code, every caption is at most 2 lines.
