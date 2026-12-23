# Review: 2026-12-21-blue-before-second-red

Verdict: **FIXES 0 MUST + 5 NICE**

Math re-solved blind: lose only if the first two draws are red, 5/8 · 4/7 = 5/14, so 1 − 5/14 = 9/14 (D). Tree: 3/8 + 5/8·3/7 =
21/56 + 15/56 = 36/56 = 9/14. Slots: C(8,3) = 56, losing = C(6,3) = 20, 20/56 = 5/14. Variant: 4/7·3/6·2/5 = 24/210 = 4/35, so
1 − 4/35 = 31/35. verify.py: "answer 9/14 | variant 31/35 | all checks pass". The trap stories are true as spoken (A = the losing
case, B = blue first only, C = 1 − (5/8)² with replacement, E = 3/8 + 3/8 counts blue-blue twice).

Checked with no problems found:
- **No leaks.** Nothing shows before the pause that hints at "2 draws" or greys out later draws. 9/14 and ✓D first appear in
  sol1-tree L7, 5/14 first appears as a result in sol2-flip L3, and 31/35 first appears in variant-answer L5.
- **Results stay on screen at least 2 s.** 9/14 is up about 3.3 s and 31/35 about 2.8 s. The tip-card "1" lasts about 2.4 s, and
  the recap "1" stays until "Keep" in L2, about 4 s.
- **Numbers show on their spoken word.** "= 20", the E card's 3/8 and the big LOSE chip are keyed to their words. At the 0.93
  line-end stills they are still popping in, which is fine.
- **The "only the first two draws matter" step is clear enough for a kid.** sol1-race plays out all four cases one at a time
  (blue first wins; red then "still racing"; red, blue wins; red, red loses). L5 then states the rule with the "doesn't matter"
  bracket over cells 3–8.
- **Packaging is within limits.**
  - Title is 59 characters, starts with the hook and ends "| AMC 8 Probability".
  - The question card and choices are up by about 6 s, and the intro is 5.9 s.
  - "Gloria" and the hook wording are unique in hooks.txt.
  - The thumb ("Who Wins?") shares no word with the title, reads at phone size and shows no answer.
  - Every chapter is at least 10 s, the video is 5:05, and the description has "(Level 5 of 5)".
  - pinned_comment is present, meta.json is valid JSON, and `"mp4": "pending"` is correct.
- **Near-twins.** The race track and the 8-slot row are this video's own visuals, and I saw no copied scenes.

## Fixes

1. **NICE: sol1-race L5, the aha beat.** The tray at L5 shows only the losing pair (red, red), and the green bracket under cells
   1–2 has no label, so "settled" sits next to a losing case only. Two changes:
   - Add the brief's "settled here" label (≥ 48 px, success green) above the green bracket under cells 1–2, at about y 640.
   - Optional: during L5, fade in three mini rows at the right (x ≈ 1150–1750, y ≈ 380/470/560, marbles r ≈ 24):
     "blue → WIN", "red, blue → WIN", "red, red → LOSE".

   This lets a kid see that every path ends by draw 2. It adds no new numbers.
2. **NICE: sol1-race, bag (Composition.tsx line 400).** Marbles drop into the tray, but the bag still holds all 8. That contradicts
   the asked scene's "one marble fewer". Pass `gone={{...}}` for the drawn marbles, as the asked scene does (line 345).
3. **NICE: variant-answer L4–L5 layout.**
   - At L4 the tray, the 4/7·3/6·2/5 labels and the product row vanish.
   - "1 − 4/35" then appears above the old "24/210 = 4/35" row, so the rows read bottom-up.
   - In L5 the big "= 31/35" sits between the two rows.

   Fix: drop the "24/210 = 4/35" row at L4, or move it up to y ≈ 300. Put `1 - \dfrac{4}{35}` on one row at y ≈ 560, and set the
   L5 `= \dfrac{31}{35}` on that same row, right after it.
4. **NICE: sol2-flip L5 tip card.** "count it, then subtract" and "from 1" break onto two lines, leaving "from 1" alone in the
   middle. Make it one label, "count it, then subtract from 1", at 54 px. Or widen the card to x ≈ 150–1100 so it fits on one line.
5. **NICE: sol2-slots L3/L4 KaTeX spacing.** The rows render as "8 ×7 ×6" and "336 ÷6", with a space before the operator but none
   after it. Write `8 \times 7 \times 6 = 336` and `336 \div 6 = 56` with plain spaces, so KaTeX spaces the binary operators evenly.
   Check that the "×" and "÷" are not inside a `\text` or `\,` group.

## Fixed
1. done: "settled here" label (52 px, green) under cells 1-2 in sol1-race; optional mini rows skipped.
2. done: sol1-race bag now loses the drawn marbles (gone prop).
3. done: variant-answer: "24/210 = 4/35" row ends at L4; "1 - 4/35 = 31/35" on one row.
4. done: sol2-flip tip is one label "count it, then subtract from 1" at 54 px.
5. done: sol2-slots operators use `{}\times` / `{}\div` for even spacing.
