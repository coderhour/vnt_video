# Review: c1-612. Solved blind with coordinates: DE = 12 × 10/15 = 8, DF = 18 × 5/15 = 6, 28 (C). Variant 9 + 8, doubled 34. Both agree.

1. MUST traps:1, card 32: "1/3 × 12 = 4" and "2/3 × 18 = 12" stand side by side and read as "4 2/3 × 18"; the fractions run into the border and into "fractions swapped". Fix: note on the first line, the two equations below with a wide gap, taller card.
2. MUST sol2:3: the voice says "it climbs, D F grows and D E shrinks" while D slides from C to B, so the dot goes DOWN and DF shrinks. Fix: D jumps back to B, then climbs to C with the line drawn behind it.
3. MUST try1: countdown ring runs under the caption box; choices touch the question card; "12" touches A and "18" sits on side AC. Fix: ring up, small gap, label offsets kept at full size on the scaled figure.
4. MUST figures: the base numbers sit inside the triangle, so in the variant "4" is crossed by DF and "6" by AC, and "5" touches the marks on DF. Fix: put them below the base.
5. MUST traps:4, card 24 (the shortened one): text and card end 10 px above the caption, crowding it. Fix: one line, "all four sides 6, but DE is 8", card ends at 790.
6. MUST traps:3: "6 and 9" is written before it is spoken, and the 9 on the figure is gone after 0.8 s. Fix: the numbers wait for the voice; the middle position is held into the next line.
7. MUST sol2:1, sol2:2: "2 × 12" and "2 × 18" only appear with their results, and those rows go after about 1 s. Fix: window from "two", held into the next line.
8. MUST variant-sol:0: "10" is on screen for 0.7 s. Fix: hold until "six tenths".
9. MUST variant-sol:1, :2 and recap:1: stacked fractions run into each other. Fix: more space.
10. NICE variant:0: "Not drawn to scale" only comes with line 1, though BD = 4 is drawn longer than DC = 6. Fix: from "four" on.
11. NICE sol2 graph: "B" and "C" under the axis nearly touch the caption. Fix: axis 25 px up.
12. NICE parallel marks point in opposite directions on each parallel pair. Fix: same direction.
13. NICE question card: "DC =" and "10" on two lines. "Not drawn to scale" almost touches C. try2: "Your turn!" touches the first row. "=?" and "8+ 6" spacing. Variant "8" leans on DE. Thumb: "18" sits on AC.
14. Checked, no fault: in sol2 the graph dot passes the height of 28 before "twenty-eight". 28 was already revealed in sol1-answer, and the graph has no 28 mark or label until the word, so nothing is given away.

## Fixed

1. Card 32: note first, the two equations below it with a wide gap, taller card; the green tip is one line.
2. sol2:3: D returns to B, then climbs to C, and the graph line grows from 24 to 36 with it.
3. try1: ring 10 px clear of the caption, choices clear of the card, 12 and 18 clear of the triangle.
4. Base numbers are below the base in every scene.
5. Card 24: one line, ends at y 790; stills opened.
6. Card 30: 6 and 9 appear with their words; D stays in the middle until "all four sides".
7. "2 × 12" and "2 × 18" appear when spoken and stay into the next line.
8. "10" stays until "six tenths" (about 2 s).
9. Stacked fractions have their own space in variant-sol and recap.
10. Variant scale note from "four" on.
11. Graph axis moved up 25 px.
12. Parallel marks point the same way on each pair.
13. Card line break, note position, try2 rows, equation spacing, variant "8" and thumb "18" fixed.
14. No change needed.

verify.py now also reads the coordinates from Composition.tsx: DE ∥ AB and DF ∥ AC at 99 positions of D, and all labelled lengths in both true figures and the D-in-the-middle trap.
