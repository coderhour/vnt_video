# Review: 2026-12-28-nine-plus-the-hidden-piece

Re-solved: IM = MB = 7 (triangle MBI isosceles), AM = 9 + 7 = 16 (index 3). Variant: IM = MC = 12, AI = 8. `verify.py` passes.

1. MUST, variant + try2 + variant-answer: the voice says "a new triangle", but the figure was the main triangle again. Give it its own off-scale triangle.
2. MUST, variant-answer: the equal-angle arc at C was longer than CI, so it ran out of triangle MCI and over the ticks, the "I" and "12". Bigger triangle, arcs that fit.
3. MUST, sol2 lines 6-7: orange means the angle at M / C here, but the matching angles at B and I were marked orange too, on top of M's arc. Use another colour and dim M's arc.
4. MUST, question: the choices came in at frame 253 (limit 240). Start them earlier.
5. NICE, sol1-isosceles / sol2: the two ticks on the small arc at I merged into a blob. Space them by arc length, slightly larger arc.
6. NICE, sol1-green line 3: angle MAC had only one of its two sides lit. Light AM too.
7. NICE, traps: "Doubling means the middle" is unclear; the bar had no A and M at its ends.
8. NICE, try1: the countdown ring touched the choice chips.

## Fixed

1. New `VAR` layout (angles 54, 51, 75), checked in verify.py section 8: measuring gives AI = 10.7 or 13.9, not 8. "A" label kept clear of the chapter pill.
2. Arcs at C and I resized to 165 and 64 px; labels 12, 8, 20 and "?" moved to free spots.
3. Matching marks at B and I are blue, the small triangle has a neutral tint, M's orange arc dims.
4. Chips start at scene frame 30 (fully visible by frame 221).
5. Ticks spaced by arc length; arc at I is 70 px.
6. AM lights up with AC, BM and BC.
7. Card now says "Only right if I is the middle"; the bar is labelled A, I, M.
8. Countdowns moved up 15 px.
