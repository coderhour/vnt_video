# Review: 2026-12-24-pane-in-round-window
Solved blind: x² + (x/2)² = 25, x² = 20 (C); variant 20² × 4/5 = 320. Both match. verify.py passes.
Checked from the code: top corners on the arc in the off-scale figure (188, 376 on a 450 × 414 half ellipse, off by < 0.5 px) and the true one
(201.25, 402.5, r 450), exact in the mirror and trap figures. "5 dm" / "20 dm" sit on O to the left end, "5" / "20" on O to a top corner: all real radii.

1. MUST asked: only the figure and notes, no question or choices. Add the card and the chips.
2. MUST area L3: "20" stood in the left half of a pane cut by the dashed middle line, so it read as half the pane = 20 (trap A says half is 10). Fade the line out as 20 appears.
3. MUST thumb: flattened arc without a note. Add "not to scale".
4. MUST intro, question: the card re-wrapped from 6 to 7 lines and grew when a mark turned bold. Fix the line breaks.
5. NICE mirror L1: "diameter" is the twin's word, never tied to this story's "straight edge". Label it "diameter = the straight edge", on the word.
6. NICE triangle, traps, mirror-solve: "5 from O", "the radius is 5", "more than 5 from O", "area = 20" had no unit (twin). Add dm / dm².
7. NICE mirror L5 caption "5 plus 5 is ten!" is not what is said and mixes digits and words. "5 plus 5: 10!"
8. NICE try1, try2: the countdown ring almost touched the card. Move it up 14 px.
9. NICE verify.py had no check that the drawn corners lie on the arc. Add asserts.

## Fixed
1. asked: card + chips added, notes in the gap between them.
2. area: the dashed line fades out with the 20.
3. thumb: "not to scale" at the bottom right.
4. Card: six fixed lines, same height with and without marks.
5. mirror row 1: "diameter = the straight edge", on "diameter".
6. dm / dm² added on those four labels.
7. Caption changed; no audio or timing changed.
8. Countdown moved to y 356.
9. verify.py: corner-on-arc, square and scale asserts added; they pass.
