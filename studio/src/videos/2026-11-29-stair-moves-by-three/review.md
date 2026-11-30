# Review: 2026-11-29-stair-moves-by-three (independent, SKILL §8)

Verdict: **FIXES 1 MUST + 9 NICE**. Math is right.

Checked: solved it blind (moves = 10 − k for k = 0…5 two-steps, so the move counts are 10, 9, 8, 7, 6, 5. Only 9 (k = 1, 9 ways) and
6 (k = 4, C(6,2) = 15) are multiples of 3, giving **24 = B**). Variant (9 steps): moves 9…5, so 9 (k = 0, 1 way) and 6 (k = 3,
C(6,3) = 20), giving **21**. `verify.py` passes. Every Solution 1/2 step is true as spoken. Trap A and trap C stories are true
and worded "what you'd get if". Trap E is fine.
Packaging: hook (question pattern) doesn't leak and is distinct in hooks.txt. The intro is 7.07 s. The question card and A–E row
are up at 7.1 s. Title is 57 chars, hook first, ends "| AMC 8 Counting", no answer. Description per §7 incl. "(Level 5 of 5)".
Chapters 0:00 / 1:04 / 2:42 / 3:17 / 4:09 / 4:29 / 5:14 all match timeline.json and are each ≥ 10 s (shortest is 20 s).
pinned_comment is present. Duration is 5:34. No answer leaks before the pause or before either reveal. The 24 / ✓ / badge
appear at sol1-total L2, and 21 appears on "twenty-one". The staircase has no lengths, so there is no off-scale risk.
Captions are ≤ 2 lines, nothing is below y ≈ 860, and the thumb reads at phone size with no answer.

## Fixes

1. **MUST — traps L5–L6 (Choice D): stated as fact, and the counts have no "where from".**
   - L5 "Choice D, thirty, is a guess: …" says what the viewer did as fact. SKILL rule: stories the bank doesn't explain
     must be "what you'd get if…".
   - The 89, 28 and 35 are never derived. The kid has only computed the 9 and 15 groups. The table's whole row
     (1, 9, 28, 35, 15, 1) also pops in on "eighty-nine", before 28 is said, and 35 is never said.

   Replace L5 with two lines (keep L6, with "has" → "gives"):
   - L5: "Choice D, thirty, is what you'd get if you took a third of all the climbs."
   - L5b (new): "Choose the spots for every move count, and the groups add up to eighty-nine climbs."
   - L6: "But the climbs aren't shared evenly. Eight moves gives twenty-eight climbs; ten moves gives just one."

   On screen (Traps D block): show the "moves" row on L5 and keep the "climbs" row hidden. On L5b, fill the climbs cells
   left to right over the line (tbl → L5b start + k × 6), then add an EqSplit row `1 + 9 + 28 + 35 + 15 + 1 = 89` at
   y = 470, 56 px, with "= 89" landing on "eighty-nine". Move the "total 89" chip to the same moment. Show
   `89 ÷ 3 ≈ 30` on L5 (on "a third") at the current y = 540 and keep its strike on L6. Re-run tts.py --check and
   name_check, then re-copy the chapter times. "Your turn" and the later chapters shift by about 5 s.

2. **NICE — sol1-cases L3–L6: KaTeX "10−" renders as a unary minus** (`moves = 10− (number of two-steps)`). The split part
   `10 -` ends in an operator. Use ``T`10 - {}` `` so the minus is binary and spaced.

3. **NICE — same unary spacing in sol1-six L4 (`5 +4 +3 +2 +1`) and variant-answer L6–L7 (`1 +20 =`).** Write each part as
   ``T`{} + 4` ``, ``T`{} + 3` ``, … and ``T`{} + 20 =` ``.

4. **NICE — sol1-six L2–L4: the five row chips touch or overlap** (x = 1150, y = 240 + k·88, chip height ≈ 90). Change to
   `y = 232 + k * 96`. The last chip ends at about y 710, clear of the stage limit and away from the left-side sum.

5. **NICE — variant L2: the three chips stack into each other** (y 520 / 600 / 680, about 84 px tall each). Use y = 510 / 610 / 710.

6. **NICE — traps: each red head chip (Head, y = 200) sits flush on the first content row** (A "only 6 moves: 15", C
   `10 + 15 = 25`, D "moves" row, E "34: too many"). Move every first row (and what's under it) down 30 px. A: Label 310→340,
   MStrip 410→430. C: EqSplit 300→330. D: table rows 310/390→340/420, highlight box top 296→326. E: rows 310/430/530/630 →
   340/450/545/640.

7. **NICE — traps C and D: the red strike runs across the top of the digits, not through them** (rotate −2° lifts the right
   end). Put it about 10 px below the row's middle. C: `Strike y = (EqSplit y) + 52` (382 after fix 6). D: `y = 595`.

8. **NICE — sol2 L4: "choose the spots" (y 165) nearly touches `6 × 5 = 30` / `30 ÷ 2 = 15` (y 230).** Move both EqSplits to
   y = 270, the two Slots rows to 450 / 590 and "same climb!" to 525.

9. **NICE — variant-answer L5: the "20 ways" chip is never fully seen.** It starts on the line's last word, and the Win fades
   at L6, so it is still a tiny pop. Start it at `wf(scene, 4, 'twenty')` (same as "= 20"), or drop it, since "= 20" says it.

10. **NICE — thumbnail: the pill "moves ÷ 3" repeats the title's key word "Moves"** (title "…Moves a Multiple of 3?"). Change the
    pill text to "÷ 3 ?" (matches the intro badge). Optional caption nits: mixed digit and word captions ("one then 2",
    "one step or 2 steps", "zero, 1, 2…") and a hyphen wrap ("two-/step" in sol1-cases L2, L4 and sol1-six L1). These come
    from the caption_digits pass, so ignore them if that is out of scope.

## Fixed
1. done: traps D is now "what you'd get if" (L5), new L5b "Count the climbs for each number of moves, and the groups add up to eighty-nine climbs." (reworded from "Choose the spots..." after a TTS mismatch), L6 "gives"; moves row on L5, climbs cells fill over L5b, sum row `1+9+28+35+15+1 = 89` with "= 89" and the total chip on "eighty-nine", `89 ÷ 3 ≈ 30` on "a third" (moved to y 610, strike 662, label 710 to clear the sum row); chapters re-copied (4:11 / 4:32 / 5:17), duration 5:37.
2. done: `10 - {}`.
3. done: `{} + 4` ... `{} + 1`, `{} + 20 =`.
4. done: chips y = 232 + k*96.
5. done: variant chips 510 / 610 / 710.
6. done: trap first rows moved down (A/C/D/E).
7. done: C strike y 382, D strike under the moved row.
8. done: sol2 L4 rows moved.
9. done: "20 ways" chip starts on "twenty".
10. done: thumb pill "÷ 3 ?" (thumb not re-rendered; caption nits skipped, out of scope).
