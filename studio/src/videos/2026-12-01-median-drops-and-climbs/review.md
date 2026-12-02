# Review: 2026-12-01-median-drops-and-climbs

Verdict: FIXES 2 MUST + 4 NICE. The math is right: I re-solved it blind and got 55 (1, 2, 7, 9, 11, 12, 13), with variant 80
(1, 2, 8, 12, 18, 19, 20). `verify.py` passes. All four trap lists add up and do what the narration says: 48 fails clue 1
(3, 9 → 6), 52 fails clue 2 (9 + 10 = 19), and 56 and 58 meet every clue. There's no figure, so there's nothing to measure
off-scale. I found no answer leak before either pause (intro and question show only 9; variant/try2 show no 8/18/80).
Chapters match the timeline (0:00 / 1:04 / 2:42 / 3:19 / 4:16 / 4:41 / 5:18), each is ≥ 10 s, and the total is 5:37. The
title is 60 chars. The thumb hook "Which 7 Numbers?" shares no word with the title and reads at phone size. The description
has "(Level 5 of 5)", and pinned_comment is present. Every "missing" number in the line-end stills (sol1-left L3 "7",
sol2 L4 "11", traps L1 "12", variant-answer L2 "18") shows up on its spoken word in words.json, so there's no sync drift.

1. **MUST — sol2 L5 + its "When to pick it" card: the rule is false as spoken.** Removing the first or last of SEVEN
   numbers leaves SIX, an even count. That even count is the whole reason a middle pair appears. The line says "leaves an
   odd count of numbers", and the card (Composition.tsx line 446) says "and an odd-sized list is left". Both are wrong.
   - New line: "Pick this one when the list has an odd count, so taking off an end number leaves a middle pair."
     (re-voice this line only; it captions in 2 lines)
   - Card rows (lines 445–446): "Odd-sized list: take off the first or last number" / "and a middle pair is left".
     Re-key the `w(4, 'odd')` cue to a word in the new line (e.g. `w(4, 'middle')`).
2. **MUST — intro is 8.7 s (limit ≤ 8 s), and the question card lands at 8.7 s.** The 16-word hook is too long.
   - New hook (12 words, about 6 s): "Drop the biggest: the median falls. Drop the smallest: it climbs. Lowest total?"
   - Update the intro's `wd()` phrases ("remove the biggest" → "drop the biggest", "remove the smallest" → "drop the
     smallest", "guess the lowest total" → "lowest total"), or `wd` throws.
   - Update this slug's row in hooks.txt.
   - It's still guess-first, with no size claim and no method named.
3. **NICE — sol2 L4 skips the switch to "remove the smallest".** The voice goes straight to "On the other side it climbs
   one step"; only the slot-1 dip shows the switch. New line: "Two below nine is seven. Remove the smallest instead: it
   climbs one step, so slot five is eleven." Keep the `9 + 2 = 11` row, and keep "two above nine" if you want the 2
   spoken; the caption stays ≤ 2 lines either way.
4. **NICE — the captions mix words and digits for "one".** Add `"captions"` overrides in narration.json:
   - sol1-left L1 → "…6 numbers are left, slots 1 to 6."
   - sol1-fill L2 → "Slots 1 and 2 must be below 7, and different. The smallest choices are 1 and 2."
   - sol1-fill L4 → "Quick check: drop 13, and 7 and 9 average 8. Drop 1, and 9 and 11 average 10."
   - sol1-fill L5 → "Add them up: 1 plus 2 plus 7 plus 9 plus 11 plus 12 plus 13."
   - variant-answer L3 → "…: 1 and 2 below, 19 and 20 above."
   - variant-answer L4 → "1 plus 2 plus 8 plus 12 plus 18 plus 19 plus 20 makes"
   - traps L4 → "…Drop the 1: 9 and 10 add to 19, not 20."
5. **NICE — sol2 L6:** the green "Double the median's move!" chip (Composition.tsx line 447, y=610) sits on the violet card's
   bottom border. Move it to y=680, below the card, or grow the card to clear it.
6. **NICE — traps L2:** the red "≠ 8" is jammed against "=6" (`(3 + 9) ÷ 2 =6≠ 8`). Add a 20 px gap before the "≠ 8" part,
   and render "≠" at the same size as the 8. The "=" spacing in the KaTeX rows (`average =8`, `2 × 8 =16`) also looks
   tight; that's cosmetic.

## Fixed
1. MUST sol2 L5 + card: done (new line re-voiced; card rows "Odd list: take off an end number" / "and a middle pair is left", cue keyed to 'odd'/'middle').
2. MUST intro hook: done (new 12-word hook, 6.5 s line, question card at 7.0 s; wd phrases and hooks.txt row updated).
3. NICE sol2 L4 switch to "remove the smallest": done (a2 cue re-keyed to 'instead').
4. NICE caption digit overrides: done (7 captions in narration.json).
5. NICE sol2 L6 chip: done (y=730, below the card).
6. NICE traps L2 "≠ 8": done (20 px gap, size 72).
