# Review: 2026-12-14-dice-sum-duel (Opus reviewer)

Math: re-solved blind. Counts 1..6..1, squares sum 55 + 55 + 36 = 146, 146/1296 = 73/648 (C). Solution 2: 7 − x swap → four
dice summing to 14, extra dots 10, C(13,3) = 286, minus 4·C(7,3) = 140 (two overflows need 12 > 10) = 146. Variant 1..5..1,
85/625 = 17/125. Hook 4/36 = 144/1296 < 146. Traps A (exact copy, ordered pair = 1/36), B, D (81/648), E (P(7) = 1/6) are true as
spoken. verify.py passes. No answer leak, no 6×6 grid, chapters match timeline (1:00, 2:39, 4:10, 4:40, 5:31; all ≥ 10 s),
duration 5:47, title 59 chars, thumb "Same Total?" clean and readable, description/pinned_comment OK.

Builder note checked: sol2-fix L1 box = 1 grey (start) + 6 orange (extra) = 7 pips with "past 6!" then "6 extra first". That
matches the narration ("no die may get six extra dots. Give one die six extra first"). OK as built.

## Fixes

1. **MUST** recap L2, `SignOff` (Composition.tsx line 981): the sign-off text wraps to a second line holding only "now!" (orphan).
   Fix: shorten the card text to `text="Duel a friend with four dice tonight. Bye for now!"` (fits one line at 54 px; the caption
   still carries the full spoken line). Alternative (shared, all videos): in `lib/Brand.tsx` SignOff text div add
   `maxWidth: 1500, margin: '20px auto 0', textWrap: 'balance'`.
2. **MUST** sol2-fix L2 (Composition.tsx ~766–790): the red "6 extra first" label (y = BYG + BOXH + 20) overlaps the tops of the
   leftover row's sticks (`rowY = 470`): the stick at x ≈ 840 and the dot at x ≈ 960 cut through "extra". Fix: `rowY = 530`
   (sticks 530–630, dots at 580), "7 spots" Label `y={650}`, `choose 3 of 7 = 35` EqSplit `y={740}` (bottom stays above 860).
3. **MUST** traps L3 (D card, line 864): the "close, but too big" chip (`x={1560}` center, ~470 px wide) crosses the red card's
   right border (pill right edge ≈ 1810, border ≈ 1796). Fix: `x={1480}`.
4. NICE sol1-count L5: the falling count labels (5, 4, 3, 2, 1 at totals 8–12) pop after the line ends (at frame 2860 only
   8, 9 are labelled, 10 is mid-pop, 11 and 12 are bare), while "Then they fall back to one" is already spoken. Start the
   right-side grow/label pops at `wd(scene, 4, 'then')` with a 5-frame stagger so "1" at total 12 lands on "one".
5. NICE variant-answer L1: same lag; at the line end bars 7–8 are still growing and 9–10 are empty. Start the falling bars on
   `wd(scene, 0, 'fall')`, all done within ~20 frames.
6. NICE sol1-square L1: Bo's third violet chip only starts appearing at the line end (Ann has 3, Bo 2). Pop Bo's three chips on
   `wd(scene, 0, 'bo')` + 0/6/12 so both columns are full while "Bo has three rolls" is said.
7. NICE traps L2 (B card): the narration says "two has one", but the red "1" label over the total-2 bar is hidden behind the
   dashed ghost bar (ghost height 3.27 units > 1). Draw the label above the ghost: place it at `BASEY - 3.27*58 - 60` for i = 0
   (same as the "6" placement logic) or render the ghosts before the Mountain labels.
8. NICE sol2-swap L3 / sol2-fix L3 / variant-answer L2: the final "= 14", "= 140" and "= 30" are still fading in at the end of
   their lines (said last, so this is OK); tighten by ~6 frames if convenient.
9. NICE packaging overlap within the batch (no change forced): the names Ann/Bo come verbatim from the bank prompt, but this batch
   also has Ann in pool-second-pass, apples-oranges-split, matching-red-counts and Bo in two-seat-rules; and matching-red-counts'
   thumb is "Will They Match?" next to this title's "Will the Sums Match?". If you want distance, retitle to
   "4 Dice, 2 Players: Equal Sums? | AMC 8 Probability" (50 chars; still no shared word with the thumb "Same Total?").
10. NICE housekeeping: `narration.json` "title" and the `script.md` heading still say "Equal Dice Sums for Ann and Bo | AMC 8-Style
    Level 5"; align them with meta.json's title.

## Fixed
1. done: SignOff text shortened to "Duel a friend with four dice tonight. Bye for now!" (one line).
2. done: sol2-fix L2 rowY 530, "7 spots" y 650, EqSplit y 740.
3. done: D chip moved to x 1480, y 235 (clear of card border and the "73" label).
4. done: sol1-count falling labels start at wd(scene, 4, 'then'), 5-frame stagger.
5. done: variant-answer falling bars start at wd(scene, 0, 'fall').
6. done: sol1-square Bo's chips pop on wd(scene, 0, 'bo') + 0/6/12.
7. done: traps B ghost bars rendered before the Mountain so the "1" label shows above them.
8. skipped: said last, OK as is.
9. skipped: title already matches the suggested retitle in meta.json.
10. done: narration.json title and script.md heading aligned with meta title.
