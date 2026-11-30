# Review: 2026-11-29-rectangles-dodge-corners

Independent review (SKILL §8). Stills: one near the end of every line, the thumb, plus traps frames 592/606/625/700/790.

**Math: correct.** Re-solved blind: 10 × 10 = 100 rectangles; 16 cover BL (left = 0, bottom = 0, right and top 4 ways each),
16 cover TR, and only the whole grid covers both, so 100 − 31 = **69** (C). Sol 2 (3·10 + 3·6 + 3·6 + 1·3 = 69), traps
68 / 70 (30 hold exactly one) / 84 / 36 (top-left 3×3 block, all good), and the variant (90 − (15 + 15 − 3) = **63**) all check.
`verify.py` passes. Every trap story is "what you'd get if…" and true as spoken.

**Packaging: OK.** Intro 7.1 s; question card + 5 chips at 7.1 s; no leak before the pause (no counts, no line labels, no ✓).
Hook (real-world setup, "Nora…") makes no size claim and differs from hooks.txt and from the near-twins (grid-rectangles
is a formula video with "vertical lines" wording; staircase-rectangles uses "Fifteen little squares…"). Title 58 chars, hook
first, ends "| AMC 8 Counting", no answer. Thumb "Avoid the Shade?" shares no key word with the title, reads at phone size,
no answer. Description per §7 with "(Level 5 of 5)"; chapters 0:00 / 0:52 / 2:20 / 3:15 / 4:05 / 4:27 / 5:07, all ≥ 10 s and
matching timeline.json. pinned_comment present. Duration ≈ 5:26. No caption over 2 lines. Text-size grep: no literal size
< 48 in Composition.tsx (smallest: Label size 50 in the 70 card; table heads 48).

## Fixes

1. **MUST: traps L4 (70 card), the `Stepper` of "exactly one shaded square" examples.** (a) Its "×n" counter sits at
   `cx={CX + 30} cy={640}`, right on the card's bottom border (y = 690): "×2 … ×6" is drawn through the red border line
   (frames 592–625). (b) All 6 examples step by in 31 frames (t0 = L4 start, t1 = "those"), about 1 s, so they read as a
   flicker. (c) The counter ends at "×6" while the chip next to it says 30, which contradicts it. This is the "70" card the
   builder didn't re-render.
   Fix: add an optional `counter?: boolean` prop to `Stepper` (default `true`; render the `×{k + 1}` div only when it's true).
   In Traps, use `counter={false}`, `t0={wf(scene, 2, 'only')}`, `t1={L[3]}`, `end={wf(scene, 3, 'whole')}`, so the six
   examples step through during L3 "…took away only the rectangles holding exactly one shaded square" (about 4 s), and the
   "30" chip at "thirty" (L4) sums them up. No narration change.

2. **MUST: traps L6–L7 (36 card), the row `3 \times 3` at (CX + 30, 290) under the red "36" header.** It reads as the equation
   "3 × 3 = 36" (a kid computes 9). Replace the `EqSplit` with a text label:
   `<Label x={CX + 30} y={290} start={wf(scene, 5, 'three by three')} size={60} weight={900}>only the 3 by 3 block</Label>`.

3. **NICE: sol1-overlap L2, the "just 1" chip.** It starts at "just one" (frame 204 of a 230-frame line) and ends at L3, so
   it is up for only about 1 s. (It looks tiny in the still only because the still lands 3 frames into its pop.) Keep
   `start` at 'just one', and extend `end={L3 + 40}`. At y = 480 it doesn't collide with the L3 window (labels 235/335,
   row 410).

4. **NICE: sol1-overlap L2 wording.** "It touches the left, bottom, right and top edges." follows "Some rectangles cover
   BOTH…", so "It" has no singular antecedent. New line (99 chars, 2-line caption): "To cover both, it touches the left, bottom, right and top
   edges. Only the whole grid does: just one." (re-TTS this one line; the four `Hi` edge cues key on 'left' / 'bottom' /
   'right' / 'top', and 'whole grid' / 'just one' still match).

5. **NICE: sol2 L2–L7, the four purple brackets under grid G (y ≈ 756–828).** They are unlabelled, stacked 24 px apart and
   stay up to the end of the scene, so they read as a tangle of overlapping lines. Show each one only while its table row is
   active: give each `Bracket` an `end` (only-left: L5; only-right: L6; both: L7; neither: L4) and re-show it while that row
   is highlighted. Or drop the brackets, since the example rectangle on the grid already shows each kind.

6. **NICE: sol2 L4 "That leaves six pairs".** This count has no "where from". Add a small violet label at (800, 790)
   during L4 only: "4 lines left → 6 pairs" (start `wf(scene, 3, 'six')`, end L5). The 4 isn't spoken, so ideally also reword:
   "…it must skip the bottom edge. Four lines are left: six pairs. Three times six, eighteen." (re-TTS)

7. **NICE: sol2 L5 shows "6" in the table and "3 × 6 =" while the voice only says "eighteen more".** Reword: "Touching only
   the right edge, it must skip the top edge: three times six, eighteen more." (re-TTS; cue the `6` / `3 × 6` on 'six').

8. **NICE: variant-answer L1, "Six up-and-down lines give fifteen pairs".** There's no "where from" for 15 (or for 6), and
   it's the first time the kid meets 6 lines. Split L1 into two lines (keeps each caption to 2 lines):
   "Six up-and-down lines: six times five over two, fifteen pairs." / "Four across lines give six pairs. Fifteen times six
   is ninety rectangles." Add a row `6 \times 5 \div 2 = 15` at (700, 200) on the first line, and shift the two labels down
   to 290 / 380 and the `15 × 6 = 90` row to 470. (re-TTS both; retime the cues)

9. **NICE: traps L7, the "missed" example (cols 1–2, row 0)** is green like the 3×3 block above it and shares its edge, so the
   two read as one green L-shape. Draw the example in violet (`color={VIO}`) or fade the block to `fa={0.1}` at "bottom row".

10. **NICE: recap L2 note.** "In two bad lists? Add it back once. Check how many!" wraps with "many!" alone on line 2. Use
    `size={60}`, or the text "In two bad lists? Add back once, and check how many!".

11. **NICE: traps L5 wording.** "took away the sixteen around one shaded square" → "took away the sixteen that cover one
    shaded square" (matches Solution 1's wording; re-TTS).

12. **MUST: traps L4, "There are thirty of those."** 30 comes from nowhere: nothing spoken or shown says where it comes from
    (each corner's 16, minus the whole grid). SKILL §6: every count needs its "where from". Split L4 into two lines:
    - L4a: "Each corner's sixteen includes the whole grid, so fifteen hold just one: thirty." (caption "Each corner's 16
      includes the whole grid, so 15 hold just one: 30.", 2 lines). On screen: row `16 - 1 = 15` (twice, or `\times 2`)
      → the "30" chip at 'thirty'. 15 is spoken now, so showing it is allowed.
    - L4b: "The whole grid holds both squares, so it slips through. One hundred minus thirty is seventy." (whole-grid
      dashed rect + "slips through" label + `100 − 30 = 70` row, struck, as now).
    Re-TTS both. Keep item 1's example stepper in L3.

## Fixed
1. done: `Stepper` is local, so added `counter?: boolean`; the 70 card uses `counter={false}`, steps through the 6 examples over L3 (t0 'only', t1 = L4a start), counter gone.
2. done: "3 × 3" row replaced by the label "only the 3 by 3 block".
3. done: "just 1" chip now ends at L3 + 40.
4. done: sol1-overlap L2 reworded ("To cover both, it touches ... Only the whole grid does: just one."), re-TTS'd.
5. done: brackets share one slot; each shows only on its L2 cue and again while its table row is highlighted.
6. done: sol2 L4 reworded ("Four lines are left: six pairs."), label "4 lines left → 6 pairs" added (right of the equation row, y=712, instead of 790, to stay clear of the caption).
7. done: sol2 L5 reworded ("three times six, eighteen more."), the 6 / 3 × 6 cues keyed to those words.
8. done: variant-answer L1 split in two; row `6 × 5 ÷ 2 = 15`, labels and the 15 × 6 = 90 row moved down (305 / 395 / 485); cues re-indexed.
9. done: "missed" example drawn in violet.
10. done: recap note at size 56 (one line).
11. done: traps 84 line reworded ("that cover one shaded square").
12. done: traps L4 split in two (4a: "Each corner's sixteen includes the whole grid, so fifteen hold just one: thirty." with row 16 − 1 = 15 and chip ×2 = 30; 4b: whole-grid slips through, 100 − 30 = 70); trap line indexes shifted.
Voice check passes, name_check flags only the shared name clip, words.json re-run, verify.py passes, chapters in meta.json updated, all 12 stills sheets read, no FAILED, no text size under 48.
