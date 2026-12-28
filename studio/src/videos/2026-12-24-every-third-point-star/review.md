# Review: 2026-12-24-every-third-point-star

Maths, figures, choice letters, chapters, leaks and the thumb are right; `verify.py` passes. Findings:

1. MUST. traps L1: the strike on "one tip = one step?" lands 0.6 s before the card goes. Fix: strike on "a tip", keep the card until "five points" in L2.
2. MUST. traps L3, L4, L5, L6: the tips 36° / 108° / 45° and "3/5" leave 1.1–1.9 s after they are spoken. Fix: each card stays until the next choice (or "leave") is spoken.
3. MUST. sol2 L5: "= 10 points" leaves 1.1 s after it is spoken. Fix: the "When to use it" panel comes in on "pick this one", not on "When".
4. NICE. sol2 L2: "swing = 108°" stays 1.7 s. Fix: keep it until "new line" in L3.
5. NICE. sol1-count L3-L4: "= 6 steps" vanishes after 1 s and comes back a second later. Fix: the L4 row opens with it.
6. NICE. traps L4: nothing shows where 15 comes from. Fix: a red row "→ 1 fifth = 3, 5 × 3 = 15".
7. NICE. sol1-count: chip E ends at x 1888. Fix: move the row 20 px left.
8. NICE. asked L3 and the amber hop numbers: light amber text on white is weak. Fix: dark amber.

## Fixed
1. Strike starts on "a tip" and is complete before "step" is spoken; the card stays until "five points" (struck text up 1.6 s).
2. Cards change when the next choice or "leave" is spoken; every result is up ≥ 2 s.
3. "When to use it" comes in on "one"; "= 10 points" is up 2.2 s.
4. "swing = 108°" stays until "new line" (2.5 s).
5. The L4 row opens with "= 6 steps".
6. Row added under the struck one.
7. Row moved, ends at x 1878.
8. Dark amber in asked and in trap A.
