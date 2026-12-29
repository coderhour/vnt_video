# Review: 2026-12-24-octagon-ad-be-cross

Blind solve: arcs AB and DE are 45° each, so angle AXB = (45 + 45) / 2 = 45 (B). Variant 9-gon: (40 + 40) / 2 = 40. Both agree.
Letters run A to H (I, J) in order, counterclockwise, AB at the bottom; every arc spans the angle its label names; the arc at X is AXB, not its supplement, in the 8- and 9-gon.

1. MUST sol1-x: "135°" (corner B) floats left of X, right beside the angle we want. Fix: off the figure; rows "∠XAB = ■" and "∠ABC = 135°", then "∠ABX = 135° − ■" (they also fill an empty panel).
2. MUST sol2: the "45°" labels at A and D cover their own arc / side CD. Fix: move them further in.
3. MUST sol2: "= 45°" is on screen for about 1 s before the rows fade. Fix: hold the rows until the tip card.
4. MUST sol2: "ninety" shows only as a bare "135° − 45° = 90°"; nothing ties it to the blue square at B, and the blue arc stays on top of the square. Fix: "∠ABE = 135° − 45° = 90°", result in blue; the arc turns into the square.
5. MUST traps, card C: the red cross, three arcs and the square pile up, so the right angle can't be read when "ninety" is said. Fix: arcs fade, the square stands alone.
6. MUST try1 / try2: the countdown touches the choice row / "∠AXB = ?" and the caption. Fix: chips and countdown higher.
7. MUST sol1-x, sol2, variant-answer: the angle label at X touches side BX; the black corner arc runs through "45°". Fix: label lower and smaller, black arc fades.
8. NICE traps: cards name angles ABC, ABE and triangle AXB without the letters C, E, X. Fix: add them.
9. NICE sol2: "4 sides = 360°" is not a true equation. Fix: "4-sided shape: 360°".
10. NICE cancel strokes are green on green. Fix: red.
11. NICE variant-answer: BE and X clutter the 7-triangle fan; ABCD lights up long after it is named. Fix: BE and X come back with "BCDE", ABCD lights on its name.
12. NICE orphan words ("x?", "X.", "AXB") in the cards; uneven gaps in "8 −2", "135° +135°"; whole last equation green instead of the result.
13. NICE recap says "equal angles" with none marked. Fix: green arcs.
14. NICE sol2, variant-answer: the amber triangle tints the arcs under it. Fix: draw it first.

## Fixed
1. 135° taken off the figure; rows ∠XAB = ■, ∠ABC = 135° → ∠ABX = 135° − ■ added; badge moved clear of them.
2. Labels at A and D moved in, arcs and side CD fully visible.
3. Rows stay until the tip card (about 2.5 s after "forty-five again").
4. "∠ABE = 135° − 45° = 90°" with the 90° in the square's blue; the blue arc fades into the square.
5. Red cross removed, arcs fade at "but", the square stands alone at "ninety".
6. Chips, variant card and both countdowns moved up; nothing touches.
7. Label at X lower and smaller (also on the thumb), black arc fades at the answer.
8. C, E and X added to the trap figures (figures slightly smaller).
9. Now "4-sided shape: 360°".
10. Cancel strokes red.
11. BE and X return with "BCDE", ABCD lights on its name.
12. Orphans gone, gaps even, only the result is green.
13. Green arcs on "equal angles".
14. Amber triangle drawn under the arcs.
verify.py now also checks the drawn figure: letter order, AB at the bottom, and every arc's angle in the 8- and 9-gon.
