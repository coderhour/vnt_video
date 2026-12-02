# Review: 2026-12-01-nine-dot-segments

Verdict: **FIXES 1 MUST + 4 NICE.** The math is correct.

Checked:
- Math re-solved blind. 3×3: C(9,2) = 36. Pairs with a lattice point strictly between them are the 3 rows, 3 columns and 2 long
  diagonals, so 8. 36 − 8 = 28 (B). Sol 2: 12 sides + 8 short diagonals + 8 (1,2)-slants = 28. Variant 3×4: C(12,2) = 66.
  Bad pairs: rows 3×3 = 9, columns 4, (2,2)-diagonals 2 each way = 4, total 17. 66 − 17 = 49. `verify.py` passes. Every trap
  story is true as spoken: C = 36 − 6, D = 36 − 4 (centre four), A = 20 (worded "what you'd get if").
- No answer leak before the pause. The only segments shown are the asked-scene examples. 28 first appears at sol1-answer L2,
  and 49 at variant-answer L6. There are no lengths, so nothing is off-scale.
- Packaging. The intro is 7.5 s. The question card and the choice row are up at 7.5 s. The title is 53 chars, starts with the
  hook and ends "| AMC 8 Counting". The thumb "Think It's 36?" shares no word with the title, reads at phone size and shows no
  answer. The description follows §7 and includes "(Level 5 of 5)". Chapters match timeline.json and each one is ≥ 10 s. The
  pinned_comment is there. Duration is 5:08.
- Captions are all ≤ 2 lines. No stage element is below y ≈ 860, and no text is under 48 px.

## Fixes

1. **MUST**, variant-answer L3–L5, `Composition.tsx` line 774. The "4 more" label (the 4 column segments) has
   `end={L4}`, so it is gone when the voice says "9 plus 4 plus 4 is 17". At that point only one 4 ("2 each way = 4") is on
   screen. Fix: remove `end={L4}` and change the text to `columns: 4`. Keep it at x=1400, y=374, on the `3 × 3 = 9` row,
   so it stays up through L6. It does not collide with the "2 each way" row at y=485.
2. **NICE**, variant-answer L4, lines 775–776. "2 each way" (x=960) and "= 4" (x=1330) leave a big visual gap. Fix:
   move "= 4" to x=1255, or make it one label: `2 each way = 4`, starting at the word "four".
3. **NICE**, sol2 L7, lines 547 and 549. The red "2 steps straight" example is drawn at `op={0.7}` over the green top row,
   so it reads as brown. Fix: use `op={1}` and `w={14}` for both red example segments, so they read as red on top of the
   tally colours.
4. **NICE**, sol2 L2 (kid test, "where from" for 12). The screen shows "2 per row / 2 per column / 12", so the jump from
   2 + 2 to 12 is not spelled out. Fix: reword the line to "Shape 1: short sides between neighbors. Three rows have two
   each, and three columns have two each. That's twelve." Change the labels to "3 rows × 2" and "3 columns × 2", timed to
   "rows" and "columns". This needs a TTS re-run of that one line and a re-copy of the chapter times.
5. **NICE**, intro hook (hooks.txt). "… That's the trap!" ends the same way as `2026-12-01-hands-opposite-after-four`
   ("Tariq bets … That's the trap!"), and both are in the same batch. Fix: "Sana joins every pair of these nine dots and
   counts thirty-six. Is she right?" This adds no new numbers or method. Update the hooks.txt row, then re-run TTS for the
   intro line (keep it ≤ 8 s).

## Fixed
1. MUST columns label: done (removed end, text "columns: 4", stays through L6)
2. NICE "= 4" gap: done (x=1312, right after "2 each way")
3. NICE red examples: done (op 1, w 14)
4. NICE sol2 L2: done (reworded line, labels "3 rows x 2" / "3 columns x 2" timed to words; TTS re-run, chapters re-copied)
5. NICE intro hook: done ("Is she right?", hooks.txt updated, cue re-keyed to "right", label "right?")
