# Review: 2026-12-24-tilted-triangle-dots
Blind check: 45 (C), variant 19; verify.py recomputes both by brute force. Every on-screen number, letter and coordinate belongs to this question.

1. MUST sol2-pick: B/2 touches the subtitle, the two 88/2 rows touch each other and the chip. Tighten the title, chain `= 88/2 = 44` in one row, give 44 + 1 = 45 its own row.
2. MUST sol2-edge: the lower hop runs through the "(0, 0)" label. Move the label right in this scene.
3. MUST try1: the x axis ticks go under the caption box. Raise the small figure.
4. NICE sol2-edge:0: "3 steps" is on the chip before it is spoken.
5. NICE sol1-lower / sol1-upper: rows 4, 7 and 8 show a crossing without its value (9 3/5, 7 1/2, 5 1/4), so "two to nine" has no where-from.
6. NICE sol1-lower: the active row line is drawn over the green dots. Draw it under them.
7. NICE variant-answer: 21 and 6 have no names. Add "area" and "edge dots".
8. NICE traps: card D's tag is 8 px from the border; formulas on cards A and E sit lower than their tags.
9. NICE thumb and figure: the bracket of (3, 9) touches the side.
10. NICE captions break inside "(3, / 9)", "1 to / 8", "9 and / 6: 27", "3 / up". Non-breaking spaces.

## Fixed
1. Rows re-spaced: `93/2 - 5/2 = 88/2 = 44`, then `44 + 1 = 45`; brief.md updated.
2. "(0, 0)" moved right of the hop in sol2-edge.
3. Pause figure raised 13 px, axis ticks clear of the caption.
4. "3 steps" fills in at "three times".
5. 9 3/5, 7 1/2 and 5 1/4 shown while their row is counted.
6. Active row line drawn under the dots.
7. "area" and "edge dots" labels added; confetti moved clear of them.
8. Card D formula tightened, tag clear of the border; cards A and E aligned.
9. (3, 9) label moved off the side, thumb too.
10. Captions fixed; audio, timing and chapters unchanged (6:02).
