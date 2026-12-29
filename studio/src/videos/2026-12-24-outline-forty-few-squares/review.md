# Review: 2026-12-24-outline-forty-few-squares

Solved blind: each join hides 2 sides, so P = 4n − 2·joins; one piece needs joins ≥ n − 1, so P ≤ 2n + 2. P = 40 gives n ≥ 19 (18 squares reach 38 at most); a row of 19 has exactly 40.
Triangles: P ≤ 3n − 2(n − 1) = n + 2, so 24 needs n ≥ 22; the zigzag strip of 22 has 24. Both agree with the script.

1. MUST · thumb: "40" sits on a shape with 7 countable squares and outline 12, beside "? squares". Fix: no grid lines, "? squares" inside, "perimeter 40" in words below.
2. MUST · traps, card 18: "18 new" beside five new squares, nothing says squares are left out. Fix: a "…" gap in the row, as on cards 20 and 21.
3. MUST · question / try1: the small figures touch the choice chips (chips end at y ≈ 592, figures start at 600). Fix: move them down.
4. MUST · sol1-count L4–L5: "19 squares" on screen 1.8 s, then an empty stage for 2.3 s. Fix: hold the sums until "put them", start the row there.
5. MUST · variant-answer L5–L6: "22 triangles" 1.9 s, "= 24" just under 2 s. Fix: hold 22 until "strip"; "= 24" on "each".
6. MUST · sol2 L2: the label "join" is under the middle of the right square, not under the join. Fix: centre it on the shared side.
7. MUST · sol1-grow L1: empty stage for 4.6 s. Fix: counter "?" and a dashed first spot from "build".
8. NICE · variant-answer L3–L5: "24 − 3" and "21 new" beside two triangles and "Perimeter: 4". Fix: back to the first triangle, perimeter 3.
9. NICE · recap L1: nothing between "first square: 4" and "4 + 2 = 6", and the 4 shows for 1 s. Fix: swap them in one step, 4 from "square".
10. NICE · recap L2: "4," beside two squares, "count in twos" before it is said. Fix: squares and numbers grow together (1, 2, 3 squares: 4, 6, 8).
11. NICE · recap L3: one line of text alone. Fix: five tiles in a row.
12. NICE · traps, cards 20 and 21: the row is off centre and "+1" nearly sits on it. Fix: centre the row, lower it, "+1" over the two ends.
13. NICE · asked: the two chips almost touch. sol2 L7: last word alone on its line. Fix: spacing, narrower text.
14. NICE · verify.py: the drawn figures were only partly checked. Fix: assert squares / triangles, full-side joins and outline of each, read from Composition.tsx.
Checked, no fault: chapter times against timeline.json after the longer `traps` hold.

## Fixed
1. Thumb: plain outline, "? squares" inside, "perimeter 40" below.
2. Card 18: forgotten square, two squares, "…", two squares.
3. Figures moved down on question and try1, clear of the chips and the caption.
4. Sums and "19 squares" stay 3.3 s; the row builds from "put them" and is complete before "The top is 19".
5. "22 triangles" stays 2.3 s, "= 24" 2.2 s.
6. "join" is under the shared side.
7. Counter "?" and a dashed first spot from "build".
8. First triangle and perimeter 3 are back for the 24 − 3 sum.
9. "first square: 4" stays until "4 + 2 = 6" replaces it.
10. 1, 2, 3 squares with 4, 6, 8 under "perimeter", then "count in twos" when said.
11. Five tiles in a row under "grab some square tiles!".
12. Rows centred and lower, "+1" clear of the row and the cross.
13. Chips spaced; the text breaks into two even lines.
14. verify.py reads PRE, the grown shape, the row, the snakes, both triangles and the strip from Composition.tsx, and asserts the n ≤ 18 (and n ≤ 21) bound.
Narration unchanged, so voice, chapter times and duration (4:29) are unchanged.
