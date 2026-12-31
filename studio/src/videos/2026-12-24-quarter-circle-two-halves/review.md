# Review: 2026-12-24-quarter-circle-two-halves

1. MUST sol1-leaf L5, variant-answer L3: "slice = 9π − 18 ×2" (and "25π − 50 ×2") reads as 18 × 2. Fix: own row "leaf = 2 × (9π − 18)" / "2 × (25π − 50)".
2. MUST sol1-areas L4: "the whole quarter circle" lights only the gray part. Fix: pulse the whole quarter circle.
3. MUST sol2 L4: the gray (uncovered) part glows while the voice says "the covered area". Fix: glow it at "you get" in L5, when it is the result.
4. MUST sol1-leaf, variant-answer: stacked fractions touch (the 4 against the next numerator). Fix: one-line rows with ÷.
5. MUST traps: text rows touch the choice chip and the fraction. Fix: move them down 25 px.
6. MUST sol1-areas: "36π" beside the gray part reads as the gray area. Fix: "whole = 36π" above the arc.
7. NICE traps L5: "the 6 by 6 square" is said but not drawn. Fix: draw it.
8. NICE sol1-leaf, variant-answer: amber and violet over the solid green leaf turn muddy. Fix: fade the leaf when the quarter appears.
9. NICE sol2 L4: 36 has no "where from". Fix: "square = 6 × 6 = 36" at the spoken 36.
10. NICE equation parts sit on different heights, "+18π" and the minus are cramped. Fix: baseline alignment and operator spacing.
11. NICE sol1-swap L1: "leaf = the overlap" shows before "leaf" is said. Fix: cue on "leaf".
12. NICE asked: the 12 is missing during L1, the card almost touches the chapter pill. Fix: 12 from the start, card 8 px lower.
13. NICE sol1-leaf L6: confetti bursts on the C chip. Fix: move it to the empty corner.
14. NICE thumb: the 12 is off center. Fix: center it.
15. NICE ruler rule had no note in verify.py: the figure is rigid (the 12 only sets the size), so it can't be off-scale. Fix: exemption stated and rigidity asserted.

## Fixed
1. Done: separate "leaf = 2 × (…)" rows.
2. Done: the whole quarter circle pulses violet.
3. Done: gray part glows at "get" in L5.
4. Done: ÷ rows (also trap E).
5. Done.
6. Done: "whole = 36π" above the arc; label check in verify.py moved with it.
7. Done.
8. Done.
9. Done.
10. Done.
11. Done.
12. Done.
13. Done.
14. Done.
15. Done: verify.py asserts rigidity; the figure stays to scale.
