# Review: 2026-12-24-pen-one-middle-fence
Own brute force over whole-number sides: 100 m -> 416 (only W = 16, L = 26), choice C; 70 m -> 204 (only 12 x 17). Question, card and variant all say whole numbers.
The six reworded lines were recomputed against HEAD: same claims (3W + 2L = 100, 2500, 2700). verify.py's two changed strings check the same numbers in the new wording; no assert was lost.
The multiples of 6 appear on "multiple of six" as a row of equal grey marks; 48 / 36 turn green only on their word, and neither is an answer. Kept.

1. MUST sol1-peak:6, variant-answer:3: the 416 / 204 pills hide the middle fence. Fix: 416 below the pen, 204 m² at the end of its row.
2. MUST results on screen under 2 s: "W even", "net +10" (also shown before "ten"), "2500 − 4", "2 away", "1 away", the verdicts of traps A, B, D. Fix: hold into the next line.
3. MUST asked:0: green count dot 2 covers "100 m of fence". Fix: smaller dots, note lower.
4. MUST try1: the "Pause & try it!" chip runs under the caption. Fix: smaller and higher.
5. MUST traps: tiny pens, two different scales, card starts at mid-screen; D has no picture. Fix: taller card, one scale (17 px/m), 2700 / 2500 bars.
6. NICE question: the highlighted words change weight, so the card's lines re-wrap. Fix: constant weight.
7. NICE variant-answer:2: W = 12 without its reason. Fix: "3W = 36" row above it.
8. NICE "+2L", "+10", "×(50 + 2)" have no space after the sign; table highlight sits above its row; "C ✓" and "net +10" below y 860; "Your turn!" touches its card; intro pen off-centre.
9. NICE verify.py didn't check the drawn pens. Fix: asserts that read the pen sizes, strips and table rows from Composition.tsx.

## Fixed
1. Moved.
2. All held about 2 s.
3. Fixed.
4. Fixed.
5. Fixed.
6. Fixed.
7. Row added.
8. Fixed.
9. Asserts added.
