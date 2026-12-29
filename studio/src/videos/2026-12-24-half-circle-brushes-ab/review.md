# Review: 2026-12-24-half-circle-brushes-ab
1. MUST · intro, question, asked, try1, thumb: the tall off-scale figure's half circle ended 8 px from B, so the arc ran along AB down to the corner (no clear single touch) and its diameter read as all of CB (radius 4 = choice C). Fix: a flat off-scale triangle.
2. MUST · sol1-tangents, sol1-pythag line 1, sol2: a bare "8" stood under OB beside "r" and "O", so it read as OB = 8. Fix: "BC = 8".
3. MUST · variant-answer, sol1-pythag: confetti flew over the working rows and once over the 3 of r = 3. Fix: draw it behind everything, start it further right and lower.
4. NICE · sol1-tangents, sol2: a bare "10" sat over the green AT. Fix: "AB = 10".
5. NICE · captions broke inside "Choice C: 4", "36 plus 64 is 100", "8 minus r, squared", "324 minus 36r", and mixed "2 pieces ... one point". Fix: caption overrides.
6. NICE · thumb: a straight-up radius nearly meets AB on the flat figure and looks like a wrong touch point. Fix: point it up-left.
7. NICE · verify.py checked typed-in pixels, not the ones drawn. Fix: assert them against Composition.tsx.
8. NICE · 64 − 16r = 16 goes to 16r = 48 with no "64 − 16" step (same in the variant); choice A's 2 has no "where from".

## Fixed
1. Figure P is C (200, 750), A (200, 580), B (740, 750), r 124.7; intro 2×, try1 0.6×, thumb the same shape. Rulers give 1.85 (CB) and 4.40 (AC), none nearest 3.
2. "BC = 8" from the moment O appears; traps keep a centred 8 (no O there).
3. Confetti is the first (back) layer in both scenes; faint pieces still pass behind the variant's rows.
4. "AB = 10", clear of T.
5. Overrides added; audio and timing unchanged.
6. Radius at 45° up-left.
7. Asserts added for figure P, V-P and the thumb triangle.
8. Left: both would need new narration.
