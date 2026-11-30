# Review: 2026-11-29-straw-two-snips (independent, SKILL §8)

Verdict: **FIXES: 3 MUST + 7 NICE**. The math is correct.

## Math (OK)
- Solved blind: pieces are positive integers that sum to 12, and each piece is ≤ 5. The compositions are (2,5,5)×3, (3,4,5)×6 and (4,4,4)×1, so there are 10 good pairs. C(11,2) = 55, so the answer is 10/55 = **2/11 (B)**. The variant has 2 shapes, (2,4,4) and (3,3,4), with 3 orders each: 6/36 = **1/6**. `verify.py` passes.
- The rule "every piece < half the total" is an exact iff (recap line OK). The walk's per-left-cut lists are right.
  Every trap story is true as spoken: the continuous 1/4 is real, 55 ∤ 4 and 55 ∤ 3, 1/11 is told as "what you'd get if…", and 1/5 needs 11 good pairs.
- Mid-line animations (snips, walk, triangles): the intro cuts land on "snips"/"marks" (pieces 4, 5, 3 with no outcome shown). In sol1-walk the cut markers step from mark to mark.
  From "one pair" on, the straw turns all green, and every state it passes through is a good pair: (2,7), (3,7), (3,8), (4,8), (4,7), (4,9), (5,9), (5,7…10).
  Before that, the only invalid states, (1,8) and (2,8), are not green. The sol2 / variant triangles (`Tri`) are drawn with correct side ratios.
- No leaks: nothing before the pause shows a count, a "half" or a 6. "10 good pairs" first appears in walk L7, and 2/11 first appears on "two" in answer L3. The variant answer is not shown before try2.

## Fix list

1. **MUST — sol1-total L2: the chip overlaps the caption.** `Chip "each pair counted twice"` at y=790 ends around y≈866, but the caption box starts around y≈850 (it touches the box in the still).
   Fix: move the `11 × 10 ÷ 2 = 55 pairs` EqSplit to `y={630}` and the chip to `y={740}`.

2. **MUST — sol1-total and sol1-walk (about 70 s on screen): the straw's tick labels run together.** At `scale={0.6}`, 48 px labels sit on a 60 px pitch, so the 10, 11 and 12 labels read as "101112".
   Fix: in both scenes use `<Straw cx={500} y={240} scale={0.75}>`, which gives a 75 px pitch, and the right end at x≈950 still clears the pair map's row labels at x≥960.
   In Walk, move the three chips down to `y={455}`, `{540}`, `{625}`, because the "11" bracket label now ends at y≈430. The `Lab`/`Brk` children use local coordinates and need no change.
   If you change rule/question (scale 0.7), check they still look fine. They are readable now.

3. **MUST — traps L4–L6: the bottom cards touch the caption box, and the 1/11 card's rows collide.** The 1/11 and 1/5 `TCard`s run from y=455 to 855 (the caption box starts at ≈850). In the 1/11 card, the `10/110 = 1/11` numerator sits right under `11 × 10 = 110`.
   Fix: make the top cards `h={270}` and the bottom cards `y={435} h={395}`.
   - 1/11 card: HeadChip `y={450}`, "1 pair = 1 choice" chip `y={455}`, `11 × 10 = 110` at `y={535}`, and the `10/110 = 1/11` EqSplit at `y={640}`.
   - 1/5 card: HeadChip `y={450}`, the `1/5 = 11/55` EqSplit at `y={545}`, and "we found 10" at `y={740}`.
   - Top cards: the 1/4 card's ruler moves to `top: 360` (dashed cut `top: 345`), with "any spot" / "marks only" at `y={352}`.

4. **NICE — variant-answer L1: shown ≠ said.** `10 ÷ 2 = 5` shows a 5 that is never spoken.
   Fix (reword, then re-voice this one line): "Every piece is shorter than half of ten, which is five, so four or less. All pairs: nine times eight over two, thirty-six."
   Caption: "Every piece is shorter than half of 10, which is 5, so 4 or less. All pairs: 9 times 8 over 2, 36." If it wraps to 3 lines, split it after "4 or less."
   Alternatively, keep the audio and show `\tfrac{10}{2}` with no "= 5", then put the chip "each piece ≤ 4" on "four or less".

5. **NICE — variant-answer L2: "take 2 away" has no "from what".** The screen shows `4 + 4 + 4 = 12`, but the target 10 is never shown.
   Fix: add the row `EqSplit y={420}` with `[T`12 - 10 =`, w(1,'take two')], [T`2`, w(1,'two away')]`, matching sol2's `15 − 12 = 3`. No audio change.

6. **NICE — sol1-rule L3: a kid-test jump.** The script goes from "longest < other two" and "all add to 12" straight to "longest < half of 12" without the link.
   Fix (no audio change): show `\text{longest} < 12 - \text{longest}` on "half" in the y=690 slot, and move `longest < half of 12` and the green "every piece ≤ 5 cm" pill down to y=780 (still above 860).
   Optional reword instead: "So the longest piece is shorter than half of twelve, or the other two can't beat it. Every piece is five centimeters or less."

7. **NICE — sol1-walk L2: where does "7" come from?** Add a small row `12 − 5 = 7` (48 px, purple) next to the "right cut ≥ 7" chip, at `x={420} y={625}` after fix 2, on "seven or more". No audio change.

8. **NICE — sol1-answer L3: chip B flickers.** `ChoiceRow` with `greenAt` multiplies the scale by `Math.min(1.12, pop(f, greenAt))`, which starts at 0. Chip B shrinks to nothing for a few frames right at the reveal (in the still it is a tiny green dot).
   Fix: `Math.max(0.9, Math.min(1.12, gp))`.

9. **NICE — thumbnail.** The scissors' handles sit on the dashed triangle's base line.
   Fix: move the triangle polygon up by 40 (`points="330,-30 520,200 140,200"`, with the `?` text at `y={150}`), or move the scissors down to `top: Y0 - 110`. The hook "Two Snips. Odds?" shares no key word with the title, reads at phone size and shows no answer.
   Note: the 2026-11-29-confetti-strip-cuts thumb is "How Many Snips?", so these two shouldn't go out back to back.

10. **NICE — packaging / query test.** "broken stick probability" is a common search and appears nowhere in the title or the top of the description.
    Fix: change description line 3 to "AMC 8 practice problem on probability and the triangle inequality (a broken-stick problem with marks), solved by counting cut pairs with an organized list and by listing piece-length shapes (Level 5 of 5)".
    The title is 55 chars, leads with the hook, ends "| AMC 8 Probability" and has no answer. The chapters are all ≥ 10 s. `pinned_comment` is present. The duration is 6:01. The intro is 6.6 s, and the card and choices are up at 6.6 s.

## Near-relatives (checked `ls videos/`)
- `2026-11-07-broken-stick` (AMC 10, continuous cuts, "longest < 2× shortest"): its trap E already calls 1/4 "the famous chance that the three pieces can make a triangle", which is consistent with our trap D. The wording doesn't overlap. Neither video is published. When both are up, cross-link them in the descriptions (the "anywhere at all" and "marks only" versions).
- `2026-11-12-triangle-inequality` (Core Formula, also uses straws): same rule, worded the same way ("any two … more than the third"). This is a natural "Learn the formula" link and needs no change.
- `2026-10-30-perimeter-24-triangles` (published): integer triangles by perimeter, which is the same "list the shapes" idea as our Solution 2. The titles and hooks are distinct.
- Hook: a real-world setup with a person, like most of the 11-29 batch. Its wording is unique in hooks.txt. The sign-off "Happy snipping!" is unique.

## Fixed
1. done: sol1-total chip and EqSplit moved up (y=740 / 630), clear of the caption.
2. done: Straw `cx={500} y={240} scale={0.75}` in total and walk; walk chips at y=455 / 540 / 625.
3. done: traps cards resized (top h=270, bottom y=435 h=395) and rows repositioned; the 1/4 "not whole" chip nudged up so it clears "marks only".
4. done: variant-answer L1 reworded ("...half of ten, which is five, so four or less..."), re-voiced; caption override updated; the 5 keyed to "five".
5. done: `12 - 10 = 2` row added in variant-answer L2.
6. done: `longest < 12 - longest` row on "half"; rows re-spaced (490 / 570 / 650 / 730) so nothing meets the caption.
7. done: `12 - 5 = 7` beside the "right cut >= 7" chip (x=480, y=625), on "seven or more".
8. done: ChoiceRow green pop clamped with `Math.max(0.9, ...)`.
9. done: thumbnail triangle moved up 40 (`?` at y=150), scissors now clear. Skipped: not publishing it back-to-back with confetti-strip-cuts (publish-time).
10. done: description line 3 now mentions "a broken-stick problem with marks"; chapters re-copied (Recap 5:42).
Also: sol2-L3 reworded to "Each shape has three orders along the straw." (the Whisper check kept hearing "apes"). Skipped: cross-linking with 2026-11-07-broken-stick (publish-time). Duration 361.6 s (6:02).
