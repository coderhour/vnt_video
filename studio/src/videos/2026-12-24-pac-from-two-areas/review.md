# Review: 2026-12-24-pac-from-two-areas
Re-solved with coordinates before opening the scenes: PAB = 18 gives y = 3, PBC = 20 gives 12 - x = 5, so P = (7, 3) is the only point inside; PAC = 48 - 38 = 10 (C). Variant: P = (7, 2) only, PAC = 11.

1. MUST traps 1-4: corner letters A and D sit on the card's red border. Move the figure right.
2. MUST every scene with "?" / "10" in PAC: the label covers the diagonal and cuts the line. Put it above P, inside the triangle.
3. MUST sol1-find, sol1-cut L2-L3: the dashed height runs through the letter P, and "6" sits on its own dashed line. Move P's label left; show 6 as a green stretch along AB.
4. MUST sol1-cut L4-L6: old diagonal and sides show through the moved pieces, so PAC looks like two slivers. Drop the lines under the pieces.
5. MUST results on screen for about 1 s: "height = 3", "= 4", "= 48" (sol1), "B's side" (sol2), "28 - 18" (trap 8), "P is on B's side" (variant). Hold them into the next line.
6. MUST variant / try2 card runs to x 1900, variant-answer and recap corner letters start left of x 40. Resize / move.
7. MUST trap 2 (half-way): "18" floats on white before its triangle appears; variant-answer: "10" and "9" float before P exists. Show number and triangle together.
8. MUST thumb hook "The Slanted One" repeats the title's "One". New hook "The Slanted Triangle".
9. MUST the "not to scale" note is pale grey, and on the question scene it shows before there is a figure. Darker, and with the rectangle.
10. MUST countdown ring almost touches the caption (try1, try2). Move it.
11. NICE caption breaks "(12, / 0)" over two lines. Non-breaking spaces.
12. NICE variant-answer: P and its lines lie under the tints. Draw them on top. Trap figures name P but don't label it: label it.
13. NICE "20= 38": no space before "=". "PCD, not PAC" in pale grey: use ink.
14. NICE intro: right half empty. Centre the figure, slide it into place at the end.
15. NICE asked: "?" of the height covers the diagonal. Move it off the line.
16. NICE nothing checks the drawn figures. verify.py: read every Fx and every area label from Composition.tsx and recompute it.
17. NICE meta.json: only the chapter lines and a final newline differ from HEAD (indentation is the same). Drop the newline.

## Fixed
1. Trap figure moved 60 px right, equations 40 px right: letters are inside the card, clear of the border.
2. `pacAt`: label straight above P, inside PAC, in all scenes and the thumb (size 56).
3. P's label left of the height; "6" is a green stretch along AB.
4. Under the pieces only AD and DC are drawn.
5. Held into the next line; equation rows moved up, clear of the side label 8. Trap 8 now shows "28 - PAB" from "P A B" (over 2 s), 18 in the figure on its word.
6. Card 880 px wide; variant answer figure 80 px per unit at x 95; recap figure at x 110.
7. Trap 2: PAB tints with "18". Variant answer: areas appear with their triangles.
8. Hook "The Slanted Triangle".
9. Note in dark grey, appears with the rectangle.
10. try1 ring beside the choices, try2 ring 15 px higher.
11. Non-breaking spaces in the caption override (no re-voicing).
12. P and its lines on top of the tints; P labelled in the trap figures.
13. Space before "=" and "<"; chip in ink.
14. Intro figure centred, slides left at the end.
15. Height "?" above the diagonal.
16. verify.py asserts P, all triangle areas, area labels and colours of the drawn figures.
17. meta.json differs from HEAD only by the chapter lines.
