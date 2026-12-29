# Review: 2026-12-24-plus-shape-grows

Blind solve (shape grown in code): 52 = C; variant 86. Both agree with the bank, `verify.py` and the narration.

1. MUST sol1-notches L3 zoom: the two old squares beside the notch are green, the colour of NEW tips; in the main figure they are grey. Fix: grey.
2. MUST try1: the 2-minute diamond touches the "D 56" chip and the question card nearly touches the chapter pill. Fix: card lower, figure smaller and lower.
3. MUST sol1-answer: the choice row nearly touches the two-line caption. Fix: move it up.
4. MUST sol2 L2 / L3: the right end edge shows for 0.7 s and the bottom edge for 0.4 s. Fix: both edges light with "two upright" / "two flat".
5. MUST sol2 L4: "+1 row at the bottom" shows for under 1 s. Fix: hold the three labels until "one plus twelve".
6. MUST traps D: "the real start is 4, not 8" shows for about 1.6 s. The scene hold only adds time after the last trap, so it can't help. Fix: note on "started", D card leaves 10 frames later.
7. MUST traps E: "not the perimeter" shows for 1.5 s. Fix: shown with "area", E card stays 14 frames into the next line's "And".
8. NICE sol1-notches L3: the second red covered edge shows for under 1 s. Fix: both turn red at "covers".
9. NICE sol2 L7: the "When to use it" pill sits right on the caption. Fix: move it up.
10. NICE question: "perimeter" and "6 minutes" are in a thinner font until they are highlighted. Fix: plain text until then.
11. NICE equations: "4 +8", "6 ×8" have no space after the sign. Fix: spacing in `EqSplit`.
12. NICE variant: the "2 by 1" label is not centred under the rectangle. Fix: centre it.
13. NICE variant-answer L2: no figure for about 1 s, and the two start squares flash green as if new. Fix: start squares from the line start, grey.
14. NICE traps D: the right half of the card is empty. Fix: the start square with its 4 sides lit.
15. NICE traps E / A: the diamond nearly touches the card's bottom border. Fix: move it up.
16. NICE recap: the row of shapes is off-centre, and the sign-off leaves "coloring!" alone on a line. Fix: centre the row, shorten the text.
17. NICE sol1-notches L2: the outline wraps the notch before the falling square has landed (an empty box for 12 frames). Fix: the outline grows on landing.

Code check of the drawing (every frame of every scene): each settled shape has exactly the squares of its minute; every outline has as many unit edges as the perimeter (4, 12, 20, 28, 36, 52; variant 6, 86) and lies on the border; the four "+2" labels sit at the four tips.

## Fixed
- 1: the two old squares are grey
- 2: card lower, figure smaller, clear gaps between all parts
- 3: choice row 40 px higher
- 4: both edges lit from "two upright" / "two flat" (over 3 s)
- 5: labels held until "one plus twelve" (2.7 s)
- 6: note up 2.6 s, at full strength for 2 s; no timing change, chapters the same
- 7: note shown with "area", up 2.6 s
- 8: both covered edges red from "covers" (over 2 s)
- 9: pill 20 px higher
- 10: plain text until highlighted
- 11: signs spaced
- 12: label centred
- 13: start squares grey, there from the start of the line
- 14: start square with its 4 sides lit in green
- 15: diamonds 20 px higher
- 16: row centred, sign-off on one line
- 17: outline grows when the square lands
