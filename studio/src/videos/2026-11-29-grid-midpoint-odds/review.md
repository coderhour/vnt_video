# Review: 2026-11-29-grid-midpoint-odds (5:48, app-first)

Verdict: **FIXES 1 MUST + 3 NICE**. Math is correct.

## Checked and OK
- **Math**: re-solved blind. 16 points, C(16,2) = 120 pairs. Same parity in x and in y gives 4 classes of 4 points each, so 4 × 6 = 24 good pairs, and 24/120 = 1/5 (B). `verify.py` prints `OK: answer 1/5 (choice index 1), variant 2/9`.
  Variant (3×3): classes of 4, 2, 2 and 1 points give 6 + 1 + 1 = 8 good pairs. C(9,2) = 36, so 8/36 = 2/9. Correct.
  Every trap story is true as spoken: with the same dot allowed P = 4/16 = 1/4; the x-only story gives 2 of the 6 x-pairs, so 2/6 = 1/3; every point has exactly 3 partners out of 15, so P must be k/15, and 1/8 and 3/10 aren't (3/10 × 15 = 4½).
- **No leak**: intro, question, asked and try1 show only grey dots, with no parity words or colours (checked). The intro/asked
  midpoint (1.5, 0.5) is hollow and neutral. The ✓ on B and 1/5 first appear on sol1-fix L6. 3/15 first appears on L5. The variant shows no choices, and 2/9 first appears on variant-answer L7. There are no lengths, so there is no off-scale risk.
- **Spoken vs shown**: the numbers match line by line, including 16/15/240/120, 4×6 = 24, and 6+1+1 = 8 with 9×8÷2 = 36 (36 appears on "thirty-six").
- **Packaging**: the intro is 6.4 s, and the full question card and A–E row are up by 8.9 s. The title is 58 chars, puts the hook first, ends "| AMC 8 Probability" and has no answer.
  The thumb "Lands on a Dot?" shares no key word with the title, reads at phone size, has grey dots and no answer. The description has the hook line, the skill-check line,
  the method line with "(Level 5 of 5)", and 7 chapters, all ≥ 10 s (shortest: "Your turn" at 24 s). `pinned_comment` is present. The hook doesn't size the
  answer, rule out a choice or name the method.
- **Visual**: no overlaps or clipped text. Captions are ≤ 2 lines, the stage stays above y ≈ 860, the sol1-fix choice row ends at y ≈ 810, and the trap cards fit the frame.

## Fixes

1. **MUST** — traps L2 and L5 (`Composition.tsx`, `Traps`): both trap cards strike a TRUE equation. `<Strike x={16} y={515} w={400} start={butAt} />`
   strikes `4/16 = 1/4`, and `<Strike x={16} y={545} w={380} start={shareAt + 16} />` strikes `2/6 = 1/3`. House rule: never
   strike a true equation. Strike the wrong choice chip instead. Both strikes also sit right on the fraction bars, so in
   the stills the rows read as "4 _ 1 / 16 4", which is unreadable.
   Fix:
   - Delete both `<Strike>` lines.
   - Give `Strike` a `color` prop (default `RED`), so the line shows on a red chip.
   - Strike each card's header choice chip in ink. The chip sits at card-relative (30, 16), size 60, about 140 × 84, centre y ≈ 58:
     - card 1: `<Strike x={24} y={56} w={150} start={butAt} color={INK} />`
     - card 2: `<Strike x={24} y={56} w={150} start={shareAt + 16} color={INK} />`

   The rows `4/16 = 1/4` and `2/6 = 1/3` stay un-struck. The card-1 note "points must be different" and the card-2 rings and "y must work too" already say why each idea is wrong.
   Optional: also turn the card-1 "same dot!" chip `soft` at `butAt`, since that chip is the wrong idea.

2. **NICE** — near-relative `2026-11-29-whole-distance-odds` (same batch: "25 Dots, 2 Picks: a Whole Number Apart? | AMC 8
   Probability"). It also picks two different dots from a grid, asks a "whole" question and ends with the same search suffix, and both hooks say "land".
   The wording is distinct enough to keep, but don't publish the two on the same day or back to back. Space them ≥ 3 days apart, like the
   batch-6/7 spacing notes. `grid-whole-diagonals` (8×6 rectangles, geometry) doesn't overlap.

3. **NICE** — recap L3 sign-off "Draw a dot grid, color it four ways, and test a few taps." is close to
   `2026-11-29-eight-dot-right-triangles` ("Draw a dot grid of your own and test every corner."). If any line gets re-voiced,
   use "Grab some paper, color sixteen dots four ways, and try a few taps. Happy dot hopping!" and keep the SignOff text "Happy dot hopping!".

4. **NICE** — sol2 L1–L2: the black tap ring on (0, 0) carries over from sol1-fix into Solution 2, where no point is being tapped.
   Drop that ring in `Sol2`, or fade it out by `at(scene, 0) + 10`.

No other issues found. Pre-pause dots are grey throughout, as the builder intended.

## Fixed
1. MUST: done. Both true-equation strikes removed; `Strike` got a `color` prop; the 1/4 and 1/3 header chips are struck in ink (stills checked, rows `4/16 = 1/4` and `2/6 = 1/3` now readable).
2. NICE (spacing vs whole-distance-odds): skipped, a publishing note only.
3. NICE (recap sign-off reword): skipped, no re-voice.
4. NICE: done. The black tap ring on (0, 0) is dropped from Sol2.
Question card timing: verified. The full QCard is up from the question scene start (frame 191 = 6.4 s) and the choice row from frame 205 (6.8 s), both before 8.0 s. No change needed. No voice change, words.json re-run (48/48). Duration unchanged.
