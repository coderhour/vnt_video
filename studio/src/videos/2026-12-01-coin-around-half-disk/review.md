# Review: 2026-12-01-coin-around-half-disk

Verdict: **CLEAN** (0 MUST + 6 NICE).

Checked:
- **Math**: re-solved blind. Flat side 12, offset half circle of radius 8 gives 8π, two quarter circles of radius 2 give 2π, so the answer is 12 + 10π (C).
  The variant: 10 + 8π + 3π = 10 + 11π, and the fast way gives (10 + 5π) + 6π, the same. `verify.py` prints ALL OK (brute force
  43.41593 / 44.55752; the drawn path measures 39.65, nearest B, and the variant 39.53 vs 44.56, so the figure is off-scale).
  Every trap story is true as spoken: A = 12 + 4π + 2π, B is missing the 2π, E = 12 + 8π + 6π, and D is worded "what you'd get if…".
- **Leaks**: none. No path, arc or "8" before the pause. Chip C goes green only on sol1-total L3 (after the pause line), with the chime at the line end.
  No choices on the variant or try2 cards. 11π appears only on variant-answer L5. Each π result is word-timed (sol1-corners L4 "is pi").
- **Packaging**: the intro is 7.07 s, and the question card and A–E row are up by about 8 s. The title is 57 chars, hook first, ending "| AMC 8 Geometry".
  The thumb "Follow the Center!" shares no key word with the title, reads at 320 px and shows no answer. The description has line 1, the skill-check link,
  "(Level 5 of 5)" and chapters matching timeline.json (all ≥ 10 s; the shortest, the variant, is 20 s). pinned_comment is present, the duration is 5:41,
  and `"mp4": "pending"` is set. Captions are ≤ 2 lines, math is ≥ 48 px, and nothing sits below y ≈ 860.

## Fixes

1. **NICE**, traps L7 (Choice D): the "4" has no "where from"; a kid may wonder why anyone adds 4. Give it a reason (a coin width):
   line → "Choice D, twenty plus ten pi, is what you'd get by adding a coin width, four, at each end of the run."
   caption → "Choice D, 20 + 10π, is what you'd get by adding a coin width, 4, at each end of the run."
   Then re-roll that one TTS line. The on-screen red "4" bars stay as they are.
2. **NICE**, intro / title pattern: the hook "Tess rolls a coin once around this half-disk. How far does its center travel?" follows the same
   template as hooks.txt `2026-11-29-triangle-tips-around-square` ("Jade tips a triangle all around a square. How far does it turn?").
   The title also mirrors that video's title ("Triangle Rolls Around a Square: Total Turn?"). Optional rewording, keeping it ≤ 14 words:
   "Tess's coin hugs this half-disk all the way round. How long is its center's trip?". Update the hooks.txt row to match.
   Keep the title (its "semicircle" search word matters) unless this pair is scheduled close to the triangle video; if it is, space them apart when publishing.
3. **NICE**, chapter "Your turn: a bigger coin" (narration.json `variant`, plus the meta.json description chapter line): it is word for word the
   variant chapter of `2026-11-29-coin-racetrack-lap`. Rename it to "Your turn: radius 3 around radius 5" in both places.
4. **NICE**, recap L3 sign-off "…watch its center swing. Keep rolling!": this is close to coin-racetrack-lap's "…follow its center. Happy rolling!".
   Change it to "Roll a coin around the corner of a book, and watch its center swing. Have fun pivoting!", with `SignOff text="Have fun pivoting!"`.
5. **NICE**, sol1-corners L2 (Composition.tsx, the `FT` "2" at `x={g.Rt + g.rc * 0.5 + 8} y={600 - 34}`): once the pivot ends, the coin
   (centre (893, 600), r 63) covers this label, and the gold-on-gold "2" is hard to read. Move it outside both coin positions:
   `x={g.Rt + g.rc + 70} y={600 + 70}`, or give it a white stroke halo.
6. **NICE**, Thumb: the "2" label floats about 60 px below-right of the coin, detached from its radius line. Put it just right of the
   radius end, at about (1235, 440) in the 1280×720 thumb. Optionally enlarge the trap-A mini figure (about 200 px wide) about 1.4× in the traps
   scene: its dashed red "inside" arc is hard to see.

## Fixed
1. done: traps L7 reworded ("adding a coin width, four, at each end of the run"), TTS re-rolled, check + words.json OK.
2. skipped: optional hook/title rewording (only a publish-spacing note vs the triangle video).
3. done: variant chapter renamed "Your turn: radius 3 around radius 5" (narration.json + meta.json description).
4. done: sign-off "Have fun pivoting!" (narration + SignOff).
5. done: corner "2" label moved to x=Rt+rc+70, y=670.
6. skipped: thumb label tweak / trap-A mini enlarge (not cheap, no re-render of thumb).
