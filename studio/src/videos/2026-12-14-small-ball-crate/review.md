# Review: 2026-12-14-small-ball-crate (Opus reviewer)

Math: re-solved blind. (16 − r)² + (9 − r)² = (9 + r)² → r² − 68r + 256 = 0 → r = 4 (64 rejected). Variant
(15 − r)² = 48r → r = 3. verify.py OK (answer 4 / C, variant 3, off-scale rulers read 6 / 6 / 6). Every trap story is true
as spoken: r = 3 gap (√205 > 12), r = 6 overlap (√109 < 15), r = 2 gap wider (4.65 vs 2.32), r = 7 overlap worse (6.8 vs 4.6),
25 − 18 = 7, true small circle's leftmost point x = 17 < 18, across = 16 → r = 256/36 (no choice). No answer leak found
(main and variant figures off-scale, no 4 / 3 / 12-5-13 / 9-12-15 before the reveals). Packaging OK: card + choices at
6.1 s, intro 6.1 s, title 56 chars, thumb "Fits Just Right?" shares no word with the title and has no answer, chapters
each ≥ 10 s and match timeline, "(Level 5 of 5)", pinned_comment, duration 5:22.

## Fixes

1. **MUST** sol1-test L5 → L6 (Composition.tsx `Test`, r / sh interpolations and `lens1`): at the word "so" (c0 + 16)
   the red lens disappears and the small circle grows back to the off-scale r = 6.5 tangent circle, so during "Only one
   choice sits in between, so the radius is…" the kid sees a circle BIGGER than 6 fitting perfectly right after "6 is too
   big". Hold the r = 6 overlap until the morph:
   `r = interpolate(f, [0, a0, a0+16, b0, b0+16, m0, m1], [6.5, 6.5, 3, 3, 6, 6, 4], clamp)`,
   `sh = interpolate(f, [0, a0, a0+16, b0, b0+16, m0, m1], [0, 0, 5, 5, 3, 3, 0], clamp)`, and
   `<GapLens … kind="lens" from={w(4,'overlap')} to={m0} id="lens1" />`.
2. **MUST** sol1-test L1–L5 and traps L1–L2 (`sh` shift, `gA`, `gB`): the test circles (r = 3, 6, 2, 7) are slid 3–5
   units left, so they no longer touch the right side: this contradicts the condition the kid just heard ("touches … the
   right side"). Keep each test circle in its corner by moving the right wall with it: in `Test` use
   `Wd = f < m0 ? 30.8 − sh : 9 + r + 6*Math.sqrt(r)` (box 25.8 wide for r = 3, 27.8 for r = 6; circle positions
   unchanged, so the gap / lens stay as drawn); build `gA` / `gB` in traps the same way (box width = small center x + r).
   No answer leaks: the answer circle is never drawn in these boxes.
3. **MUST** traps L3 (`EqSplit` at x 960, y 380): the "7" part starts at `w(2,'eighteen',0,24)` = 4 frames after the
   line ends and the row ends at L4 start, so "= 7" flashes for ~5 frames; the row reads "25 − 18 =" for the whole line.
   Change its start to `w(2,'eighteen',0,6)` (7 was already spoken at the start of the line), keep `end={L4}`.
4. **NICE** sol1-test L6 start (frame ≈ 4062): choice chip C goes blank for a few frames before it turns green ✓.
   Keep the plain C chip drawn under the green one (fade the green in over it) instead of swapping.
5. **NICE** sol1-centers L3 panel: "small center: *r* in, *r*" is missing its last word; make it
   "small center: *r* in, *r* up" to match "big center: 9 in, 9 up" and the narration.
6. **NICE** intro hook: "Wolf squeezes a ball into…" echoes near-twin circle-in-the-gap (thumb "Squeeze It In?", hook
   "Leo rolls a marble into the gap…"). If re-voicing anyway: "Wolf tucks one last ball into his crate's corner. Its
   radius?" (11 words). Near-twin scenes otherwise distinct (no expanded algebra, area-frame picture, no box spin).

## Fixed
1. done: r = 6 overlap and red lens held until the morph (Test r / Wd interpolate keyed to m0).
2. done: Test, traps L1-L2 boxes narrowed so test circles stay in the corner (Wd = 30.8 - shift, gA / gB widths).
3. done: "= 7" part now starts at w(2,'eighteen',0,6).
4. done: green C chip scale floored at 1 (no blank frames).
5. skipped: panel already reads "r in, r up" on the stills.
6. skipped: needs re-voice (optional NICE); narration untouched.
