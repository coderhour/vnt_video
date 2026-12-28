# Review: 2026-12-28-cube-walk-six-moves-home

Own answer 183 (D), variant 40; both solutions, the table and all four trap stories agree. verify.py passes.

1. MUST asked: the move chips said "across, back, up, in, across, across", which does not end at home and is not what the bug does. Fix: across, back, up, across, down, back.
2. MUST sol1-answer: the D badge and confetti showed for only half a second. Fix: keep them 2 s, the bar starts after.
3. MUST intro/question: the choices came up only at frame 464. Fix: card and choices fade in at frame 232.
4. MUST sol2-cases: labels overlapped the case titles, the two fractions touched, totals sat on the card border. Fix: new layout, "across" / "up" beside the fractions, a "place the 2 flips" label.
5. MUST try2: "Pause & try it!" ran off the right edge and the caption covered the ring. Fix: narrower question card, countdown at x 1650, y 590.
6. MUST traps L4: "3 x 2 = 6" sat on the card border and "= 6" showed about 1 s. Fix: moved up, shown from "so"; "different walks!" waits for the second strip.
7. NICE variant / variant-answer: chips and move slots touched the cards and switches. Fix: respaced.
8. NICE sol1-answer: the arrow was a zigzag. Fix: straight arrow from 183 to the home cell.
9. NICE sol1-table: "next move's total = home = ..." read as a chained equation. Fix: "after the next move:"; only results get the accent colour.
10. NICE intro "Guess!" touched the caption, recap chips unevenly spaced. Fix: moved.

## Fixed
1. Fixed: chips match the bug's walk and end at home.
2. Fixed: D badge stays 2 s.
3. Fixed: card and choices up by frame 240, unchanged into the question scene.
4. Fixed: case cards re-laid out, nothing touches.
5. Fixed: countdown inside the frame, clear of the caption.
6. Fixed: moved up, result shown earlier.
7. Fixed.
8. Fixed.
9. Fixed.
10. Fixed.
