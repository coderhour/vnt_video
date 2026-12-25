# Review: 2026-12-24-square-under-semicircle
Bank answer 20 (B) and variant 180 re-derived; verify.py recomputes both by bisection. No parent (shaded region) leftovers; choice letters, trap numbers and labels match the question. No leaks: 20 and 180 appear with their word.

1. MUST, `area`: "4 × 5" stood alone next to a figure whose only 5 is the radius, so a kid reads it as 4 × radius. Fix: carry the boxed h² = 5 over from `pyth` and write 4h² = 4 × 5.
2. NICE, `variant-answer`: the worked line stopped at 4h² = 4 × 45. Fix: add "= 180" when it is spoken; confetti lower, off the equation.
3. NICE, `pyth` / `mirror-solve` / `variant-answer`: plus sign glued to the bracket, "+(2h)²". Fix: add a space.
4. NICE, `mirror`: grey dashes over the solid diameter looked striped. Fix: one solid line.
5. NICE, `traps` choice C: red pill touched the fraction. Fix: 35 px lower.

## Fixed
1. `area` keeps the boxed h² = 5 on screen; the line reads 4h² = 4 × 5 = 20.
2. `variant-answer` line ends "= 180" with the spoken word; confetti moved down.
3. Plus signs spaced in all three Pythagoras lines.
4. Mirror figure has one solid diameter.
5. Choice C pill lowered to y 625.
Stills re-rendered (line ends and mid-line) and read; verify.py and meta.json pass. No narration change. Duration 5:33.
