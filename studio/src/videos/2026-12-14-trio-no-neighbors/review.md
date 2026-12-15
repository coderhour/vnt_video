# Review: 2026-12-14-trio-no-neighbors (Opus, independent)

Verdict: **FIXES 2 MUST + 5 NICE**. Math is correct.

Checked: verify.py passes. My blind solve gives 16 good sets = 8/5·C(5,3), × 3! = 96. The variant gives 10/7·C(7,3) = 50 sets, × 6 = 300.
The traps are true as spoken: 120 (row: 20 sets × 6), 48 (×3, from the bank note), 60 ("what you'd get if", both slips) and 336 (8·7·6).
Every end-of-line still and the Thumb were rendered. The 12 (sol1-pairs L4), the "= 56 sets" (sol2-sets L2) and the "8 sets" pill land on their spoken words (checked at frames 2810, 3580 and 3824).
Nothing shows 96, 12, 16, 300, 15 or 21 early. The intro is 7.07 s. The question card and choice chips are up by about 7.5 s. Captions are ≤ 2 lines and nothing goes below y ≈ 860.
Chapters run 53, 52, 65, 39, 19, 25 and 17 s (all ≥ 10 s). The title is 57 chars. The description, Level 5 and pinned_comment are present, and meta.json is valid. Length is 4:31.
**The hook does not narrow the choices.** It asks only which layout allows more ways. It names no number, rules out no choice and names no method. Its answer (row ≥ round, since every round-legal set is row-legal) points at the wrap, which is the honest trap. It is resolved in traps L1–L3, after the reveal.
Near-twin round-table-committee: no copied scenes. There is no case split, no gap-dropping picture and no leader crown. Only one line echoes the twin: sol1-cora L4 "That leaves chairs three to seven: a straight row of five" vs the twin's "That leaves seats three through nine, a straight row of seven". This is acceptable (see item 7).

## Fixes

1. **MUST: sol2-sets L6, the 8 touching pairs have no "where from".** "Eight touching pairs times four loners" says 8 but never says or shows where it comes from.
   - Line: "Eight touching pairs go around the table, each with four loners: thirty-two bad sets."
   - Screen, at "Eight touching pairs": step the red pair 1·2 around the ring through 2·3 … 8·1 (8 steps, the same stepping as the type-1 run, ghosts fading). Add a small tag "8 pairs" under the "Type 2: pair + loner" row (x 1350, y 300 at full scale, ≥ 52 px). Then show `8 × 4 = 32`.
   - Re-voice this line only.
2. **MUST: recap L3 sign-off nearly copies 2026-11-29-two-pairs-apart.** Ours: "Next time your family sits down to dinner, count the ways. Enjoy your meal!" Theirs: "At your next family dinner, count the ways to seat everyone. Enjoy the meal!" The same channel shows this almost word for word (SKILL §3, the inauthentic-content risk).
   - Line: "Set the table tonight, and try seating three friends apart. See you soon!"
   - `SignOff` text: "Seat three apart tonight!"
3. **NICE: traps L2, where the "+4 sets" come from.** Only {1,4,8} lights up. A kid can't see why there are four, or that 16 + 4 = 20.
   - Split the line in two. New L2a: "In a row, one and eight can both be picked, with three, four, five or six between." New L2b: "That's four more sets. Twenty sets times six is one hundred twenty."
   - L2a screen: chairs 1 and 8 stay green, and a third green highlight steps through 3 → 4 → 5 → 6 on the words.
   - L2b screen: the "+4 sets" chip on "four more sets", then `20 sets × 6 = 120` as now.
4. **NICE: traps L3, D 120 is the only trap chip that isn't struck.** A 48, B 60 and E 336 all get the red strike. Pass `struck={wf(scene, 2, 'forget')}` to `trapChip('D 120', …)` so it matches the other three.
5. **NICE: same-batch packaging is close to 2026-12-14-apples-oranges-split.** Their hook "Which shares more ways… Guess!" vs ours "…sit more ways? Guess now!". Their thumb "More Fruit, More Ways?" vs ours "More Ways Where?".
   - Thumb hook: change it to "Circle or Line?". It shares no key word with the title and reads well at phone size.
   - Intro line (if re-voiced, ≤ 12 words): "Round table or straight row: which seats Cora's trio more ways?" It drops the "Guess now!" tail that the apples-oranges hook also uses. If you change it, keep the "Guess now!" pill on screen.
6. **NICE: number words mixed into digit captions.** "numbered one to 8", "chair one", "type one / Type 2", "3 times 2 times one", "Take the pair one and 2", "chairs one and 8". These read as inconsistent. If timeline captions can be overridden per line, use digits: "numbered 1 to 8", "the pair 1 and 2", "Type 1". Leave it if this is a pipeline-wide rule.
7. **NICE: Thumb layout, and the twin echo from the summary.**
   - Thumb: the "vs" sits below and left of the table, not between the two figures. Move "vs" to sit centred between the table (bottom y ≈ 360) and the row (top y ≈ 510), at x ≈ 925, y ≈ 435. Move the three tokens left of "vs" (x ≈ 640–800) or above the row's right end, so they don't crowd it.
   - Optional: to drop the twin echo, reword sol1-cora L4 to "Chairs three to seven are left. Lay them out flat: a row of five! Three and seven don't touch."

## Fixed
1. done: sol2-sets L6: the red pair steps around the ring (8 steps, keyed to "eight"), "8 pairs" tag under Type 2. Voice unchanged.
2. done: recap sign-off re-voiced "Set the table tonight, and try seating three friends apart. Happy seating!"; SignOff "Seat three apart tonight!".
3. done: traps L2 split into L2a (1 and 8 green, 3-4-5-6 step) and L2b ("+4 sets", 20 sets x 6 = 120); later traps lines re-indexed.
4. done: D 120 chip is struck like the others.
5. done: thumb hook "Circle or Line?"; intro line "which seats Cora's trio more ways? Guess now!" (pill kept).
6. skipped: number words in captions (pipeline-wide caption_digits rule).
7. done: thumb "vs" centred between table and row, tokens moved left; sol1-cora L4 reworded ("Chairs three to seven are left. Lay them out flat: a row of five! ...").
Chapters in meta description re-copied (0:53 / 1:47 / 2:52 / 3:35 / 3:54 / 4:19).
