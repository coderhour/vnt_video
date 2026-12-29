# Review: 2026-12-24-priya-two-right
Re-solved by brute force before reading the scenes: 1024 sheets, split 243 / 405 / 270 / 90 / 15 / 1 (0-5 right), at least 2 right = 376 (B). Variant: 81 sheets, 16 with none right, 32 with one, 33 left. Agrees.

1. **MUST** variant (you pick): row 2 had no filled bubble (a 4th-column pick on a 3-choice sheet), so the sheet broke "one choice for every question". Fix: own pick list for the variant.
2. **MUST** sol1-none, sol1-one, variant-answer, sol2: right and wrong shown by colour only. Fix: ✓ / ✗ in the bubbles, and stamps with labels on the sol2 pairs and circles.
3. **MUST** sol1-one Q3 and variant-answer Q2: the same bubble was wrong (red), then right (green). Fix: the pick moves to another choice, which is the right one.
4. **MUST** try1, try2: pause cards had no answer sheet. Fix: grey sheet under the question.
5. **MUST** sol2 L1: empty scene. Fix: the four "k right" row chips appear on "second way".
6. **MUST** traps L5: "so 700 is too big" came on the last words and sat on the card border. Fix: earlier cue, taller card.
7. **MUST** recap L1: "0 or 1 right" on screen before "none" and "one" were said. Fix: each part on its own word.
8. **NICE** question: highlights made the card re-wrap. Fix: fixed line breaks.
9. **NICE** question, asked, variant: card nearly touching the chapter pill and the choices. Fix: more space.
10. **NICE** sol1-answer: 376 filled its badge edge to edge. Fix: smaller digits.
11. **NICE** variant-answer: rows had no names. Fix: "all", "0 right", "1 right".
12. **NICE** sol2: the ten pairs left as "ten" was said; "2 cases to remove" was up for under 2 s. Fix: pairs stay through L3, chip comes on "side".

## Fixed
1. Variant sheet uses `VPICKS` (4 rows, 3 choices), checked by a new assert in verify.py.
2. ✓ / ✗ drawn in every right / wrong bubble; stamps and "which 2 are right / wrong" labels in sol2.
3. The right pick is on its own bubble (`RIGHT`, `VRIGHT`), also asserted.
4. Grey sheet added to try1 and try2.
5. The four row chips come up on "second way".
6. "so 700 is too big" starts on "seven hundred"; card 285 px high.
7. "0" and "or 1 right" appear on their own words.
8. Fixed line breaks in the question card.
9. Cards, choices and sheets moved apart.
10. Badge digits smaller for 3-digit answers.
11. Rows labelled "all", "0 right", "1 right".
12. Pairs stay to the end of L3; the "2 cases to remove" chip starts on "side".
