# Review: 2026-11-29-circle-in-the-gap (independent, SKILL §8)

Verdict: **FIXES: 4 MUST + 7 NICE**. Math is correct.

## Checks that passed
- **Math:** I solved it without looking at the solution. Big circles: (4+9)² − (9−4)² = 144, so the gap is 12. The small gaps are 2√(4r) and 2√(9r), and 10√r = 12 gives r = 36/25 (C). The flip-rule form 1/√r = 1/2 + 1/3 = 5/6 agrees. Variant: 1/√r = 1 + 1/2 gives r = 4/9. `verify.py` passes.
  All four trap stories are true as spoken: B is √r, A is 1/r, D is 1/4 + 1/9 flipped, E drops the 2 and gets 144/25. "A circle in the gap must be smaller than both circles" is true, because r = (1/(1/√a+1/√b))² < min(a,b).
- **Off-scale figures:** Figure A measures 1.03 against the "4" (nearest B) and 2.19 against the "9" (nearest D). The variant figure measures 0.30 against the "1" and 0.83 against the "4" (true value 0.44). Neither figure works as a ruler. The true-scale figure only appears after the pause.
- **No answer leak:** 36/25, √r = 6/5 and the ✓ on C first appear on sol1-solve L2–L5. 4/9 first appears on variant-answer L4. Both chimes sit at the end of the line. The captions "36/25!" and "4/9!" belong to the reveal line itself.
- **Packaging:**
  - Intro is 6.9 s. The full card and the A–E row are up by 7.5 s (checked at frame 240).
  - The hook uses no size claim and doesn't name the method.
  - Title is 58 characters and ends "| AMC 8 Geometry". Thumb text "Squeeze It In?" shares no key word with it and reads at phone size. The thumb has no answer and no choices.
  - Description: the chapters are each ≥ 10 s (the shortest, the variant, is 23 s), "(Level 5 of 5)" is there, the query words "touching circles" and "tangent" appear, and `pinned_comment` is present.
  - Duration is 6:11. `"mp4": "pending"` is correct.

## Fix list

1. **MUST: try1 (pause): the figure is missing.** The pause shows only the prompt card, the choices and the countdown. The prompt says "as shown", and the brief asks for figure A here. It is also the only place where the "r" label (added on the last word of asked L2) would stay visible.
   Fix in `Pause`:
   - Move `<ChoiceRow x={60} y={600} …>` to `y={450}`.
   - Add `<Fig g={GA} v={V_P} tag><RadLabels g={GA} a="4" b="9" /><FLab x={732.4} y={880} parts={[['r', 0]]} color={VIO} size={72} /></Fig>` (V_P is already defined: line at y 800, x ≈ 55–450, circles start around y 620).
   - Check that the figure clears the choice row (row bottom ≈ 570) and the "not to scale" tag stays above y 860.

2. **MUST: try2 (variant pause): the figure is missing.** The brief says the PauseCard sits over the variant card *and its off-scale figure*. Without the figure, the kid works blind.
   Fix in `Pause2`: add `<Fig g={GV} v={V_VP} tag><RadLabels g={GV} a="1" b="4" /></Fig>` (V_VP is already defined; the VCard ends at about y 410). No "r = ?" pill and no answer.

3. **MUST: sol2 (all 7 lines): the gap-bracket labels collide.** At `V_S` (scale 0.7) the 4√r bracket is only about 100 px wide on screen, so the 56 px labels run into each other and into the bracket ticks. It renders as "'4√r⌐6√r⌐", and the 12 bracket sits right under it.
   Fix in `SolFlip`'s `<Fig>`:
   - Draw the two small brackets with the label *under* the stroke: add a `below` prop to `FBr` that puts the text at `y + 52/s`.
   - Move the 12 bracket from `y={940}` to `y={1010}` (screen ≈ 787, under 860).
   - Or give sol2 more figure room: shrink the equation column's left x from 650 to 700 and use `V_S = { s: 0.75, tx: -300, ty: 60 }`. Then re-check that the rule card at x 620 clears the right circle.

4. **MUST: asked L2: labels pile up on figure A.**
   - "radius + radius" (FLab at y 684) sits directly on top of the "4"/"9" drop labels (y 745).
   - The "r" label at (812, 780) lands on the right circle's stroke, next to the blue dashed drop.

   Fix:
   - Move the "radius + radius" FLab to `y={585}` (above the dashed centers segment).
   - Move the "r" FLab to `x={732.4} y={880}`, centered, just under the line below the small circle's touch point. It must stay left of the "not to scale" tag, so shift the tag right by 60 px if they touch.

5. **NICE: traps L4 (card D): the green row touches the chip.** The green `1/√4 + 1/√9` row (and the red `→ 36/13` row before it, both at y 560) touches the bottom of the "flip rule, no roots" chip (y 485). Move both rows at x 540 to `y={600}`. Move the strike from `y={632}` to `y={672}`.

6. **NICE: question L3: the sentence is not highlighted.** The small-circle sentence is never highlighted (the brief asks for it on L3). Only m1–m3 exist. In `QCard`, add `m4={wf(scene, 2, 'a small circle')}` and wrap "A small circle fits in the gap between them" with `mk(m4, …)`.

7. **NICE: three captions differ from the voice** (only `captions` in narration.json changes, no re-voice):
   - variant L1 currently shows "2 circles with radii one and 4" (the digit converter skipped "one"). Add `"Your turn! Two circles with radii one and four rest on a line and touch.": "Your turn! 2 circles with radii 1 and 4 rest on a line and touch."`
   - traps L5: the caption says "dropped the 2" but the voice says "left out the two". Change it to `"Choice E, 144/25, is what you'd get if you left out the 2 in front of each small gap."` (The card's "dropped the 2" chip can stay.)
   - variant-answer L2: the caption drops "which is". Change it to `"That's 1 plus 1/2, which is 3/2. Flip it: √r is 2/3."`

8. **NICE: sol2 L2: the rule has no "where from".** The gap rule is stated, and L3 only checks it on the three gaps. To give the kid the reason, add one short line after L2 (re-voice only that line), with the row `(R + r)^2 - (R - r)^2 = 4Rr` on screen as it is said:
   "That's because radius plus r, all squared, minus radius minus r, all squared, is always four times the two radii."
   This is optional. Don't cut a trap line to make room.

9. **NICE: variant-answer L2: `√r = 2/3` floats alone.** It sits at x 1100, far right of its row, with no flip cue (sol2 has a "⇅ flip" pill).
   - Move it to `x={720} y={420}`, right after `= 3/2`.
   - Add the same `<Chip … color={VIO}>⇅ flip</Chip>` at `wf(scene, 1, 'flip it')` between them, or just above.

10. **NICE: sol1-big L2–L6 and sol1-left L2–L5: labels sit on circle strokes.**
    - sol1-big: "4 + 9 = 13" crosses the blue circle's outline.
    - sol1-left: "4 + r" sits on the green circle's stroke near the baseline.

    Fix: give `FLab` the same background halo `FBr` uses (`stroke={C.bg} strokeWidth={14/s} paintOrder="stroke"`). Or move "4 + 9 = 13" to `x={700} y={548}` and "4 + r" to just above the hypotenuse's midpoint.

11. **NICE: intro hook name repeats.** "Leo" also opens two other hooks in this batch (`eight-dot-right-triangles`, `erase-zeros-and-ones`). The wording is distinct, but swapping the name (e.g. "Nora rolls a marble into the gap under two touching balls. How big is the marble?") avoids a templated feel. Re-voice the intro line only.

## Fixed
1. done: try1 now shows figure A (RadLabels + "r"), choices moved to y 440, question card widened to 1440 (5 lines overflowed onto the choices), figure view `V_P` shrunk to s 0.45 so it clears the choices; "not to scale" tag shifted right (`tagDx`).
2. done: try2 shows the variant figure with 1 / 4 labels, no answer.
3. done: sol2 small brackets label under the stroke (`below`), 12 bracket moved to y 1010; checked on stills.
4. done: "radius + radius" moved to y 585 and the 4/9 radius labels fade out as it appears; "r" under the line at x 732.4 (tag shifted right by 240).
5. done: traps D rows to y 600, strike to 672.
6. done: QCard `m4` highlights the small-circle sentence on question L3.
7. done: three captions fixed (variant L1, traps L5, variant-answer L2).
8. skipped: optional extra sol2 line (would shift every line index in the scene; no trap line cut).
9. done: sqrt r = 2/3 moved next to 3/2 with a "flip" chip between.
10. partly: FLab halo widened to 14; labels not moved (halo keeps "4 + 9 = 13" and "4 + r" legible on the stills).
11. done: intro hook name Leo -> Nora (re-voiced; voice check all lines match, name_check ok, words.json regenerated, chapter times re-copied to meta.json).
