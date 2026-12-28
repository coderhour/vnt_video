# Review

Own answer: sides 7, 8, 9, area 12√5, half perimeter 12, r = √5 (C). Variant 15√7 / 15 = √7. Both match.

1. MUST sol2 L2: "12 − 7 = 5" flashed the side 8, and "12 − 8 = 4" the side 7. Fix: flash the side taken away.
2. MUST intro: 10.5 s (limit 8 s), choices up only at frame 500. Drop the second hook line, choices up with the card.
3. MUST intro to try1, variant, try2, thumb: circles exactly to scale, so the answer could be measured. Fix: off-scale circles, "not to scale", assert in verify.py.
4. MUST try1, try2: "Pause & try it!" ran past x 1880 (to 1910 and 1900). Move the countdown, shrink the figure.
5. MUST traps L3: "h² = 9r²" was visible for about 10 frames, "h = 3r" for 1.5 s. Keep both through L4.
6. MUST overlaps: ½ row on the next row (sol1-finish, sol2, trap B, variant-sol), Heron pill on its first row, x label on the algebra (sol1-incircle L4), cards touching (sol1-incircle L2, traps E), 10 on the caption (variant-sol).
7. MUST asked: circle 5 cut off at the panel edge, label 4 on circle 5. Show the whole figure.
8. MUST sol1-finish L2: circle glow was cut to a green block behind the logo. Outline only.
9. NICE sol1-height L4: 17 and 32 came from nowhere. Show 81 − 64 and 49 = 17 + 16k.
10. NICE sol1-area L1-L2: show ½·7r + ½·8r + ½·9r before adding the bases.
11. NICE variant-sol: voice says 3 + 5 + 7, screen did not; foot piece 1 had no source.
12. NICE sol2: ticks on one piece of each pair only; "3 8 5" in one row under the base. Pieces inside, sides outside.
13. NICE operator spacing in rows built part by part; empty right panel in sol1-incircle L0-L1; no side lengths in the traps figure.

## Fixed
1. Flash follows 7, 8, 9.
2. One hook line, intro 6.4 s, card and choices visible by frame 236; voice re-run, chapters in meta.json updated.
3. `GRAD` / `GVRAD` figures with tags; sol1-centers says "now drawn to scale"; verify.py asserts no ruler reading lands nearest the answer.
4. Countdown at x 1655, text ends at 1876.
5. Rows stay to the end of the scene.
6. Rows and labels re-spaced, three cards shortened to one line.
7. New `ASK` view.
8. `tint={0}`.
9. Both rows added.
10. Row added.
11. "30/2 = 3 + 5 + 7 = 15" and "64 − k² = 144 − (10 − k)², k = 1" added.
12. Labels moved inside, ticks on all six pieces.
13. Spacing fixed in `Eq`, card added, side lengths added.
