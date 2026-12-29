# Build brief: 2026-12-24-ladder-equal-slide
AMC 8-style, `amc_practice_amc8_geometry_template:c1-494` (Level 4). Answer **17** (choice D, index 3). Variant (37-ft ladder, foot 12) answer **23**.
NEAR `2026-10-30-ladder-over-box` (only the ladder theme): nothing is reused from it except stock lines; draw a new figure.
Prompt (verbatim): "A \(25\)-foot ladder leans on a wall with its foot \(7\) feet from the wall. The ladder slips: its top slides down the wall, and its foot slides away from the wall by exactly the same distance. How far did the top slide down, in feet?"
Choices: (A) 4, (B) 7, (C) 8, (D) 17, (E) 24.

## Must not be on screen early (lines are 1-based per scene)
- 24 as the starting height: not before sol1-start L4 (it is only choice E until then). 17 as a result / ✓ on D: not before sol1-solve L5.
- Never show the ladder's end position before sol2 L5 (it gives the swap away). Before the pause: start position + two short arrows only.
- Variant: no 35 before variant-answer L2, no 23 before L5, no end position before L3.

## Figure
Wall vertical on the left, ground horizontal, right angle where they meet; ladder a violet line `#7b61ff`, foot dot and top dot green `#0cc281`.
- OFF-scale (intro … try1): foot 300 px out, top 540 px up. Down-arrow at the top and right-arrow at the foot, both 90 px, both labelled "?" in the same color.
  Labels only 25 (ladder) and 7 (ground), grey tag "Not drawn to scale". verify.py checks no ruler lands nearest 17.
- TRUE scale (from sol1-start L1), 23 px = 1 ft: start foot 161 px out, top 552 px up; end foot 552 out, top 161 up.
- Moving ladder: keep the ladder's length fixed (foot = sqrt(25² − top²)). In between, the two slides are NOT equal: they match only at the end.
  So show no running slide numbers during the move.
- Variant: OFF-scale until variant-answer L1: foot 330 px, top 520 px, arrows 80 px; then true shape (12, 35, 37) at 16 px = 1 ft.

## Scenes
- intro: off-scale ladder from frame 0; it gives one small wobble. No numbers needed beyond the labels.
- question: figure left, prompt card right, choice row by L2. L3 flash 7; L4 both arrows pulse together; L5 choices pop.
- asked: L1 "25" flashes; L2 the two "?" arrows pulse in one color.
- try1: pause card, Countdown 5, question + choices visible.
- sol1-start: morph to true scale; right-angle mark. L2 `25² − 7²`; L3 `625 − 49 = 576`; L4 `24 × 24 = 576`, label 24 on the wall side.
- sol1-eq: L1 labels change to `7 + d` (ground) and `24 − d` (wall), with a dashed ghost ladder NOT to scale or only the labels; L2 `(7 + d)² + (24 − d)² = 625`;
  L3 and L4: one expansion each, under its term (area-box optional).
- sol1-solve: L1 `49 + 576 = 625` glows and cancels with 625; L2 `2d² − 34d = 0`; L3 `2d × d = 34 × d`, chip "d ≠ 0: it moved"; L4 `2d = 34`; L5 **17**, ✓ on D, chime at line end.
- sol2: L1 bars 7 and 24; L2 `7 + 24 = 31`, one bar grows as the other shrinks; L3 `7² + 24² = 625`; L4 small table with sum 31 (e.g. 15 & 16 → 481, 11 & 20 → 521, 7 & 24 → 625);
  L5 the 7 | 24 row glows; L6 the ladder slides to its true end position, labels swap; L7 `24 − 7 = 17`; L8 "Use it when" chip.
- traps: L1–L2 (A, C): ladder at top 20, foot 15: L2 `15² + 20² = 625`, arrows "4" and "8", red ✗ "not equal". L3 (B) the starting 7 on the ground. L4–L5 (E) top at the ground, foot would need 31 > 25.
- variant / try2: card + off-scale figure, labels 37 and 12, no choices.
- variant-answer: L1 `37² = 1369`, `12² = 144`; L2 `1369 − 144 = 1225 = 35²`; L3 35 on the wall, then the slide with swapped labels; L4 `35 − 12`; L5 **23**.
- recap: L1 two arrows labelled d; L2 the 7–24–25 triangle flips; L3 SignOff "Next time you see a ladder, look for its triangle. See you soon!"

## Traps in one line each
A 4 / C 8: top 4 down forces foot 8 out (20–15–25), not equal. B 7: the foot's start. E 24: the top's start height.

## Thumb
Chip "AMC 8 Practice", hook **"Same Slide Twice?"**: off-scale ladder with two matching "?" arrows, labels 25 and 7. No 24, no 17, no end position.
Title pick: names the object and the question; the hook adds the odd "same distance" fact.

## As built (differences from the plan above)
- True scale is 23 px = 1 ft (keeps the wall clear of the chapter pill). Wall side orange, ground side blue, slide d green.
- sol1-eq, sol1-solve and recap L1: the true end position (ladder of fixed length, two equal d arrows, dashed start ladder), no numbers on the end sides. This replaces the "never before sol2 L5" rule: a sketch made the ladder look shorter.
- sol1-eq: under each expansion the middle step (7d + 7d = 14d, −24d − 24d = −48d); no area box.
- sol1-solve: the two expansions add in columns; 625 is struck on both sides.
- sol2: two bars that always total 31 show 15|16, 11|20, 7|24, then swap to 24|7 with the ladder.
- traps E: the ladder ends flat on the ground at 25, a red measure shows 31.
