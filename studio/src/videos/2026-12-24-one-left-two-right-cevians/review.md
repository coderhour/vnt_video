# Review: 2026-12-24-one-left-two-right-cevians
Blind solve by brute force on the DRAWN pixel coordinates: 15 (choice index 3), variant 24; verify.py agrees. No parent number (27, 42), name or second B segment left. No early answer.
Choice chips stay WITHOUT letters: the voice and captions never say one, and finished videos whose figure has points A, B, C and whose voice names no choice letter leave them off too.

1. MUST try1: "Pause & try it!" sits on the lower edge of the question card. Fix: countdown scaled 0.85, anchored at its bottom.
2. MUST sol1-cases L2: six triangles pile up in one second and become a green mesh; cases 2 and 3 show 1 of 3 and 1 of 6. Fix: all 15 triangles, one at a time, each once; verify.py checks the list.
3. MUST traps L6: "6 fakes" is on screen for half a second; L5 "6 × 3 = 18" for one second. Fix: fakes from "six", grid stays until "missing", the product stays beside it.
4. MUST variant: "How many triangles?" runs to x 1912; labels B and C touch the caption. Fix: smaller figure and pill, moved left.
5. MUST traps: chips sit 4 to 8 px from their card's border, cards 11 px under the chapter pill, first grid row touches the 18 box. Fix: respace.
6. MUST variant-answer: the two rows of pair chips touch. Fix: flatter chips, 10 px gap.
7. MUST B labels start at x 10 to 35 (recap, asked, try1, solutions, variant). Fix: figures moved right.
8. NICE question: the card's text changes weight and re-wraps at each highlight. Fix: one weight.
9. NICE asked to try1: the same card and chips fade in again at the cut. Fix: no fade on the repeat.
10. NICE sol1-cases L6: "leave out one" greys each chip for 0.3 s; sol2 L5 the same on the lines. Fix: slower.
11. NICE traps L2: "the new pair" is never named. Fix: "only s · t:".
12. NICE sol2 L7: empty stage for 2 s, awkward pill wrap. Fix: the working stays until "when almost", break before the arrow.
13. NICE equations "2 ×3" and "B :" unevenly spaced; label p touches side CA; crossing rings touch A and B. Fix: spacing, offset, smaller ring.

## Fixed
1. Countdown at 0.85: about 50 px between the card and the title.
2. `CASE_TRIS`: 15 triangles lit one at a time, in case order; verify.py asserts they are the brute-force 15, each once.
3. "6 fakes" from "six" to "missing" (3.5 s); "6 × 3 = 18" stays beside the grid.
4. Variant figure 0.88, pill ends at x 1865, labels clear of the caption.
5. Trap chips, heads, grid and pair chips respaced; cards 20 px under the pill.
6. Pair chips flatter, 10 px between the rows.
7. All figures moved right: B starts at x 44 or more.
8. Highlighted text keeps weight 700: no re-wrap.
9. try1 card and chips start fully visible.
10. Leave-one-out: 0.8 s per chip in cases, 0.5 s per line in solution 2.
11. Label is "only s · t:".
12. Working stays until "when almost"; pill breaks before the arrow; "same answer!" moved up, clear of the caption.
13. Operator spacing, p offset and smaller crossing rings.
