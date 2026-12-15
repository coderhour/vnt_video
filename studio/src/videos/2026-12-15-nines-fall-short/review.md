# Review: 2026-12-15-nines-fall-short (Opus, independent)

Verdict: FIXES 2 MUST + 3 NICE. Math is correct.

Checked: I re-solved it without looking: 225 digits give difference 8 or 10; 226 digits leave a shortfall of 10, so the losses split 5|5, giving 44 then 224 nines.
Variant: 17 digits give 6/8/10/12; 18 digits leave 12 to lose, so the split is 6|6 and the answer is 33. verify.py passes (44 B, 33).
Every trap story is true as spoken: 89 has difference 8, 98 has 10 (8 in place 224), 17 has losses 8|2 and 49 passes the test but is bigger.
No answer leaks: tile 2 stays "9 − 5" until L4, and 33 / "6 | 6" stay hidden until their lines.
Before the pause the screen shows no 225, no shortfall and no rule. Captions are at most 2 lines. Chapter times match timeline.json, and the shortest chapter is the recap at 15.8 s.
Intro is 7.0 s, and the card and choice row are up by ~9.5 s. Duration is 5:57.
The title is 58 chars and the thumb ("Why Not 89?") shares no word with it. The "Tobias" name and hook are unique in hooks.txt. meta.json is valid, with "(Level 5 of 5)" and a pinned comment.
The near-twin (eleven-digit-sum-13) shares only the stock lines ("Hi, I'm Vantee.", the pause prompts). Its visuals are different.
The 4 TTS rewordings all keep the meaning.

1. **MUST**: sol2 L5–L6, the D row. The place chips under the two 5 tiles run together as "226225": at scale 0.7 two 3-digit, 48 px chips
   don't fit side by side. Fix: in `d5` (Composition.tsx line ~479), drop `chip: '226'` and `chip: '225'` from the two 5 items. The
   parity was already taught in sol1, and L5 doesn't say the place numbers. If you want them, add separate Labels staggered in y (226 at
   row y+70, 225 at row y+120), never side by side.
2. **MUST**: traps L2, card E. The chip under the 8 says "2". Everywhere else, chips number the places from the RIGHT, so a "2" here
   reads as the tens place. In a 225-digit number, the second digit from the left is place 224. Fix line ~555:
   `{ t: '8', k: 'hot', chip: '224' }` (it stays violet = even, which is correct).
3. **NICE**: sol1-front L2–L4, `Label "odd side: 5"` (line ~457) is violet, the even color. It sits above the "9 − 5 = 4" row, which
   is the FIRST digit's (even) sum. Fix: `color={GRN}`, and move it next to tile 2's red "9 − 5" sub, e.g. x={1400} y={400}
   (below the equation row, above the choice row at y 680), so it labels the second digit and not the first.
4. **NICE**: traps, cards A and C end at y ≈ 836, 14 px above the caption box (inside the 860 limit, but tight). The lower cards
   start ≈ 30 px below the upper ones (≈ 456 vs ≈ 426), so they can't move up much. Fix: trim the A and C card heights by 30 px
   (card A has empty space between its strip and "226 digits"; move that label up 30 px).
5. **NICE**: intro, the red ✗ (`Mistake x={1620}`) floats ~120 px right of the "÷ 11" chip and reads as detached at phone size.
   Fix: `Mistake x={1540} y={330}` so it overlaps the chip's right edge.

Checked and fine: the slider dot sweeps past 0 in sol1-226 L4 and variant L5, but it shows no numbers while it moves, so nothing leaks
(the ticks carry no labels, and the only labels are the ±11 bars). The thumb reads at phone size and shows no answer.

## Fixed
1. done: removed 226/225 chips from the d5 5 tiles.
2. done: card E chip now 224.
3. done: "odd side: 5" now green, moved to x1400 y400.
4. done: card A/C trimmed (A h360, C h375), labels moved up; checked on stills.
5. done: intro Mistake moved to x1540 y330.
No narration change; duration unchanged (5:57).
