# Review: 2026-12-14-half-circle-unfold (Opus, independent)

Math: re-solved blind. Fold 1 puts the loose edges right and its crease left; fold 2 sends the fold-1 crease right; fold 3
sends both fold-2 creases right. Right side = 2 loose edges + 1 + 2 = 3 creases → **3 holes (A)**. Variant: 1 + 2 + 4 = 7.
`verify.py` → `OK: answer 3 (choice A), variant 7`. Every step, trap story and the variant check (16 layers → 15 creases,
8 on the left) is true as spoken. No answer leak before the pause: the strip has one solid outline, no creases or layers, and nothing measured off the figure lands on the answer
(it's a count). Intro 6.2 s, card + choices from 6.2 s, chapters all ≥ 10 s, 4:40 total, title 58 chars, meta valid,
pinned_comment present. No copied scenes from letter-fold-snip / stepped-cut-unfold / fold-and-snip (different layouts).

## Fixes

1. **MUST: variant, "FOUR folds" chip covers the header.** `Variant`: `<Chip x={1530} y={70} center …>` sits on top of
   "AMC 8-style · Level 5" (x ≈ 1520–1860, y ≈ 72) and touches the strip top (y 150). Move it under the variant card,
   in the empty space on the left: `<Chip x={100} y={540} start={wf(scene, 0, 'four')} color={VIO} size={52}>FOUR folds</Chip>`
   (not centred; the card ends at y ≈ 495 on L1–L2, and nothing else is there).

2. **MUST: variant-answer L6, the ✓ is drawn over the 7.** `<Label x={420} y={436} …>✓</Label>` overlaps the green `= 7`
   of `15 − 8 = 7` (the 7 ends at x ≈ 475), so it reads like a struck 7. Move it to `x={510}`.

3. **NICE: variant-answer L6, the `= 7` appears before "seven" is said.** `wf(scene, 5, 'leaves', 0, 6)` → `wf(scene, 5, 'seven')`.

4. **NICE: thumb hook shares a word with the title.** Title "…3 Folds…" / thumb "Picture It Unfolded?" share "fold".
   Use the runner-up from the brief: **"Count Before Opening"** (no word in common with the title, no answer).
   Also in the thumb, draw the dashed "open sheet" outline the same height as the strip (top/bottom at the strip's
   y ≈ 180 / 540). At the moment it is shorter than the strip, which doesn't read as "the sheet it opens into". The scissors
   reach x ≈ 1250 of 1280, so shift them ~30 px left.

5. **NICE: sign-off is nearly the same as letter-fold-snip (same batch).** Theirs: "Grab a paper strip, fold a letter, and snip
   it yourself. Happy snipping!" Ours: "Grab a scrap of paper, fold it three times, and test it yourself. Keep snipping!"
   Re-voice recap L2 as "Try it on a sticky note: fold three times, cut, and count the holes!" with
   `SignOff text="Happy hole hunting!"`.

6. **NICE: the intro echoes letter-fold-snip's "Edie snips her folded strip…".** Optional new hook (12 words, no number,
   no method): "Otis cuts one half circle from folded paper. Call the hole count?"

7. **NICE: traps L5, choice B 4.** "Counted the left creases" is true but not a slip a kid would make. The tempting route is
   Solution 2 with the loose ends left in, which is also worded as "what you'd get if…":
   "Choice B, 4, is what you'd get pairing all 8 ends. The 2 loose ends have no partner." The card then shows a struck
   `8 ÷ 2 = 4` row and the 2 dark loose ends pulsing, replacing "the 4 left creases / from fold 3". The left arcs stay grey.
   This keeps the trap story and doesn't add a line.

8. **NICE: traps L2, the struck `= 5`.** The red strike sits on the "=" bar, so it reads "– 5". Lower the strike to the
   middle of the 5 (about +8 px), or strike only the 5.

9. **NICE: sol1-first L3 caption mixes "hole number one" with digits ("2", "3").** For a consistent caption, set the caption
   to "And hole number 1 gets a mirror twin across the crease. Hole number 3!" (spoken text unchanged).

## Fixed
1. done: FOUR folds chip moved to x=100 y=540 (left, under card).
2. done: variant-answer check mark moved to x=510.
3. done: `= 7` now keyed to "seven".
4. done: thumb hook "Count Before Opening"; dashed sheet same height as strip; scissors 30 px left.
5. done: recap L2 re-voiced "Try it on a sticky note: fold three times, cut, and count the holes!"; SignOff "Happy hole hunting!"; script.md updated.
6. skipped: optional intro hook, current hook kept.
7. done: traps L5 re-voiced (pairing all eight ends; two loose ends no partner); struck 8 / 2 = 4 row, pulsing loose-end rings, left arcs stay grey.
8. done: strike on = 5 lowered 8 px.
9. done: caption override for sol1-first L3 ("hole number 1 ... Hole number 3!").
Meta chapter list refreshed; words.json regenerated; all stills re-read.
