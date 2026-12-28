# Review: 2026-12-24-library-pairs-meet
Maths re-checked: `verify.py` ok (14 = B, variant 15); every day, tick, dot pair and trap value on screen matches the question and the voice. No parent leftovers, no leaks.

1. **MUST** variant-answer L4: the chip "LCM(4, 9) = 36" reaches x ≈ 1905 while it pops in (limit 1880). Fix: move the three columns left.
2. **NICE** sol1-block L4–L5: "every 20 days" and "every 30 days" have no "where from", though the first pair shows LCM(4, 6) = 12. Fix: show LCM(4, 10) = 20 and LCM(6, 10) = 30.
3. **NICE** traps L4: D and C get their wrong idea struck, E ("all-three days left in") never does. Fix: strike it too.
4. **NICE** traps L4: the strike on C runs past its text. Fix: shorten it.

## Fixed
1. Done: columns at 60 / 655 / 1250; the pop-in peak measured on full-size frames is x = 1855.
2. Done: both chips show the LCM, columns at 60 / 640 / 1230; pop-in peak x = 1874.
3. Done: E is struck on "three times", just before D and C.
4. Done: strike width 420 → 398.
