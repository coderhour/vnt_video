# Review: 2026-12-01-seventh-plus-thirteenth

Verdict: **FIXES 1 MUST + 6 NICE**. Math is right: re-solved blind (1/7 + 1/13 = 20/91 = 0.(219780), one 9 per 6-digit block,
16 full blocks + leftover 2197 → **17**, C). verify.py passes. Variant (1/7 + 1/11, 40 digits, count 3s) = 0.(233766), 6×2 + 2 = **14**: correct.
No leaks: no decimal digits before the pause, 17 / ✓ first at sol1-count L5, `16 + 1 =` box empty on L4, variant/try2 cards show no
choices and no 14. Question card + A–E row on screen at 7.6 s (intro 7.6 s). Duration 5:19. Title is 55 chars, starts with the hook,
ends "| AMC 8 Decimals", no answer. Thumb "Hunt Them Down!" shares no word with the title, reads at phone size, shows no answer.
Description has "(Level 5 of 5)" and the chapters match timeline.json (each ≥ 19 s). pinned_comment is present. The hook is true and leaks nothing.
Diego is used once in hooks.txt. No figure, so the off-scale check doesn't apply. No caption runs over 2 lines and nothing sits below y ≈ 860.

## Fixes

1. **MUST: traps L3 (choice D), the count has no "where from".** "Rounded up to seventeen blocks" never says what is rounded,
   so a kid can't see where 17 blocks comes from.
   New line: "Choice D is eighteen. One hundred over six is a bit less than seventeen. Round up to seventeen blocks, add the leftover nine, and you get eighteen."
   (caption override: "Choice D is 18. 100 ÷ 6 is a bit less than 17. Round up to 17 blocks, add the leftover 9, and you get 18.").
   Visual (Composition.tsx ~l.597): before the "17 blocks: rounded up" chip, add an EqSplit row `100 \div 6 \approx 16.7 \to 17` at the
   chip's y, timed on wd(scene,2,'hundred') / 'seventeen', and move the chip and the `17 + 1 = 18` row down one row (+70 px; the D card is
   tall enough, or grow it by 70). If you'd rather not show 16.7, use `100 \div 6 < 17` and say "a bit less than seventeen" (as in the new line above).
   Re-voice the line and re-check traps L4 timing.

2. **NICE: intro, the badge and sparkles crowd each other.** The crossed-out "9" badge (`right: -64, top: -74` on the 1/7 card) sits right
   next to the three amber sparkle 9s above the "+", so the frame reads as "⊘9 9 9 9" in one clump on the card corner. Move the badge to
   the card's top-left: `left: -64, top: -74` (drop `right`). The sparkles then sit alone above the "+".

3. **NICE: sol1-add L1, the 076923 digits come in late.** `b = lin(zero+4, zero+82)` writes the last digit "3" at frame 234, while "three" is
   spoken at 190, so it shows about 1.5 s late, right at the line's end (the still at 90 % shows `07692`). Use
   `const b = lin(wd(scene, 0, 'zero'), wd(scene, 0, 'three') + 10, 6);`.

4. **NICE: unary-plus spacing in KaTeX.** A part that starts with "+" renders as a sign, not an operator: sol1-count L4 shows `16 +1 =`
   (l.469 `T\`+ 1\``) and variant-answer L2 shows `142857 +090909` (l.691 `T\`+ 090909\``). Change them to `T\`{} + 1\`` and
   `T\`{} + 090909\``. Also, sol1-count L5: the `=` touches the green 17 box. Give the box a 16 px left margin.

5. **NICE: sol2 L6, the 17 is up for only about 1 s.** `16 + 1 = 17` appears at "seventeen" (frame 1380) and the whole Win cuts at L6 (1413),
   before the eye lands on it. Change the rows' `<Win … to={L6}>` to `to={L6 + 24}` and start the "When to use it" label at `L6 + 24`.

6. **NICE: sol2 L8, the pill doesn't match the voice.** It says "or when you want to check your answer", but the pill only shows "Don't know the
   decimals? Make one fraction, then long divide." Add a second chip at `x=960, y=560, center`, start `wd(scene, 7, 'check')`,
   text "Or to check your answer" (VIO, soft, 48).

7. **NICE: the sign-off nearly repeats a batch-mate.** mirror-decimal-sum's sign-off also opens "Next time a decimal repeats, …" (hooks.txt).
   New recap L3: "Next time digits repeat, line up the blocks first. Happy counting!" Re-voice it and update the hooks.txt row.

## Fixed
1. done: traps L3 re-voiced; new row `100 ÷ 6 ≈ 16.7 → 17` replaces the "rounded up" chip (no layout shift), 18 keyed to the last "eighteen".
2. done: badge moved to the card's top-left.
3. done: 076923 digits keyed to zero..three.
4. done: `{} +` spacing on 16 + 1 and + 090909; box margin on the 17 box.
5. done: sol2 rows Win to L6+24, label starts at L6+24.
6. done: "Or to check your answer" chip added.
7. done: recap L3 re-voiced; hooks.txt row updated.
