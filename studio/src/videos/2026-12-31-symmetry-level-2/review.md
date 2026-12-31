# Review: 2026-12-31-symmetry-level-2

Checked: verify.py, challenge_verify.py, a separate brute force of every example (game lengths 1–20, both-walls run, card average, straws, last answer, challenge), every line still at its end and at 0.5, frame bursts around the reveals and moving pieces, the poster. The maths is right. Mirror distances, wall touch points, moves, copies and card rows are right.

1. MUST · intro 1: the hand mirror sits under squares 5–6, which hints at the winning first move. Fix: move it to the right end.
2. MUST · safe 0–1: the six orders look the same (three equal long straws). Fix: letters A, B, C on the long straws.
3. MUST · ex2-solve 6: the copied move is on screen for only ~8 frames. Fix: moves come on earlier words, and the row stays longer.
4. NICE · demo 5: nothing changes for about 4 s. Fix: long straws at "three long", last kid lights up at "last".
5. NICE · safe 1: arrows touch "nothing lost" / "nothing twice". Fix: padding.
6. NICE · ex1 2: the 12 m line touches its label. Fix: shorter line ends.
7. NICE · ex1 9: "Fold it back" fades in over the old equations. Fix: start later.
8. NICE · ex1 9: Ruby stops with the flag pole over her face. Fix: stop just before the flag.
9. NICE · ex2-solve 6: the mirror line runs through the label 6. Fix: shorter line.
10. NICE · ex2-check 2: the removed stone nearly touches the title. Fix: pile lower.
11. NICE · ex3-solve 3: the flying cards run into the title. Fix: lower arc, first gap drawn on top.
12. NICE · traps 5: empty opening. Fix: a crossed-out hand mirror until the pile comes.
13. NICE · traps 6: the pile's label and the Core Formula pill nearly touch the pile. Fix: more space.
14. NICE · tips 2: the last coin shows only briefly, and the "friend" pill touches "you". Fix: coins earlier, pill moved right.
15. NICE · last-answer, challenge: steps appear at the start of their line, before they are spoken. This is lib/Challenge.tsx, so not changed here.
16. NICE · captions: some mix words and digits or drop words. Listed below, not applied.

Caption edits:
- intro 0 -> "10 squares. Take turns crossing out 1, or 2 neighbors. Last move wins."
- signals 2 -> "Signal 2: two players take turns on a board with two matching halves."
- demo 4 -> "4 spots share the chance equally. 1/4 each, first or last!"
- ex2 0 -> "Example 2 is contest-style: our game. On your turn, cross out 1 square, or 2 squares side by side."
- ex2 2 -> "The row can have any length from 1 to 20. For how many of those lengths can you always win?"
- ex2-solve 3 -> "Always free? Yes! Before your friend moves, the 2 sides match: free squares opposite free squares."
- ex2-solve 7 -> "With just 1 or 2 squares, you clear the row and win right away."
- ex2-check 0 -> "Choice A, 0, lets your friend do the copying. But you took the middle, and the middle has no copy."
- ex2-check 3 -> "D, 18, forgets lengths 1 and 2, where your first move ends the game."
- ex3-check 1 -> "D, 7, says a red comes every 3.5 cards. That forgets the gap after the last red."
- ex3-check 2 -> "E, 7.5, is the middle of the row. But 2 reds still come after this one, so we stop sooner."

## Fixed
1–14 are fixed as described, in s1.tsx to s5.tsx, and seen in new stills or bursts.
Not fixed: 15 (shared lib) and 16 (captions need a rebuild).
