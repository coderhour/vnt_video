# Review: 2026-11-29-even-area-rectangles (independent, fresh context)

Verdict: **FIXES — 3 MUST + 7 NICE**. Math is correct.

## Checked and fine
- **Math**: re-solved blind. There are C(5,2)² = 100 rectangles. An odd area needs both sides odd, and there are 6 odd
  widths (4 + 2), so 36 are odd and 100 − 36 = **64 (D)**. Case split: 4·10 + 6·4 = 40 + 24 = 64. Variant: 15² − 9² =
  225 − 81 = 144. `verify.py` → `OK: answer 64 (choice D), variant 144`. Every trap story is true as spoken (36 = odd ones;
  50 = half guess; 60/70 would need 40/30 odd, but there are 36).
- **No leaks**: no 64, ✓, 100 or 36 before sol1-cases L7 / sol2. The blue/orange colouring first appears in sol2 L4.
  144 appears only at the end of variant-answer L5, and the chime is at the line end. Off-scale: not applicable (unit grid).
- **Packaging**: the question card and all five chips are on screen at 7.2 s; the intro is 6.9 s. The hook (real-world
  setup) makes no size claim and rules nothing out. Title is 57 chars, ends "| AMC 8 Counting" and has no answer.
  Chapters 0:54 / 2:23 / 3:24 / 3:57 / 4:18 / 4:54 match timeline.json, and each lasts ≥ 10 s (shortest: variant, 20.8 s).
  The description has "(Level 5 of 5)", `pinned_comment` is present, and the duration is 5:13.
  Query test ("4x4 grid rectangles even area", "AMC 8 rectangles even area") passes.
- **Thumb**: "Divisible by 2?" shares no word with the title. The grid has a purple 2×3 and an amber 1×3 outline with "?" tags, and no numbers or answer. It reads at phone size and looks distinct from the siblings' shaded-cell thumbs. The recap and SignOff ("Happy rectangle hunting!") are fine.
- **Sync**: the numbers on screen match the spoken numbers in every line I checked (47 line-end stills). Captions are all ≤ 2 lines.

## Fixes

1. **MUST — traps L4/L5, C and E cards: the rows spill over the card's bottom border** (the builder's untested spacing
   tweak). In the stills, the red bottom border of the C card (y = 440 + 178 = 618) runs through the bottom of
   `100 − 60 =` and the "40 odd?" chip. The E card's bottom border (y = 813) cuts through `100 − 70 =` and "30 odd?". The
   60 px KaTeX row at card-local y = 90 is ~80 px tall, and the inner height is only 166.
   Fix in `Traps` (Composition.tsx ~498–510):
   - C `<Box>`: `y={432} h={200}`; E `<Box>`: `y={648} h={200}` (E bottom = 848, still above 860; A ends at 418).
   - In both cards: header `<Chip y={12}>`, the `EqSplit` `y={92} size={56}`, the "40 odd?" / "30 odd?" chip `y={90}`, and
     `<Strike y={134}>`.
   - Re-still traps L4 and L5 (`stills.mjs <slug> lines traps`) and check that both rows sit inside the border, with
     ≥ 14 px clear.

2. **MUST — near-twin wording: two lines are word for word the same as `2026-11-29-cover-middle-squares`** (same answer
   64 = D, same 100 − 36). Both videos would publish in the same batch on the same channel.
   - sol1-cases L7 "Sixty-four rectangles! That's choice D." matches cover-middle sol1-count L3 exactly.
     New line: **"Sixty-four even areas! Choice D is our answer."** (Keep the line's own reveal. The chime stays at the line end.)
   - sol2 L9 "One hundred minus thirty-six is sixty-four again!" matches the end of cover-middle sol2 L7 exactly.
     New line: **"Take thirty-six from one hundred: sixty-four, same as before!"** Update the `EqSplit` timing words: the
     row `100 − 36 =` starts on `wf(scene, 8, 'take')` and `64` on `'sixty-four'`.
     Then re-run tts.py for those two lines only, `--check` them, and re-check the sol1-cases L7 confetti / chip on `'choice'`.

3. **MUST — sol1-cases L3 to L7, Case 2 card: "so the height must be even" collides with the "Case 2: width odd" header
   chip** (the label top at card y = 88 touches the bottom of the chip, at ~92). Fix: `Label y={104}`, and shift the rest
   of the card down 12 px: `width 1` row `y={160}`, `width 3` row `y={237}`, "6 odd widths" chip `y={317}`,
   "4 even heights" chip `y={404}`, `6 × 4 =` row `y={482}`. The last row ends at ~557, inside the 574 px inner height.

4. **NICE — traps L3, B card mini table: the labels sit next to the wrong cells.** "odd needs both sides odd" is beside
   the top row (even, even), and "even needs just one even side" is beside the row that holds the orange "odd" cell.
   Swap their `y`: the odd label `y={362}` (beside the orange cell), the even label `y={246}`. Keep the start frames as they
   are, so the voice order is unchanged.

5. **NICE — near-twin overlap, softer cases (vs cover-middle-squares, which also has a 5×5 variant and a 36 trap).**
   - traps L1 "…Stop there, and you've answered the wrong question." vs cover-middle "Don't stop there…". Suggest:
     **"Thirty-six counts the odd-area rectangles. The question asks for even ones, so that's the wrong pile."**
   - variant L1 "Your turn! Same question, but now the grid is five by five." vs cover-middle "Your turn! Now the grid is
     five by five…". Suggest: **"Your turn! Grow the grid to five by five."**
   - sol2 L1 "Here's a faster way: count the odd areas, then take them away from all the rectangles." has the same shape
     as cover-middle's "count ALL the rectangles, then take away…". Optional: **"Here's a faster way: the odd areas are
     rarer, so count those and take them away."** (This is still true: 36 < 64.)

6. **NICE — variant-answer: the right-hand rows are cramped.** The chips row (y = 185) almost touches `3 × 3 = 9 odd
   widths` (y = 275), and the 60 px rows are stacked 75 px apart, so the descenders nearly touch. Use rows y = 290 / 372 /
   454 / 548 / 630, and move `225 − 81 =` to y = 730 (it ends ~805). The VBadge stays at y = 600. Check that it still
   clears the `1 + … + 5 = 15` row on the right (ends x ≈ 1525, badge starts at 1590).

7. **NICE — variant-answer L3, a kid jump: "All widths: one plus two plus three plus four plus five" gives no "where
   from".** Suggest: **"Widths five down to one fit one, two, three, four, five ways: fifteen in all. Fifteen times
   fifteen is two hundred twenty-five."** Only do this if the caption stays ≤ 2 lines. If not, keep the line and add a
   small grey tag `width 5: 1 … width 1: 5` above the `1 + 2 + …` row.

8. **NICE — sol1-parity L2: the "odd" chip and the final `3` in `1 × 3 = 3` appear in the last ~0.3 s of the line**, with only a 0.5 s
   hold. Raise the scene `hold` to 1.0 so the odd × odd point lands before the cut.

9. **NICE — sol1-widths L2: the "2 of the 5 lines" chip shows 5 before "five" is spoken** (~0.5 s early, on `'two'`).
   Split it into two parts: "2 of the" on `'two'` and "5 lines" on `'five'`, or start the chip on `wf(scene, 1, 'five')`.

10. **NICE — recap L2 "count the odd case, which is small" is only loosely true** (36 of 100 here, 81 of 225 in the
    variant). Say **"which is smaller"** in the voice, and make the card read "Count the smaller odd case, then subtract it from the total".

## Fixed
1. done: traps C/E boxes enlarged (y 432/648, h 200), rows/chips/strikes moved, `size={56}`; re-stilled, inside the borders.
2. done: sol1-cases L7 "Sixty-four even areas! Choice D is our answer."; sol2 L9 "Take thirty-six from one hundred: sixty-four, same as before!" (EqSplit keyed to 'take' / 'sixty-four').
3. done: Case 2 card rows shifted as listed; both case boxes raised to h=590 so the last row clears the border, sum row/chip moved to y=758.
4. done: B card labels swapped (odd label y=362, even label y=246).
5. done: traps L1, variant L1, sol2 L1 reworded as suggested (cues re-keyed: 'counts', 'grow').
6. done: variant-answer rows at 290/372/454/548/630, final row 730.
7. done: variant-answer L3 reworded (caption 2 lines); the 1+2+3+4+5 row keyed to the 2nd 'one' / 2nd 'five'.
8. done: sol1-parity hold 1.0.
9. done: widths chip now starts on 'five'.
Also: recap L3 reworded to "spot rectangles with odd areas" (voice check flagged "odd-area"). Voice check clean, name_check ok, words.json re-run, meta chapters updated. Duration 5:17.
