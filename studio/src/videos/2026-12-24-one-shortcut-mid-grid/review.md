# Review: 2026-12-24-one-shortcut-mid-grid

Re-solved by brute force before opening the scenes: 24 (C); variant 41. Diagonals (1,1)-(2,2) and (2,1)-(3,2), all 16 corner numbers and every drawn route are right.

1. MUST variant L1: the tall card stood mostly empty while its first line was spoken. Fix: one card per spoken line.
2. MUST variant L1-L2: "3 tall" and "2 right, 1 up" were on the card before they were spoken. Fix: cue them to their words.
3. MUST sol2 L5, L7: "3 + 3 + 2 = 8" was complete for about 0.5 s and "12 + 12 = 24" for about 1 s. Fix: stack the sums and keep them.
4. MUST sol2: the card "corner = left + below" is false at the corner where the diagonal ends (3 + 3 + 2). Fix: "most corners", as spoken.
5. MUST traps: "1 new route?", "4 counted twice" and "needs 6 routes" showed before they were spoken. Fix: cue to the words.
6. MUST asked: the "take it" / "skip it" tags touched the caption. Fix: move them above the choices.
7. MUST try1, try2: "Pause & try it!" ran to x 1900. Fix: shift the ring, card and choices left.
8. NICE sol2: the correct 8 was red, the trap colour. Fix: amber.
9. NICE sol1 L4: "6 orders" had no where-from, and the tall 120/6 was squeezed between its neighbours. Fix: "3×2×1 = 6 orders", 120 ÷ 6 on one line.
10. NICE recap: half-empty card on L1, skip/take not in their own colours, sign-off card up late. Fix: two cards, blue/violet, sign-off from "Enjoy".
11. NICE split equations: uneven gaps around × + ÷. Fix: normal operator spacing.
12. NICE verify.py did not look at the scenes. Fix: assert the diagonals, routes and arrows in Composition.tsx.

## Fixed

1. Three cards, each appearing with its line; nothing about the answer shown.
2. Cued to "four", "three", "starts".
3. Three stacked sums stay to the end of the scene.
4. Reworded on screen.
5. Cued to "one new", "four routes" / "twice", "six routes".
6. Tags at y 530.
7. Heading now ends at about x 1876.
8. Amber number and result.
9. Done; the sol1 columns also moved 10 px apart.
10. Done.
11. Done in `EqSplit`.
12. Asserts added, all pass.
