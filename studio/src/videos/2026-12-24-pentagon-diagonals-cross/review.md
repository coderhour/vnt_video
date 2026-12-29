# Review: 2026-12-24-pentagon-diagonals-cross

Solved with own coordinates before opening the scenes: APE = 72 (choice C), hexagon APF = 60. Bank, script and scenes agree.

1. MUST question / asked / try1 / variant / try2: the regular shapes are true to scale, so 72 and 60 can be read off the drawing, and nothing says not to. Fix: a note.
2. MUST traps, choice B: the dashed bisector and `108 ÷ 2 = 54` were up for under 1 s, both halves looked like one red arc, no 54° on the figure. Fix: start at "cut", hold to "They cut", tag both halves, dim the diagonals.
3. MUST thumb: the letter E was cut off at the left edge. Fix: smaller figure, shifted.
4. MUST sol1-iso / sol2: the teal 108° arc ran through the "36°" label at A. Fix: arc inside the 36° arc.
5. MUST sol1-cross / traps A, D: "36°" labels covered their own arcs. Fix: label further out or arc further in.
6. MUST try1: countdown ring touched the caption box; "Pause & try it!" under 48 px on both pause cards. Fix: ring to the side, 64 px text.
7. NICE sol2, enlarged triangle: the 72° of A sat next to the 72° of P; "EP = EA" read as "P EP = EA". Fix: label nearer A, tag and equation higher.
8. NICE traps A: the "?" at P showed for under 1 s. Fix: start at "but it's at A".
9. NICE variant-answer: 30° labels touched the sides at C and F, and F's touched the 60°. Fix: further in; F's fades at "next door".
10. NICE chapter pill and meta chapter: "triangle A P E". Fix: "APE".
11. NICE equations: `÷2`, `=?` tight, `108°  − 36°` loose. Fix: spacing.
12. NICE verify.py did not test the drawn coordinates. Fix: asserts (regular, P = real crossing, angle 72 / 60).

## Fixed
1. "Don't measure: work it out!" on all five scenes.
2. Bisector, two 54° tags and the equation now stay about 3 s; the choice chip stays to the end.
3. Whole figure inside the thumb.
4. Arc radius 48, clear of the label.
5. All 36° arcs visible.
6. Ring clear of the caption, text 64 px.
7. Moved.
8. Shown for over 2 s.
9. Moved; F's 30° fades.
10. Narration chapter and meta changed; voice check rerun, no line re-recorded, times unchanged.
11. Spacing fixed.
12. Asserts added, all pass.
