# Review: 2026-12-24-hexagon-holds-its-middle
Maths: verify.py OK (1/10, variant 2/5). Every drawn triangle is in the right group (hexagon: on a side, outside, inside; heptagon: 3-3-1 and 3-2-2, center inside, glow on the corner between the equal gaps).
1. MUST sol1-sort L3: the four third corners are stepped for one pair only, and nothing says the other pairs get four too, so `3 × 4` has no "where from". Fix: "each pair: 4 triangles" under the hexagon while they step; the row reads "3 pairs × 4 corners = 12".
2. MUST sol2 L7: an octagon stands beside "gap of 3: on a side" and "gap + gap + gap = 6", which are false for eight corners (half a lap is 4). Dimmed, but still readable. Fix: the hexagon's table fades out completely; the pill moves up beside the octagon, with "lots of triangles" when spoken.
3. MUST variant-answer L2: the chip "every gap is 3 or less" shows 79 frames before "three" is said. Fix: cue on "three or less".
4. NICE variant-answer L3: that chip jumps 240 px in one frame. Fix: slide it.
5. NICE traps, choice C: "only 2 left" shows before "two"; the "?" fades to nothing before the ✗ comes. Fix: cue on "two"; cross-fade.
6. NICE variant-answer L4: the "3" label of the left heptagon starts at x ≈ 34. Fix: move that heptagon 12 px right.
7. NICE captions: line breaks inside "2 | triangles" (sol2 L6) and "at | least" (variant-answer L3). Fix: no-break spaces.

## Fixed
1. "each pair: 4 triangles" (76 frames) and "3 pairs × 4 corners = 12".
2. Table fades out before the octagon; pill beside it, "lots of triangles" added.
3. Cued on "three or less".
4. Slides over 12 frames, after 7 ÷ 2 has gone.
5. Cued on "two"; "?" cross-fades to ✗.
6. Moved, with its "7 of these" chip.
7. No-break spaces in two caption overrides; no re-voicing, timings unchanged.
