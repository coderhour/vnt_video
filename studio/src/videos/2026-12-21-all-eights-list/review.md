# Review: 2026-12-21-all-eights-list

Verdict: **FIXES: 2 MUST + 8 NICE** (no math errors)

## Math (checked)
- Re-solved blind. Sorted a1..a8: sum 64, a4 + a5 = 16, a5 ≥ 8, so a6, a7 ≥ 8; a1 = M − 8 ≤ a2, a3. That gives 4M + 8 ≤ 64, so M ≤ 14.
  6,6,6,8,8,8,8,14 works (mode 8 ×4 vs 6 ×3). Answer 14 (C). `verify.py` prints OK: main 14, variant 18.
- Variant: 2(M − 12) + 20 + 10 + M = 3M + 6 ≤ 60, so M ≤ 18. 6,6,10,10,10,18 works. Correct.
- Trap stories are true as spoken. E: with 16 on top every number is ≥ 8, so the sum is ≥ 72. D: 7·3 + 16 + 8 + 8 + 15 = 68.
  A: 4 + six 8s + 12 = 64. B: 5 + 7 + 7 + 32 + 13 = 64, median 8, mode 8.
  Seesaw: the pair cancels and the 6th/7th sit ≥ 8, so only a1..a3 pull down. 15 gives 7 up vs ≤ 3 down; 14 gives 6 vs 6. Valid.
- No leaks. 14 first shows at sol1-bound L5, 18 at variant-answer L5, and both reveal lines are on their own. Before the pause the
  shelf has equal "?" blocks. After the pause the M block's drawn height is ≈ 11 units (sol1) and ≈ 15 (variant), not the answer.
- Packaging is OK. Intro 7.7 s; question card and choices up at 7.7 s; title is 59 chars, hook first, ends "| AMC 8 Stats", no answer.
  Every chapter is ≥ 10 s and the description times match timeline.json. "(Level 5 of 5)" and pinned_comment are present.
  meta.json is valid, runtime is 5:53, and the hook and the name "Elena" are unique in hooks.txt.

## Fixes

1. **MUST: variant-answer L6, the tally chips overlap.** "6: twice ✓" (x=1560, y=730) covers the end of "10: three times"
   (x 1170 to ≈1610, y=730), so the screen reads "10: three time 6: twice ✓" (frame 9950).
   The rows at y=430 and y=520 end at L5, so their space is free. Move `10: three times` to `x={1170} y={430}` and
   `6: twice ✓` to `x={1170} y={520}`. Both stay clear of `M ≤ 18` at y=610.

2. **MUST: traps L4, the 12 block is on screen for 0.8 s only.** Block 8 starts at `wd(scene, 3, 'twelve', 1)` (the last word,
   frame 197 of 221). At L5 the whole shelf resets to "?", so at the line-end still the A list ends in a "?" block.
   Start the 12 block at the first "twelve" (`wd(scene, 3, 'twelve', 0)`, frame 98, "Twelve works"). Also keep the A list on the
   shelf until L5's word 'five' instead of resetting it to "?" at L5. Right now, frames L5 to 'five' show eight "?" blocks and an
   empty green card (frame 7470).

3. **NICE: variant-answer L2, the two "M−12" labels touch.** They are wider than the 150 px blocks and read as "M−12M−12".
   Draw the label inside each block (like sol1's `M−8` blocks), or keep it above and lift block 2's label by 56 px so the two
   labels are staggered. Keep the 52 px size.

4. **NICE: variant-answer L3, the KaTeX spacing.** Each `+ 20`, `+ 10`, `+ ${Mi}` and `+ 6` part is its own KaTeX expression,
   so it renders as a unary "+20 +10 +M", and the row ends at x ≈ 1874.
   Use `+\,20` etc. as sol1-bound does. Move the shelf to `cx={600}` and the equation rows to `x={1140}` so the row ends before 1880.

5. **NICE: sol2 L2, the cancelling pair is gone in under 1 s.** The 5th unit and its label appear at 'above' (frame 185 of a
   212-frame line), start greying 6 frames later, and end at l3. The point of the line (one below, one equally above) is barely
   seen. Grey them from `wd(scene, 2, 'sixth')` instead of 'above' + 6, and end them at l4.

6. **NICE: the sign-off repeats another video's.** "Bye for now!" (recap L3 and the `SignOff` text) is also the sign-off of
   `2026-12-21-candy-fairness-rule` in this batch. Change both to "Happy list-building!" (TTS line: "Make up a list where every
   rule is ten, and test your top number. Happy list-building!"). Then re-check the name/sign-off clip.

7. **NICE: try2 wording is near-twin.** "Pause the video, push the other numbers down, and drop your answer in the comments!" is
   nearly word for word `2026-12-14-toss-the-smallest`'s try2 ("Pause the video, push the numbers to their limits, and drop your
   answer in the comments!"). Suggested: "Pause now, squeeze the small numbers, and comment your answer!"

8. **NICE: variant-answer L2, a kid jump.** "the fifth is at least ten" has no reason given, while sol1 gave one ("The bigger of
   the pair is at least eight"). Suggested: "Call the biggest M. The first two are at least M minus twelve. The fifth tops the
   pair, so at least ten."
   If you take this line, check the caption is still ≤ 2 lines.

9. **NICE: traps L3, crowded card.** "too many ✗" sits against the "4" and the card's bottom border. Add `marginLeft: 20` to the
   span and raise the card height from 330 to 350 (or move the three rows up 10 px).

10. **NICE: Thumb.** The hook "How Tall Can It Get?" is 5 words; SKILL §7 allows at most 3–4. "How Tall Can It Go?" has the same
    problem, so use **"How Tall Now?"** or **"Push It Higher?"** (3 words, still no word shared with the title). The builder's note
    is right: the mean/median/range chips use 40 px text. At 320 px wide they are barely legible. Raise them to 48 px. There is
    room: they can start at x ≈ 560, and the "AMC 8 Practice" chip ends at x ≈ 410.

Checked and fine: caption lengths (max 95 chars, 2 lines everywhere), the stage stays above y ≈ 860, both pause cards show
the question/shelf, the sol1-check tally and ✓ on C, and the seesaw tips and levels as narrated.
Copied wording from the near-twins is limited to items 7 and 6. The recap ("push the others as low as the rules allow") echoes
toss-the-smallest's "as high as the rules allow", but it states the same method and is fine.

## Fixed
1. done: tally chips moved to x=1140, y=430 / y=520.
2. done: 12 block starts at first "twelve"; A list stays on the shelf until L5's "five".
3. done: second "M−12" label lifted 56 px (labDy).
4. done: `+\,` spacing, shelf cx=600, equation rows x=1140 (row 2 at size 52).
5. done: cancelling pair greys from "sixth", ends at l4.
6. done: sign-off "Happy list-building!" (narration, SignOff, hooks.txt row appended).
7. done: try2 now "Pause now, squeeze the small numbers, and comment your answer!"
8. done: variant L2 now gives the reason for the fifth.
9. done: card height 350, marginLeft 20 on "too many".
10. done: Thumb hook "How Tall Now?", chips 48 px.
Chapters in meta.json updated (variant answer 4:43, recap 5:35). verify.py OK, name_check OK.
