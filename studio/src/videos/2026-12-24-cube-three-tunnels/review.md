# Review: 2026-12-24-cube-three-tunnels
Maths: 120 (C) = 72 outside + 48 in the arms, variant 192. verify.py recomputes both by brute force. No parent leftovers on screen.

1. MUST asked, line 1: on "the walls of the tunnels" the three OPENINGS are filled with flat violet, so the holes look closed and the wrong squares are marked as walls. Outline the openings and leave the inside walls visible.
2. MUST question: the card reflows from 5 to 6 lines while it is read (marked phrases change weight). Keep one weight.
3. MUST variant-answer, line 2: "room" touches both edges of its 1-unit cell. Wider cells, smaller word.
4. NICE traps: choice row touches the trap card. Add a gap.
5. NICE split equations: "6× 16", "96 −24" are unevenly spaced. Even the spacing around the sign.
6. NICE try2: "Your turn!" is out of line with the text under it, and "straight through" is missing from the pause card.
7. NICE variant-answer, line 1: the openings being taken away are not marked. Pulse them red.
8. NICE sol2: "3 showing" / "4 showing" appear before they are spoken. Key them to "so".

## Fixed
1. Openings get a violet outline; the walls stay visible.
2. Local `Hi` highlight with a constant weight; the card stays at 5 lines.
3. Cells 168 px wide, "room" at 48 px.
4. Choice row and card separated.
5. `even()` restores the spacing around the sign in every split equation.
6. Chip aligned; the pause card says "a hole, straight through".
7. Red pulse on "openings".
8. "3 showing" / "4 showing" keyed to "so".
