# Review: 2026-12-01-mirror-decimal-sum

Verdict: **FIXES 3 MUST + 4 NICE**. Math is correct: blind re-solve gives 45 (all 100 tops sum to 4950, minus doubles 495 = 4455, ÷ 99 = 45).
verify.py passes (sum 45, variant 360). Trap stories check out: doubles add 5 (50); 4455/90 = 49.5; tenths only 9·45/10 = 40.5; 90 is the count.
Variant: 720 decimals in 360 mirror pairs, no self-mirrors, no carries, so 360 is right. No answer leak: 45 first appears on sol1-place L7, 360 on variant-answer L4,
chips are dimmed from question L1 (6.7 s). Intro is 6.7 s, duration is 5:12, every chapter is ≥ 20 s, the title is 60 chars, and the thumb "Grand Total?" reads at phone size and shares no
key word with the title. The 3 tts "zero point A, B, repeating" flags are the known false flag.

1. **MUST: sol1-fraction L2–L3, decimal point hidden.** The tail `474747…` sits at `left: RX + 94` and covers the "." of `\phantom{4}0.` and `47.`,
   so the rows read "N = 0474747…" and "100N = 47474747…" (checked on a zoomed still). Fix (Composition.tsx l.390 and l.393): change both tail divs to
   `left: RX + 116` (or render `0.` and `47.` with a trailing `\,`). Re-check that the dot sits clear before the first 4, and that the "same endless tail" label
   (x = RX + 520) still clears the longer row.
2. **MUST: wording copied from flipped-decimal-twins (same batch, same 100N − N lesson).** sol1-fraction L2–L4 are near-verbatim copies of its
   sol1-fraction L2–L4 ("Call zero point …, repeating, N. Then one hundred N is …" / "Subtract …, and the endless tails cancel. Ninety-nine N is …, so N is … over
   ninety-nine." / "… zero point A, B, repeating, is the … number A B over ninety-nine"). The layout is copied too: the N row and 100N row with the tails fading,
   then a red "same endless tail" label where that video has "tails cancel". Reword and re-voice:
   - L2: "Shift it two places: zero point four seven, repeating, times one hundred is forty-seven point four seven, repeating." (caption "0.4747… × 100 = 47.4747…")
   - L3: "Take away the original, and everything after the point vanishes. Ninety-nine copies make forty-seven, so one copy is forty-seven over ninety-nine." (caption "… 99 copies make 47, so one copy is 47/99.")
   - L4: "Every pair follows that pattern: zero point A, B, repeating, equals A B over ninety-nine." (caption "0.ABAB… equals AB over 99.")
   Visual: change the rows to `0.\overline{47} × 100 = 47.\overline{47}` above `0.\overline{47}`, then a column subtraction whose tail cells strike red one by one
   (not a fade), so it no longer looks like the twin's DecRow layout. Keep the `N` letter out if the voice drops it.
3. **MUST: sol1-place L2–L4, "Ten plus one" comes from nowhere.** The tens row shows `9 × (0+1+2+⋯+9)` and the ones row `9 × (digit total)` with no place
   values, then L4 jumps to `10 + 1 = 11`. A kid can't see why ten and one. Fix (visual only, no re-voice): keep the two column rows on screen into L4, and at
   `wf(L4,'ten')` put a purple tag "× 10" right of the tens row and "× 1" right of the ones row (≥ 52 px, x ≈ 1700). Then show `10 + 1 = 11` under them and
   `tops = 9 × 11 × (digit total)`. Both 10 and 1 are spoken on L4, so the tags don't show a number early.
   Also: `meta.json` is fine, but the hooks.txt row 177 still has the old title "Sum of All 0.ABAB… (A ≠ B)? | AMC 8 Repeating Decimals" and thumb "Add Them ALL?".
   Update it to "Every Two-Digit Repeating Decimal, Added Up | AMC 8 Decimals" ;; "Grand Total?" (known batch item; count it with this MUST).
4. **NICE: sol1-fraction L3, the cancel label points at nothing.** The tails fade 8 frames after `cancel`, so "same endless tail" (red) labels empty space for the rest
   of L3. Either keep the tails visible but struck red until `wf(scene,2,'ninety-nine n')`, or remove the label once they fade. Item 2's redesign covers this.
5. **NICE: traps L7–L8, gap in the 40.5 card.** In `0.4  747474…`, the faded tail starts ~50 px right of the highlighted 4, so it reads as two numbers. Close the
   gap so the tail starts right after the orange 4 (same baseline). Also check that the tail begins "7 4 7…" (it does), so the decimal reads 0.474747….
6. **NICE: traps, the second row of cards sits low.** The 49.5 / 40.5 cards end at y ≈ 846 and touch the top of a two-line caption box (≈ 850). Move the
   second row up 20 px (or shrink the card height to 300) for a clear gap.
7. **NICE: hook name.** "Maya" is also the hook name of 2026-11-29-wedge-equal-sticks (hooks.txt row 10). It's not in this batch, but a fresh name
   (for example "Priya") avoids a channel repeat. It touches the intro line, its caption, the "Maya's list" card and the thumb (the thumb has no name, so no change there). The narration.json/script.md
   heading still carries the old title "Every Repeating Decimal With Two Different Digits | AMC 8-Style Level 5". Harmless, but sync it with meta.

## Fixed
1. done: sol1-fraction rebuilt as a digit-cell column subtraction; the decimal point is visible (tails no longer overlap it).
2. done: L2-L4 reworded and re-voiced (shift two places / take away the original / every pair follows that pattern); new visual (0.47bar x 100 = 47.47bar, then column subtraction with red tail strikes one by one, 99 x 0.47bar = 47, then 47/99); captions updated; words.json regenerated; tts --check only the known false "point" flags; chapter 4:05 -> 4:06 in meta.json.
3. done: "x 10" / "x 1" tags beside the tens/ones column labels (placed beside the labels, not at x 1700, which collided with the row), rows stay through L4, 10+1=11 and tops line moved to the left; hooks.txt row updated (title + thumb "Grand Total?").
4. done: covered by item 2 (tails struck red, no orphan label).
5. done: 40.5 tail moved right next to the orange 4.
6. done: second row of trap cards moved up 20 px.
7. done: Maya -> Marisol (narration, caption, Notebook title, script.md, brief.md, hooks.txt); narration/script heading synced with meta title.
