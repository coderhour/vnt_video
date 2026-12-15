# Review: 2026-12-15-disjoint-max-min (Opus, fresh)

Math re-solved blind: 602 disjoint non-empty pairs, 129 with max(A) < min(B), 473. Variant 180 − 49 = 131. Sol 2 per-size
good splits 2^m − m − 1 = 1, 4, 11, 26, 57 → 15 + 80 + 165 + 156 + 57 = 473. All correct. No leftovers from another video in
Composition.tsx: every label, number, tile set and colour belongs to this problem. Chip rows carry no letters anywhere. No
answer leaks: 473 appears only as a plain chip before sol1-answer L2, and no variant number shows before variant-answer.
Question card and choices are up at about 7.4 s, intro is 7.1 s, total 5:05, chapters all ≥ 10 s, hook and name are
unique in hooks.txt.

1. **MUST: traps L6 (442): the trap story isn't true as spoken.** "Letting set B be empty in the bad count" over the table as
   built (k = 1…6) gives 32 per row × 6 = 192, and 602 − 192 = 410, not 442. 160 needs B allowed empty for k = 1…5 only, which is
   the bank's slip: forgetting the "− 1" in each of the five rows. Also, the red `Strike` over "160" makes the card read
   "~~160~~ not 129", so it looks like both are wrong.
   Fix the narration (re-TTS this line only):
   `"Four hundred forty-two forgets the minus one in each row: five rows of thirty-two, one hundred sixty."`
   caption: `"442 forgets the minus one in each row: 5 rows of 32, 160."`
   On the card, delete the `<Strike …/>` and the "not 129" EqSplit. Replace the top label with
   `forgot the − 1 in each row` (48 px, start 'forgets'). Row 2 (y 385) gets `2^{k-1}\cdot 2^{6-k} = 32` (64 px, start 'thirty-two').
   Row 3 (y 470) gets `5 \times 32 = ` + red `160` (start 'sixty'). Row 4 (y 555) gets `602 - 160 = 442` (start 'sixty' + 10).
   Raise TrapCard h to 360 so it ends at y 650.
2. **MUST: verify.py fails.** Its caption-length check measures the spoken text (122 chars for the 442 line), not the caption.
   Use `cap = nar['captions'].get(l, l)` before the `len(cap) <= 110` assert, and update the 442 bad-count assert to the
   "five rows of 32" story (`5 * 32 == 160`). Re-run until it prints "all checks pass".
3. **MUST: Thumb: "max(A) > min(B)" wraps onto two lines** ("max(A) >" / "min(B)"), which looks broken at phone size. In
   `Thumb`, give the white box `whiteSpace: 'nowrap'` and set the Tex size to 56. Confirm it stays inside the 660 px column.
   If it doesn't, widen the column to 700.
4. **MUST: sol2 L5: the good-split counts 1, 4, 26, 57 appear with no "where from".** Only m = 4 (11) was derived. Add an
   on-screen rule under the header, starting at L5: at x 900, y 250, Tex 56 px muted,
   `\text{good splits} = 2^m - 2 - (m-1)`. It ends around x 1500 and stays clear of the sum row at y 345.
5. **NICE: variant-answer L1: "minus sixty-four" has no source** (a kid may think it's 2^6 again). Add a muted 48 px label
   `32 + 32` at x 760, y 372, start 'sixty-four', for an empty A plus an empty B. It stays clear of the k-list at x 1250.
6. **NICE: traps L5: the dashed "half" line and its label start on the last word "half".** They show only about 0.4 s plus
   the hold, while "more than half" is already up. Start both at `wf(scene, 4, 'way')`.
7. **NICE: question card on asked/try1 is 48 px KaTeX.** This passes the SKILL's 48 px minimum, so it's not a blocker. If
   you touch it, use `sz={52}` on try1 and move its ChoiceRow to y 530 (the card wraps to 3 lines at 1240 wide).
8. **NICE: traps L3–L4: the mini tile rows (w 52, gap 4) carry 48 px digits in 52 px tiles** and look cramped. Set w 54 and
   gap 6, giving a 354 px row that fits under the narrowest pile (362 px). Optional.

## Fixed
1. done: traps L6 re-voiced ("skips the minus one in each row: five rows of thirty-two, one hundred sixty"; TTS dropped "forgets"), card rebuilt (label, 32, 5 x 32 = 160, 602 - 160 = 442, no Strike, h 360).
2. done: verify.py checks the caption text (captions override) and the 5 x 32 = 160 story; passes.
3. done: Thumb white box nowrap, Tex 56; one line inside the column.
4. done: sol2 good-splits rule at x 900 y 250 (header label shortened to avoid overlap).
5. done: "32 + 32" label on variant-answer.
6. done: half line/label start at 'way'.
7. skipped: optional (48 px passes).
8. done: mini tile rows w 54, gap 6.
Chapters unchanged (0:00 1:00 2:44 3:27 4:14 4:50), total 5:04.
