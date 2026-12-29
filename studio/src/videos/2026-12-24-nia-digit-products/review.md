# Review: 2026-12-24-nia-digit-products

Re-solved blind: 45 x 45 + 45 = 2070 (C); variant 16 x 45 = 720. `verify.py` OK. The two reworded lines (sol1-total L0, variant-answer L0) keep the meaning of the checked script.

1. MUST sol1-rows L5: rows read `0+1+...+9 / = 45 / = 2 x 45`, a false chain (45 = 90). Fix: `= 2 x 45` goes directly under `2 x (0+...+9)`, the sum 0-9 = 45 is its own block below.
2. MUST sol1-total L0 caption: "Each row: tens is a single 45, thirties three 45s..." drops "works that way" and is broken English. Fix: "Each row works that way. Tens: a single 45. Thirties: three 45s. Nineties: nine 45s."
3. MUST grid (sol1, sol2, traps): `r×c` text touches the cell borders. Fix: wider cells, tighter letters.
4. MUST variant-answer L4: the red dashed box cuts through the bottom of `1 x 45`. Fix: move the equations up, level with the row labels.
5. MUST asked L1: the result `6 -> 6` is up about 1 s, then missing from the pause card. Fix: show it on the pause card too.
6. NICE variant L0: the question card is empty for 4.7 s. Fix: "Same rule," on "same", "but stop at 59." on "stops at"; 59's card on its word.
7. NICE question L1: card 99 pops in before card 4. Fix: faster 1-4.
8. NICE question / asked: the question re-wraps while phrases are highlighted, orphan "products?". Fix: one sentence per line.
9. NICE variant-answer L1: `1+2+3+4+5` up before the numbers are spoken. Fix: term by term.
10. NICE variant-answer: 720 fills its badge edge to edge. Fix: smaller digits.
11. NICE `=?` and `1 +(` spacing. Fix: add space.
12. NICE recap L1: exactly nine 45 tiles look like a count (there are 46). Fix: the last tile is "…".

## Fixed
1. `= 2 x 45` now sits under `2 x (0+...+9)`; `0+1+...+9 = 45` is a separate block below.
2. Caption override rewritten (voice unchanged, `batch.py voice` ok, two lines).
3. Cells 96 px wide (were 90), letter spacing -2, tags moved right; every `r×c` clears its border.
4. Equations level with the row labels, box clears the text.
5. `6 -> 6` added to the pause card.
6. "Same rule," on "same", rest on "stops at", 59 on its word.
7. Cards 1-4 and the dots come before 99.
8. One sentence per line on the wide question card.
9. Terms appear one by one.
10. Badge digits 0.42 of the circle.
11. Spaces added.
12. Last tile is "…".
