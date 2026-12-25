# Review: 2026-12-24-polygon-unequal-angles
Blind: 26 (C), variant 13; verify.py recomputes both (subset-sum DP). No parent numbers left over.
1. MUST, traps B: "turn of 1 = angle of 179°" showed for under 1 s. Start it with "a turn of one".
2. MUST, sol1-27 / sol1-26: 4500, 4320 and 4482 appeared 1-3 s before they were spoken. Add the result on its word.
3. NICE, variant + try2: the example polygon had 12 sides, one less than the answer 13. Use a 7-sided example.
4. NICE, sol1-27: no "where from" for 25. Show 27 − 2 = 25 triangles.
5. NICE, sol1-26: the ✓ on chip C was green on green. Use a badge.
6. NICE, sol1-27 "27 ✗" and traps D "step back one" stayed about 1 s. Start them earlier; show → 26 in trap D.
7. NICE, pills with text over 48 px touched their edge; "n =?" spacing. Taller pills, {?}.

## Fixed
1. Both labels start with "a turn of one" (about 2 s on screen).
2. `Eq` got a `res` part: "= 4500", "= 4320" and "= 4482" appear on their word.
3. New Figure C (7 sides, checked in verify.py) in variant and try2.
4. "27 − 2 = 25 triangles" added.
5. White badge with a green ✓.
6. "27 ✗" starts on "twenty-seven", "step back one → 26" on "you have".
7. Pills with text over 48 px are 84 px high; "n = ?" spaced.
