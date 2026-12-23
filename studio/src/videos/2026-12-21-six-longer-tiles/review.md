# Review: 2026-12-21-six-longer-tiles

Verdict: **FIXES 2 MUST + 3 NICE**. No math error.

Math, re-solved blind: GCF(n, n+6) = GCF(n, 6) = 3 means 3 divides n and 2 does not, so n = 3, 9, ..., 45, which is **8**. Variant: GCF(n, 10) = 5 means n = 5, 15, ..., 65, which is **7**. `verify.py` passes. Every trap story is true as spoken: 16 = multiples of 3 up to 48; 25 = odd numbers; 17 = 25 − 8 odd numbers that 3 doesn't divide, which have GCF 1; 9 = 50/6 rounded up, and 51 is past 50. The examples 6×12, 9×15, 3×9 and 15×25 are right.

Packaging is OK:
- The question card and choices are up at 6.4 s. The intro is 6.4 s.
- The title is 55 chars, starts with the hook and ends "| AMC 8 Number Theory".
- The thumb hook "Nothing Bigger Fits?" shares no word with the title, reads at phone size and shows no answer.
- The chapters are all ≥ 10 s and match the timeline. The description has "(Level 5 of 5)". `pinned_comment` is there.
- The total length is 5:33.
- Jerome, the hook and the sign-off appear nowhere else in hooks.txt.

The other checks are OK:
- **No answer before the pause.** The rectangles before the pause are 380×560, 285×420 and 190×280, the same 1.47 ratio every time. That gives n ≈ 12.7, not a whole number, and the answer is a count, so the drawing can't be measured for it.
- **No 8 or 7 early.** Neither shows before "Eight!" or "Seven!". The 8 badge stays up for 2.6 s and the 7 badge for 2.6 s.
- **Results stay up ≥ 2 s.** The shortest are: "beats 3" 2.8 s, "3 tiles of side 3" 2.5 s, "past 50" (traps) 2.9 s, and the variant's "5" 2.5 s (then it shows again on try2).

## Fixes

1. **MUST: traps L4 overlap (frames 6810–6855).** The "1 × 1 tile" chip, the labels 1/5/7, the purple odd dots and the 50 strip from L3 stay on screen until `L4 + 45`. Meanwhile the new row "17 = odd, and 3 does NOT divide n" (y = 300) is drawn on top of the red chip, which sits at y ≈ 330, x ≈ 83–363. Checked by rendering frame 6830.
   Fix in `Composition.tsx` `Traps`: change both `<Win ... to={L4 + 45}>` (the strip Win, line ~498, and the odds Win, line ~514) to `to={L4}`. The chip appears at frame 6735, so it still stays up 2.5 s.

2. **MUST: sol2 L3, the 12th tile cell ("6") shows 2.6 s after it is spoken.** `t2[5]` uses `wd(scene, 2, 'six', 1)`, which is the "six" in "repeats every **six**" (frame 5108). The table's "six" is spoken at frame 5029, and until then the last cell stays empty.
   Fix: in `Sol2`, set `t2`'s last entry to `wd(scene, 2, 'six')`, which is nth 0. Keep `'six', 1` for the "repeats every 6" row.

3. **NICE: the `asked` scene copies the twin's wording.** It is near-twin `2026-12-01-biggest-tile-four`: L1 is 91% the same line ("A square tile covers the rectangle exactly when its side divides both …"), and L2 is 80% the same.
   Reword:
   - L1: "No gaps, no overlaps: the tile's side must divide both n and n plus six."
   - L2: "So the largest tile is their greatest common factor, and we need exactly three."

   After rewording, re-cue the rows:
   - Row 1: parts at `'gaps'`, `'must'`, `'divide'`.
   - Row 2: `'largest'`, `'greatest'`.
   - Row 3: `'need'`, `'exactly'`, `'three'`.

   Re-run the TTS check.

4. **NICE: the `SignOff` text doesn't match the spoken line.** The card says "Try a gap of your own tonight. Cheers, puzzlers!", but the voice and caption add "and see which tiles win".
   Use `text="Try a gap of your own tonight, and see which tiles win. Cheers, puzzlers!"`, or keep it as it is if the card can't fit that width.

5. **NICE: a stray dot in sol1-gap L2.** The 26 px purple dot `Circle` at `(GX, GY + STH)` (start `steps[4]`) is never mentioned. Either delete it, or keep it only if the voice says "n ends here". The dashed ghost-tile column already shows the tiles meeting the split line.

## Fixed
1. traps L4 overlap: done (both Win `to={L4}`; frame checked on stills, clean).
2. sol2 12th cell cue: done (`wd(scene, 2, 'six')`; cell 6 now appears with the table's "six").
3. asked rewording: done (L1/L2 reworded, captions added, row cues 'gaps'/'must'/'divide', 'largest'/'greatest', 'need'/'exactly'/'three'; TTS check, name_check, words.py rerun).
4. SignOff text: skipped, the longer text overflows the screen width (tried, reverted); card keeps the short text.
5. stray dot in sol1-gap: done (Circle removed).
