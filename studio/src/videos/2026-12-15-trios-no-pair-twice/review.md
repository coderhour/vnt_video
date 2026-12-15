# Review: 2026-12-15-trios-no-pair-twice (Opus, fresh)

Verdict: FIXES 4 MUST + 5 NICE. Math is correct: I re-solved it blind and got 8 (each number in ≤ 3 trios, so ≤ 8·3/3 = 8; the cyclic
{i, i+1, i+3} construction reaches it). verify.py passes. Variant 4 is correct ({123, 145, 246, 356}, 15 distinct pairs). Every trap story is
true as spoken. Packaging is fine: intro 6.7 s, question card and choices on screen by ~7.9 s, title 50 chars with no shared word with the
thumb hook "How High Can It Go?", chapters 0:48 / 2:22 / 3:06 / 3:50 / 4:39 all ≥ 10 s, "(Level 5 of 5)" present, pinned_comment present,
length 4:53. The thumb is clear at phone size and shows no answer.

1. **MUST: variant-answer L6 (shown vs spoken).** The screen shows `15/3 = 5`, but the line only says "five". The 15 is never spoken or
   derived. New line: "Six numbers make fifteen pairs. Fifteen over three is five, but four is the real limit."
   (2 caption lines; re-voice only this line.) Same scene: the "pairs alone" Label (x 660, y 740) touches the fraction's denominator
   `3`. Move it to y = 775.
2. **MUST: traps, D card strike (Composition.tsx line ~502).** `<Strike x={140} y={226} w={220}>` runs through the header chip, which
   then reads "D 10" crossed out and can't be read. The strike must hit the wrong idea, not the chip label. Move it onto the
   result of the `8×4/3 → 10` row: `<Strike x={420} y={515} w={110} start={t(6,'but')} />`. Check the placement with a `--frames`
   still and adjust so it crosses the "10" only. Do the same for the C card's strike (line ~484), which is also on the chip
   (y 226) and lasts only a few frames (from 'happen' to L(3)): put it on the "9" of `28/3 → 9` (≈ x 330, y 395, w 70) and hold it
   to the end of that card, `end={L(3)}`, with the start moved to `t(2,'nine')`.
3. **MUST: sol1-build L3 (the construction is never counted to the end).** The ×n counter stops at **×6** at the end of L3
   (frame 3600 ≈ L3's end), and trios {7,8,2} and {8,1,3} never step in. At L4 the picture jumps straight to the full edge
   diagram. "Keep turning, all the way around" is never shown, so the kid can't see that there are 8 trios, and that count is
   the whole point of the construction. Fit all 8 steps inside L3: start the auto-steps at 'keep' and step every ≈ 15
   frames so that ×8 lands before L3 ends. If L3 is too short for that, put the last two steps at L3 end + 10 / + 25 and
   push the start of the L4 edge-type pass back by 40 frames. The counter must reach **×8** and all 8 triangles must be visible together for ≥ 1 s before the edge-type pass.
   (8 is already on screen as the ceiling from sol1-spots, so ×8 here is not an early reveal.)
4. **MUST: sol1-build L2 / L4 (no "where from" for "used exactly once").** L4 claims that each pair at distance 1, 2 or 3 is used
   exactly once, but nothing says why. The reason is that each trio has exactly one pair of each step size, and turning it 8 times
   hits each distance pair once. L2 only names two steps, and the 1–4 pair (step 3) has no label. New L2: "Take the trio one, two,
   four. Its pairs are one, two, and three steps apart." Add a third arc label "step 3" on edge 1–4 (orange, 48 px, outside the
   octagon, left of the 1–4 chord, e.g. x ≈ 1080, y ≈ 330) next to the existing "step 1" / "step 2".
5. **NICE: hook (intro L1) vs hooks.txt.** "Can you find the most?" reuses the batch's most common closer ("Can you…?" appears in
   about 10 rows, and "Can you find the…" is also in dodecagon-inner-crossings). The name Beatrix is unique. A distinct line in 12 words:
   "Beatrix groups one to eight in threes, no pair twice. How many?" It makes no size claim and doesn't name the method.
6. **NICE: traps L5 (kid jump).** "So eight can't join any trio" skips the reason. New L5: "Any trio with eight needs two of one to
   seven, and that pair is used." New extra line L6: "You're stuck at seven. Stuck isn't the same as the most!" Keep the existing
   "stuck at 7 ✗" / "stuck ≠ most" timing on the new L6.
7. **NICE: sol2 L6.** The screen shows "4 trios need 8 partners > 7", but the line doesn't say seven. New line: "And four trios need
   eight partners, but there are only seven. So nine fails."
8. **NICE: captions split across a hyphen.** question L2 breaks "3-/element" and variant-answer L6 breaks "single-/number". Add
   a caption override with a no-break hyphen (U+2011) in "3‑element" (and "single‑number" if that line is kept).
9. **NICE: sol1-bound L4.** "3 trios → 6 partners" / "4 trios → 8 partners" are set in KaTeX serif while the other labels are
   Nunito. Use `\text{}` with the Nunito font, or plain Labels (56 px), for consistency. Cosmetic.

## Fixed
1. variant-answer L6 re-voiced (15 spoken), "pairs alone" label moved to y 775: done.
2. traps D/C strikes moved onto the "10" and the "9" (C held to L(3), start at 'nine'): done, checked on stills.
3. sol1-build counter reaches x8 inside L3 (steps every 12 frames from 'keep'), all 8 triangles held ~1.2 s before the edge pass: done (frame 3650 checked).
4. sol1-build L2 re-voiced "its pairs are one, two, and three steps apart", orange "step 3" label on 1-4: done.
5. Hook: "Beatrix groups one to eight in threes, no pair twice. How many?" (intro 5.6 s); corrected row appended to hooks.txt: done.
6. traps L5 reworded + new L6 "You're stuck at seven..." (later cues shifted by one line): done.
7. sol2 L6 now says seven: done (strike re-keyed to 'nine').
8. U+2011 caption on "3-element"; "single-number" line was replaced: done.
9. sol1-bound L4 labels now Nunito spans at 64 (>= 48 px): done.
verify.py extended (distance classes 8/8/8, 4x2=8>7, 15/3=5>4) and passes. tts check all match, name_check ok, words.json rewritten, meta chapters re-copied.
