# Brief: 2026-12-04-trick-1089 (Fun Math short #3, short-only; zh cut 2026-12-04-trick-1089-zh)

Question `math_fun_facts:m-003` (bank `banks/math_fun_facts.json`). Answer **1089**. Skill: `.claude/skills/math-fun-short/SKILL.md`.
Trick question: the hook invites the viewer to play, the reveal predicts their result, the aha shows why it can't fail.

## Rule (on screen from frame 0, in the steps card)
Pick a 3-digit number whose first and last digits differ by at least 2 (bank `metadata.assumptions`; differ by 1 gives 99).
Reverse it, subtract the smaller from the bigger, reverse the answer, add.

## Numbers (all recomputed, Python brute force over 100…999)
```
r = lambda n: int(str(n).zfill(3)[::-1])
for n in 100..999 with |a − c| ≥ 2 (640 numbers): d = |n − r(n)| == 99·|a − c| and d + r(d) == 1089  -> no exception
```
- Three racers (screen + speech): 721 → 721 − 127 = 594 → 594 + 495 = 1089 (bank example);
  532 → 532 − 235 = 297 → 297 + 792 = 1089; 831 → 831 − 138 = 693 → 693 + 396 = 1089.
- Middle digit 9, outer digits add to 9: 5 + 4 = 9, 2 + 7 = 9, 6 + 3 = 9.
- Formula `99 × (a − c)` (a = first digit, c = last digit): 99 × (7 − 1) = 99 × 6 = 594, 99 × (5 − 2) = 99 × 3 = 297,
  99 × (8 − 1) = 99 × 7 = 693.
- The 8 possible differences (bonus): 198, 297, 396, 495, 594, 693, 792, 891 (= 99 × 2 … 99 × 9), each + its reverse:
  198 + 891, 297 + 792, 396 + 693, 495 + 594, 594 + 495, 693 + 396, 792 + 297, 891 + 198, all = 1089.
- Hook choices (bank order): It depends on your number / 1089 / 999 / 0.
- Not in `banks/math_fun_facts_verify.py` yet: 532 − 235 = 297, 297 + 792 = 1089; 831 − 138 = 693, 693 + 396 = 1089;
  640 allowed starting numbers (count only, not shown).

## Visual
Hook: steps card + four chips. Aha: three columns doing column arithmetic in parallel (start, − reverse, difference),
the middle 9s glow, "5 + 4 = 9" pills, then `99 × (a − c)` with "99 × 6 / 99 × 3 / 99 × 7" under each difference.
Reveal: "+ reverse" rows slide in and all three land on 1089 together on the spoken number (riser before, chime +
confetti), the 1089 chip with a check, the rule note. Bonus: the 8 differences in a 2 × 4 grid, each flipping to 1089.
End: back to the hook layout (loop) with a share bubble that fades before the last frame. No CtaPill (would break the loop).
