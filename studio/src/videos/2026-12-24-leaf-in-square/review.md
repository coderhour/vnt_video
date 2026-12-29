# Review: 2026-12-24-leaf-in-square

Solved blind: 4π + 4π − 16 = 8π − 16 (C), same as the bank. Variant: 25π + 50 − 100 = 25π − 50. verify.py passes. No bank bug.

1. MUST sol2 L3–L4: the triangle is tinted over the grey leaf, so the slice never reads as one shape and "minus the triangle" is muddy. Fix: outline the whole quarter circle at its word, fade the lower half of the leaf and C's arc while the slice and triangle are up.
2. MUST sol2 L6: boxed `leaf = 8π − 16` is gone after ~1 s. Fix: hold it until "When there's no neat square"; the card starts there. Rows 1–2 stay too, so the board isn't half empty.
3. MUST variant-answer L1–L2: both shapes tinted, nothing shows which one is measured (the tint itself leaks nothing: try2 shows the same figure). Fix: only the quarter circle in L1, only the triangle in L2, both from L3.
4. MUST variant-answer and sol1-areas: tags 25π / 50 / 4π sit in small regions with other areas (the white corner is 16 − 4π, trap A). Fix: tags off the figure, named and coloured rows instead.
5. MUST sol1-answer L1 and recap L1: `leaf = 4π + 4π` and `overlap = A + B` stand alone as false equations until the last term. Recap's A, B also clash with corners A, B. Fix: right side in one go; `both areas − covered = overlap`.
6. MUST numbers before their word: variant card "side 10", "radius 10"; question "radius 4" label; traps "16" bar with "25". Fix: cues on the words. The variant card also never named square ABCD.
7. MUST asked L2: green chip touches the caption. Fix: next to choice E.
8. MUST sol1-areas: circle touches the caption. Fix: figure 30 px up.
9. MUST traps L4: "not the leaf" shows for 1 s. Fix: one line with "a white corner", from "That's".
10. NICE sol1-answer L4: 9 has no "where from". Fix: `leaf ≈ 25 − 16 = 9`. C chip nearly touches the box above: 20 px lower.
11. NICE question card reflows when a highlight turns on (font weight changes). Fix: constant weight.
12. NICE variant-answer: ×2 chip is bigger than the overlap. Fix: plain ×2 centred in it.
13. NICE sol1-cover: violet slice slides in across the header; 4th mini looks like a second square; `16 + leaf` complete before "leaf". Fix: slide from the right, no outline, split cues.
14. NICE asked rings touch letters A and C; intro "4" close to the caption; answers half black, half green; recap formula on screen too briefly. Fix: smaller rings, figure 20 px up, one colour, sign-off card a second later.

## Fixed
- 1: slice outlined at "quarter circle", rest of the leaf fades back, triangle clean red inside it.
- 2: box and rows stay until the second "when" (about 3 s); rows moved up, clear of the caption.
- 3: L1 quarter circle only, L2 triangle only, L3 both; triangle BCD got an outline.
- 4: tags removed; rows "quarter circle at A / at C = 4π", "quarter circle = 100π ÷ 4 = 25π", "triangle = 100 ÷ 2 = 50" in the shape's colour.
- 5: `leaf = 4π + 4π − 16` in one go; recap `both areas − covered = overlap`.
- 6: variant card in parts on "has", "with", "what", names square ABCD; "radius 4" on "radius"; 16 bar on "sixteen", 25 labelled 8π ≈ 25.
- 7: chip beside choice E.
- 8: figure 30 px up.
- 9: "a white corner, not the leaf" from "That's" (over 2 s).
- 10–14: done as listed. No narration change, so voice, chapters and length are unchanged.
