# Review: 2026-12-14-tile-square-frame (Opus reviewer)

Math: re-solved blind (corner cases 21 + 13 + 13 = 47; seam cut 34 + 13 = 47; variant 144 + 89 + 89 = 322). verify.py passes.
No answer leaks: 47, the ✓ and the variant's 322 first appear on their reveal lines, and the pause cards show the figure. The figure has
no lengths, so nothing on it can be read off as a ruler. Packaging is fine: the intro is 5.9 s; the question card and choices
are on screen by 5.9 s; the title is 57 characters; the chapters are all ≥ 10 s; the video is 5:03.

1. **MUST: traps L7/L8 (B 42), the trap story is vague and the rebuttal doesn't answer it.** "added just eight to thirty-four, one
   for each seam" never says what "one" is. Then L8 ("we only cut one seam") argues against a cut the kid never made. A real,
   checkable slip: the kid sees that the loop has 8 seams where a domino can sit and adds one tiling per seam (a lone domino, all
   other squares singles). The truth: 7 of those 8 one-domino tilings are already inside the 34. Only the cut seam is new, and it
   brings 13, not 1. Reword:
   - L7: "Forty-two adds eight to thirty-four: one lone domino on each of the eight seams."
     Caption: "42 adds 8 to 34: one lone domino on each of the 8 seams."
   - L8: "But seven of those are already in the thirty-four. Only the cut seam is new, and it brings thirteen, not one."
   - Visual L8: at "seven of those", grey out the 7 uncut seam marks with a small "already in 34" label (48 px, at x 1340, y 420).
     Keep the cut seam amber. Then the domino + strip of 6 + "13, not 1" as now. Retime the `ringSeams` / `strip of 6` /
     `13, not 1` triggers to the new words (`'seven'`, `'cut seam'`, `'thirteen'`).
   - verify.py: add a check that exactly 8 tilings have one domino, that exactly 1 of them crosses the cut seam (so 7 are in
     the 34), and that `cross == 13`. Sketch: build the explicit tiling list (as `count_cross` already does), then
     `one = [t for t in out if sum(len(x) == 2 for x in t) == 1]`; `assert len(one) == 8 and sum((corner, right) in t for t in one) == 1`.
     I ran this check: 8 and 1.
2. **NICE: sol1-strip L5, wording copied from near-twin `2026-11-17-subsets-no-neighbors`.** "each count is the sum of the two before
   it" is word for word in its `split` and `recap` lines. Reword: "So each count adds up the two counts just before it. Two plus one
   is three. Three plus two is five." Change the on-screen rule row to match: "each count = the two before it, added".
3. **NICE: thumb and hook vs same-day `2026-12-14-triangle-grid-dots`.** Its hook is "Dmitri dares you … before he does" and its thumb
   is "Beat Dmitri's Count". "Can You Beat Dina?" is the same named-rival "beat" idea. Change the thumb to "Dina Missed Some!"
   (no answer, no shared title word, "Dina" stays purple). Keep the spoken hook.
4. **NICE: traps L3/L4 (D 55), colors.** "6 left" is the correct fact but it is drawn in error red (`RED`), which reads as a
   second mistake. Make it `OK` green. At `wf(scene, 3, 'only')`, add a `Strike` over "strip of 7?" (x 450, y 478, w 220).
   `= 55` comes in 10 frames after "twenty-one" and is missing from the L3 end still. Start it at
   `wf(scene, 2, 'twenty one')` so it shows during L3.
5. **NICE: sol1-corner L2/L4/L6, the mini frames disappear.** After the unroll, each case slot shows only the lone tile above a strip,
   so the kid loses which corner tile it was. Keep a faint mini frame (cell 40 px, opacity 0.35) behind each case's tile at
   y 100–220 with that case's tile drawn on it, as in the brief ("mini frames … Case 1/2/3").
6. **NICE: sol2 L4 and variant-answer L3, the dominoes float.** The seam-crossing domino (sol2, x ≈ 1410, y 300) and the
   right/down dominoes (variant-answer, x ≈ 1010) float alone. Draw them on a small frame (cell 40 px) at (0,0)-(0,1) /
   (0,0)-(1,0), with the seam bar, so "across the seam" and "to the right / below" can be seen.
7. **NICE: recap L1, the end still is mid-animation.** At the line's end the loop↔strip morph shows overlapping cells (cells on top of
   each other at x 160–330). Let the open-and-close finish by 85% of the line and rest on the closed frame for the end.
8. **NICE: variant L1, a pulse is left on.** At the line's end, cell (1,0) of the 4×4 frame still has its amber pulse outline. End
   each pulse at full fade (check that the last pulse, `p0 + 11*5`, plus its length ends before the line does).

## Fixed
1. done: traps L7/L8 reworded (lone domino per seam; "seven already in the 34, the seam we cut brings thirteen"), 7 uncut seams greyed + "already in 34" label, triggers retimed; verify.py checks 8 one-domino tilings, 1 across the cut seam.
2. done: sol1-strip L5 reworded, on-screen rule "Each count = the 2 before it, added".
3. done: thumb now "Dina Missed Some!".
4. done: "6 left" green, Strike over "strip of 7?", "= 55" starts at "twenty one".
5. done: faint mini frame (cell 40, opacity 0.35) with each case's tile, right of each Case label.
6. done: faint mini frames with seam bar behind the sol2 and variant-answer dominoes.
7. done: recap loop/strip morph closes by 85% of line 1.
8. done: variant L1 pulse stride compressed so the last pulse ends before the line does.
Voice: all lines match, name_check ok, words.json rebuilt, meta chapters updated (video 5:04 = 304 s). No text under 48 px.
