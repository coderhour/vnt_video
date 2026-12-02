# Review: 2026-12-01-mirror-hands-after-two

Verdict: **FIXES 5 MUST + 7 NICE**. Math is correct.

Math: re-solved blind. Hour hand 60 + t/2, minute hand 6t on the left, 360 − 6t = 60 + t/2 → 13t/2 = 300 → t = 600/13 ≈ 46.15 (C).
Variant: 120 + t/2 = 360 − 6t → 480/13 ≈ 36.9. Minute-mark checks (t + 10 + t/12 = 60, t + 20 + t/12 = 60) are right. `verify.py` passes.
Each trap story is true as spoken: D = 300 ÷ 11/2, E = no head start, A = overlap at 120/11 ≈ 10.9 (same side), B = 90° head start.
All four wrong choices are explained. Packaging: intro 7.8 s, card + choices at 7.8 s, title 56 chars and no answer, thumb reads at phone size (but see 12), chapters all ≥ 10 s, "(Level 5 of 5)" and pinned_comment are present,
5:32 total. Batch colours are right: minute hand green, hour hand violet. The narration has no general "same direction → add/subtract" rule.

## Fixes

1. **MUST: traps L3 (Composition.tsx ~L533–545), false motion picture plus the twin's rule.** The two grey arrows converging on a "12"
   circle with "from opposite sides" say both hands close in on the 12. That is false here: the hour hand moves AWAY from the 12
   (60 + t/2 grows). It also copies the "closing in from opposite sides → add speeds" visual of `hands-race-to-twelve` (its
   Composition.tsx:680), which this batch must not use. Fix: delete the whole `<Win from={wf(scene, 2, 'angles')}>` block (arrows,
   circle, label). In its place, at x=1000, y=520, show a small blue `360°` ring chip "the two angles add to a full turn" (reuse the
   sol1-mirror L2 chip, BLU, size 48), start `wf(scene, 2, 'add up')`. Keep the green `6 + ½ = 13/2` row at (1000, 350).

2. **MUST: sol1-mirror L2–L5 (Mirror `minute`/`hour` keyframes), the figure points near the answer before the reveal.** From L1+60
   the hands sit at hour 70° / minute 290°. That is an exact mirror pose, and the minute hand points at mark ≈ 48. The nearest choice to
   that is C (600/13 ≈ 46.2), and it stays on screen from 1:41 to the reveal at 2:07. The brief's generic `t` pose (hour 80°, minute 240°,
   clearly NOT mirrored) was not kept. Fix: `minute = kf(f, [0, 24, L6, L6 + 40], [0, 240, 240, 276.92])` and
   `hour = kf(f, [0, 24, L6, L6 + 40], [60, 80, 80, 83.08])`. In L2 the flipped orange gap arc (120°, from 240 to 360, mirrored to 0–120)
   lands over the violet hour arc (0–80), and the two visibly don't match yet. Add a small AMB label "must be equal" at (cx, cy + 150),
   start `wf(scene, 1, 'equals')`, end L2. Update the outer ring arcs in L2 to `a0={240}` instead of 290 (both the AMB and grey `C.line`
   arcs), and the Flip arc to `a0={240}`.

3. **MUST: sol1-mirror L7, the row runs off the edge.** `≈ 46 minutes` at x=1490 ends at about x 1905 (limit 1880). Fix: change it to
   `T\`\approx 46 \text{ min}\`` at x={1480}, or move it to its own slot at x={960}, y={590}. The choice row starts at y=660, so check
   that it clears the chips.

4. **MUST: traps L2–L3 (Composition.tsx ~L530–531), chip over a fraction.** The amber chip "catch-up speed: one hand chasing the
   other" (y=510) cuts through the numerators "1" and "11" of the `6 − ½ = 11/2` row at y=600. Fix: move that EqSplit to y={640}. The
   card's inner bottom is about 800, so it still fits. Or move the chip up to y={480}.

5. **NICE: traps header (`hdr(...)`, every trap card), header against the border.** The choice-value fraction's numerator ("600",
   "720", "120", "540") touches the card's top red border. Move the header fraction down about 20 px, or the card top up 20 px.

6. **NICE: intro L1, the hook claim is too broad.** "Just once after two, the hands match up" is literally false: later hours have
   mirror times too. Reword with the same length, ≤ 8 s: "Fold Iris's clock through the twelve. Between two and three, the hands match
   just once!" The "Just once?" pill can stay. Also update the hooks.txt row: its hook and sign-off text ("Fold Iris's clock…",
   "Next time you see a clock…") no longer match narration.json ("Picture Iris's clock folded…", "Whenever you spot a clock…").
   "Iris" is also used in the hook of 2026-11-29-step-lists-to-100; consider another name, e.g. "Rosalind".

7. **NICE: sol1-mirror L1, a kid jump that also echoes the twin's wording.** "The minute hand is on the left side." gives no reason, and
   it reads like hands-race-to-twelve ("the minute hand comes back up the left side… 360 minus 6t"). Split it into two lines: "The hour
   hand is on the right, so its mirror twin, the minute hand, must be on the left." / "Its gap back to the twelve is three hundred sixty
   minus six t." This adds one line (about 4 s).

8. **NICE: variant-answer L5, the mark 20 has no "where from".** Reword and split: "Check with minute marks: at four, the hour hand
   points at mark twenty." / "So t plus twenty plus t over twelve equals sixty, and thirteen t over twelve equals forty." Also show
   `hour hand: mark 20` (VIO chip) on the first of the two lines.

9. **NICE: variant-answer L4, two arcs read as one ring.** The two equal green arcs (138° each) merge into one near-full ring. Add
   `≈ 138°` labels on each side of the fold, the same as sol1-mirror L7's `≈ 83°`, start `wf(scene, 3, 'minutes')`. Or draw the arcs at
   r·0.34 and r·0.44 so they read apart.

10. **NICE: sol2 L5, labels over the numerals.** The blue 15↔45 bracket at y=cy is drawn straight through the "9" and "3" numerals.
    Lift it 30 px, as was done for the 10↔50 bracket, or hide the quarter numerals during L5.

11. **MUST: asked L1–L2 (Asked, `ghost={{ deg: 300 ... }}` + "?" at 300°), a mirrored ghost hand shown before the pause.** The dotted
    green ghost hand and its "?" sit exactly at 300°, the mirror of the 2:00 hour hand, which is minute mark 50. Off-scale test: mark
    50 is nearest choice C (|50 − 46.2| = 3.8 vs D |54.5 − 50| = 4.5), and it stays up for 13 s before the pause. The brief said "no
    specific position, just the arc direction" and "no mirrored ghost hand" before the pause. Fix: drop the `ghost` prop. Shorten the
    counterclockwise arc to a 25° direction arrow (`a0={335}` to 360, with an arrowhead at 335°). Put the "?" just outside that arrow
    near 12 (about 345°, r·0.56). Keep both direction chips and the clockwise 60° arc.

12. **NICE: thumb, a word shared with the title.** The thumb "Fold the Clock?" shares "Clock" with the title tail "AMC 8 Clock
    Angles". The batch's other clock thumbs keep "Clock" off. Change the hook to "Fold It in Half?" or "Fold It?" (pair 4 in the brief).

Cross-video note (for the batch, not this video's fix): `hands-race-to-twelve` recap L2 states the general rule "Hands closing in from
opposite sides? Add the speeds. One hand chasing the other? Subtract them." `hands-opposite-after-four` traps L6 says "both hands
turn the same way… so subtract the speeds". Both should be reviewed against the batch rule.

## Fixed
1. done: traps D arrows/"12" circle deleted; blue `360°` chip + "the two angles add to a full turn" at x=1300 (x=1000 collided with the catch-up chip); green row kept.
2. done: Mirror keyframes now minute 240 / hour 80 (generic pose), arcs a0=240, "must be equal" label (below the clock ring, the review's spot hit the 6t label), starts at 'equals'.
3. done: `≈ 46 min` at x=1480.
4. done: catch-up chip moved to y=530 and the `6 - 1/2` row to y=665 (D row at 360).
5. done: trap header fraction moved down 23 px.
6. done: hook reworded ("Fold Rosalind's clock through the twelve. Between two and three, the hands match just once!"), Iris -> Rosalind (tag + cues), hooks.txt row updated.
7. done: sol1-mirror L1 split into two lines (+1 line, 50 lines total); all Mirror indices shifted.
8. done: variant-answer L5 split, "hour hand: mark 20" chip on the first line.
9. done: minute-side arc at r*0.46 so the two 138 arcs read apart (no labels).
10. done: 15/45 labels lifted 30 px more.
11. done: ghost hand dropped; ccw arc is 25 deg with an arrowhead at 335, "?" at 345 deg.
12. done: thumb "Fold It / in Half?".
Chapters re-copied into meta.json (total 5:40).
