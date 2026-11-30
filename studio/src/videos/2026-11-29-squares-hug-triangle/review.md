# Review: 2026-11-29-squares-hug-triangle (independent, Opus)

Verdict: **FIXES 2 MUST + 6 NICE**. The maths is correct: re-solved blind, 12 + 4√3 (D); variant 28; `verify.py` ALL CHECKS PASS.

Checked: 48 line-end stills, the thumb, and single frames after the cues the builder never saw (abs frames 150, 190, 3700, 3730,
3770, 4000, 4025, 4060, 4140, 5100, 5140, 5180, 7930, 9570, 9600, 9640).

## What holds
- Math: the gap is sides 2, 2 with an included angle of 120°, so its area is ½·2√3·1 = √3. Total 12 + √3 + 3√3. Variant: 4 + 16 + 4·2 = 28. The sol2 claim holds: the gap's
  height on base P2→(735,162) = 2·sin60° = √3 = the middle triangle's height on base P0P2. Every trap story is true as spoken
  (A: no gaps, C: 2 gaps or no middle, B: 1 gap, E: ½·2√3·2 = 2√3 per gap, so 12 + √3 + 6√3).
- Reveals: "= 120°" lands on "one hundred twenty", and the zoom-out plus the three 120° copies follow at +8/+22 f. The sol1-total row shows
  `4√3` on "four root three" (5086), and D turns green with ✓, confetti and chime at 5134, after the last word (5120). Variant: "= 28" at 9569
  ("twenty-eight" 9563), badge and chime at 9577. Nothing shows early.
- sol1-gap rotation (4000–4060): both icons fade in on "just like" and turn into place. The end pose matches the shaded half
  (90° bottom-left, 60° top, 30° bottom-right).
- Pre-pause limits hold. No grid or dots. The only figure label is the "2". The gaps are unshaded and the dashed hexagon edges are unlabelled. No 120°, no heights,
  and √3 appears only in the choice row and the L4 caption. The figure is to scale by necessity, and the only ruler is the "2" (hexagon ≈ 4.73 squares,
  which is the true area; brief accepted). Nothing else hints at the area: the "Goal" chip and the green hexagon outline in `asked` are neutral.
- Packaging: intro 6.9 s; question card and A–E choices are up at 6.9 s. Title is 59 chars, hook first, ends "| AMC 8 Geometry", no answer.
  The thumb "Join the Corners?" shares no key word with the title and reads at 320 px. Chapters 0:00/0:57/2:53/3:34/4:27/4:49/5:21
  match timeline.json and each is ≥ 10 s. "(Level 5 of 5)" and `pinned_comment` are present. Runtime is 5:43. The hook is distinct in hooks.txt and
  "Vantee" appears only in "Hi, I'm Vantee.". Captions are ≤ 2 lines and the stage stays above y ≈ 860.

## Fixes

1. **MUST: sol1-angle zoom-out, the 120° copies in G0/G1 overlap the bottom square's edges** (frame 3770: "120°" at G0 runs
   across the square's left side at x = 830, and G1 mirrors it). In `Angle`, change `p0 = pj(v, 785, 544)` → `pj(v, 758, 530)`
   and `p1 = pj(v, 1135, 544)` → `pj(v, 1162, 530)`. The gap is widest at the triangle's base line, so a 48 px label fits between
   the dashed edge and the square there.
   Same fix in `Gap` L4: the mini "√3" in G0/G1 sits on the gap centroid and crosses the dashed hexagon edge. Place the
   three tags at figure points (758, 530), (1162, 530) and (960, 205) instead of the centroids.

2. **MUST: sol1-gap L3, the "√3" label reads as the slanted side's length.** It sits at (1195, 348), about 45 px under the long side and
   about 50 px above the slanted side, and that slanted side was just called "long side two". From `wf(scene, 2, 'is root three', 1)`, draw a
   thick violet segment over the left half of the long side, `<line x1={1020} y1={300} x2={1380} y2={300} stroke={VIO} strokeWidth={10}/>`.
   Then move the √3 tag to (1200, 334), keeping it under that segment but clear of the slanted edge (slanted y at x = 1200 is about 404).

3. NICE: sol1-gap L2 icons are both amber, so "half of the gap" and "half of the middle" look like the same piece. Fill the
   `lA` icon violet at 0.35 over amber, like the shaded half above, and the `lB` icon `VIO` at 0.25, like the middle triangle. Also, the "30°" of the left
   icon and the "90°" of the right icon touch ("30° 90°", frame 4140). Move `lB` from 1560 to 1620.

4. NICE: sol2 L3–L4 never marks the middle triangle's base. Its height (P1→(895, 405)) is on base P0P2, not on the
   horizontal base used in sol1-center. From `wf(scene, 3, 'base of two')`, add `<Seg a={P0} b={P2} … color={VIO} w={2.6}/>` so both
   "base 2"s glow in violet.

5. NICE: sol2 L6 shows "= 180°" in the "gap angle + triangle angle = 180°" label at "gap's angle", about 2 s before "one hundred
   eighty". Drop the `<br />= 180°` from the Label, since the `EqSplit` row below already reveals `= 180°` on the word.

6. NICE: traps L7 shows the green "1" on "real height" (7919), about 0.8 s before "one" (7944). Use `wf(scene, 6, 'is one', 1)`.
   Traps L6 shows "= 2√3" with "½ × 2√3 × 2" at "one half". Split it into an `EqSplit` with `= 2\sqrt3` at `wf(scene, 5, 'is two root three', 1)`.

7. NICE (kid test, re-voice): sol1-gap L1 doesn't say why the height splits 120° into 60° and 60°. Reword it to "Both sides are two,
   so the height from the wide corner splits it into sixty and sixty." (Its caption: "Both sides are 2, so the height from the wide corner splits
   it into 60° and 60°.")

8. NICE: in the thumb, the violet "?" sits inside the middle triangle, so at feed size it asks "triangle area?". Keep the "?" and also
   stroke the hexagon `HEX` outline solid violet (`strokeWidth` ≈ 6) in `Thumb`, so the asked shape is the hexagon. The squares stay
   teal, with no gap shading.

## Fixed
1. done: Angle 120° copies moved to (758,530)/(1162,530); Gap L4 √3 tags put at figure points (758,530)/(1162,530)/(960,205).
2. done: violet segment over the left half of the long side, √3 tag moved to (1200,334).
3. done: lA icon violet over amber (0.35), lB violet 0.25; icons moved to lA=900, lB=1560 (1620 clipped the 30° label at the right edge).
4. done: P0-P2 base segment in violet on "base of two".
5. done: "= 180°" removed from the Label.
6. done: green "1" now on "one"; "= 2√3" split into its own EqSplit on "two".
7. done: re-voiced sol1-gap L1 ("Both sides are two, so it splits that angle into sixty and sixty."), tts check and name_check pass, words.json regenerated, chapters re-copied (runtime 5:45).
8. done: thumb hexagon outline stroked solid violet.
