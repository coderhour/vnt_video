# Review: 2026-11-29-one-step-digits (independent, SKILL §8)

**Verdict: FIXES, 4 MUST + 6 NICE.** No math errors.

Math: I solved it without looking at the solution and got 61 (per first digit 6,7,8,8,8,8,7,6,3). `verify.py` passes. Every step
checks out. The step table rows are right, row 4 sums to 61, and the variant (digits 1–5) gives 24. Each trap story is true as
spoken: no range check gives 9·8 = 72; guarding only the bottom edge gives 69; checking only the last digit gives 64 (1,0,−1,0
is one of the numbers that mistake lets through); keeping 0 out gives 56. There is no answer leak: 61 first appears on
sol1-total L3 (the caption line is just "61!"), the chip turns green at the end of that line, and 24 only shows on
variant-answer L4. No figure is drawn to scale, so the off-scale check doesn't apply. Duration is 5:58 and every chapter
is at least 10 s. The title is 50 characters with no answer, and the thumb hook "Up or Down Only?" shares no word with the
title. The description follows §7, including "(Level 5 of 5)". `pinned_comment` is present.

Text size check: every `<Label>` / `<Chip>` call in `Composition.tsx` passes `size` ≥ 48. The defaults (`Chip` 46, `Label`
44, lines 113/127) are never used. The only sizes below 48 are in `Thumb` (lines 869–879: 40, 40, 44, 46). See item 8.

## Fixes

1. **MUST: intro runs 10.7 s (rule ≤ 8 s).** Scene `intro` in `narration.json`. Replace both lines:
   - L1: `"Ben's number, three, four, five, four, steps by one."`
   - L2: `"How many four-digit ones?"`

   Estimate from `words.json` timings: L1 ≈ 4.9 s, L2 ≈ 1.7 s, plus the gap and `hold` 0.3, gives ≈ 7.2 s. The name is
   changed from Zoe to Ben because "Zoe's …" already opens the `2026-11-29-zoe-red-blue-tiles` hook in hooks.txt (see
   item 10). If the TTS still runs over 8 s, use the fallback with no name:
   L1 `"Three, four, five, four: each digit steps by one."`, L2 `"How many four-digit numbers do that?"` (≈ 7.3 s).
   Neither version leaks a size, rules out a choice or names the method. `Intro` still finds `sq(scene, 0, 'three four
   five four')` and `wf(scene, 1, 'how many')`, so no code change is needed. After the TTS:
   - check the result with `--check`;
   - rebuild the chapter list in the `meta.json` description, since every timestamp after 0:00 moves about 3.5 s earlier;
   - update this video's line in hooks.txt.

   The question card and choices come in at intro L2, so they will be on screen by about 5 s.

2. **MUST: sol1-high L4, the "5 break" tag covers the red 10 node in column 4.** The "4 ✕" tag also sits inside the
   off-limits band, right beside the column-2 10. `High` in `Composition.tsx`: move both tags to the empty area left of
   the ladder:
   - `TAG(f, 'f4', 330, 110, …, '4 ✕', RED)`
   - `TAG(f, 'f5', 330, 200, …, '5 break', RED)`

   That x is the tag's centre (`TAG` uses `translateX(-50%)`). It is clear of the tree, whose root is at x = 700.

3. **MUST: variant-answer L2, the row 2 cells pop in two words late.** `rr = lastWords(scene, 1, 10)` takes the last 10
   words of "Row two: one, two, two, two, one. Row three: two, three, four, three, two." That is 14 words, so the slice
   includes "row three". As a result, the first row 2 cell shows on the third value, and the last "1" shows while
   "three" (of "row three") is spoken. Row 3 is correct. In `VarAnswer`, replace it with
   `const rr = sq(scene, 1, 'one two two two one two three four three two');`. `sq` moves forward in order, so `rr[0..4]`
   become the row 2 words and `rr[5..9]` the row 3 words. Keep the `rr[0] - 10` / `rr[5] - 10` row labels; they then
   land just before each row's values.

4. **MUST: the thumbnail's "0" ladder label is cut off at the bottom edge.** Visible in `thumb.jpg`. In `Thumb`, change
   `gy` to `(d) => 560 - 48 * d`. That keeps the 9 node and the red "?" at y ≥ 26 inside the 600-px svg. Or drop the
   0/9 labels; the zigzag reads without them.

5. **NICE: sol1-patterns L1, the "move 2" / "move 3" arrows show only after the line ends, then fade at L2.** The trigger
   is `mv = wf(scene, 0, 'three moves')`, the line's last words. Use `wf(scene, 0, 'after it')` so all three arrows and
   labels are up while "After it come three moves" is spoken.

6. **NICE: kid test in sol1-high.**
   - L2: "8 fails with up, up, then anything" removes 2 patterns, but unlike sol1-low L2 ("2 ✕") the 2 is never shown,
     so 8 − 2 = 6 is left to the kid. Add `TAG(f, 'x8', LX(BIG, 2) + 120, 72 + 90, wf(scene, 1, 'then anything'), '2 ✕', RED)`
     inside the L2 window (`f >= L2 && f < L3`), or put it at the left like item 2: `(330, 110)`, shown only in L2.
   - L3: "4 patterns die at once" has no "where from". Show `2 × 2 = 4` (KaTeX 56 px) under the "4 ✕" tag at (330, 200),
     timed to "four patterns", and move "5 break" to (330, 290). The spoken line can stay.

7. **NICE: variant L2, the "±1 each step" chip (x = 1150) touches the "How many?" chip (centred at 1710), and both sit on
   the rung-1 grid line.** Move `±1 each step` to `x={1480} y={140}`, next to "only 1 to 5", which ends at about x = 1450.
   Keep "How many?" where it is.

8. **NICE: thumbnail text below 48 px** (lines 869–879): the 0/9 labels are 40, the "?" is 44 and the node digits are 46.
   Raise them to 52 / 56 / 52; the canvas is 1280 wide, so they are even smaller at feed size. Also, the red dashed "?"
   branch starts from a grey empty node at 9 in the last column and doesn't touch the 3-4-5-4 path, which ends at 4. It
   reads as a stray mark. Either remove the grey node and the branch, or move the "?" branch so it leaves the 5 node
   upward with a dashed segment through 6 … 9 → "?". The brief's "9 → 10 ?" idea only works if the path reaches 9.

9. **NICE: the traps 69 card shows only a lone "9" node under "no top limit".** Add a dashed green `Route g={g2}` 9 → 10
   (into the dashed band), timed to "above nine", so the mistake "the digit goes above 9 and nobody stops it" is drawn,
   not just labelled.

10. **NICE: hook wording.** The same batch already has "Zoe's tile rule: …" (`zoe-red-blue-tiles`). Item 1 renames the
    person to Ben. If you keep the 10.7 s intro for any reason, still rename Zoe.

No other problems found. The pre-pause scenes show only the 3454 path. The tally fills only as each count is spoken.
Captions stay within 2 lines. The stage stays above y ≈ 860, apart from the asked-scene small ladder's "0" label at about
y = 830–854, which is fine.

## Fixed

1. done: intro reworded (no name, so no Zoe clash): L1 "Three, four, five, four.", L2 "How many four-digit ones?". Neither review wording fit: with this voice (digits ~1.3 s each) both ran 8.4 to 10 s. Intro voice is now 6.9 s (208 frames), voice check passes, name_check ok, chapters in meta.json description updated (0:56 / 2:43 / 3:57 / 4:41 / 5:05 / 5:35), hooks.txt line updated, total 5:55.
2. done: High tags moved to the left area (330, 110) / (330, 290).
3. done: VarAnswer row 2/3 cues use sq(...,'one two two two one two three four three two').
4. done: Thumb gy = 560 - 48 d.
5. done: Patterns mv keyed to 'after it'.
6. done: sol1-high L2 "2 ✕" tag at (330, 110) during L2; L3 shows "2 × 2 = 4" under "4 ✕", "5 break" moved to (330, 290).
7. done: variant "±1 each step" chip moved to x=1530, y=140.
8. done: Thumb text raised to 52/56/52; the stray grey 9 node removed, the dashed "?" branch now leaves the 5 node up to 9.
9. skipped: dashed Route 9 -> 10 on the 69 card (Route has no dashed style; would need a new primitive).
10. done (Zoe renamed by item 1).
Also: line "never lists patterns" was misheard as "misses" in every take, reworded to "never writes out patterns" (narration + caption map); re-rolled lines that failed the voice check.
