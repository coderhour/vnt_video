# Review: 2026-12-01-buses-leave-in-pairs

Verdict: **FIXES 3 MUST + 7 NICE**. Math is right: I re-solved it blind and got LCM 180, 7 pairs per block × 4 = 28, which matches 43 − 3·5 = 28. verify.py passes. The variant answer of 18 is right (block 4+3+2 = 9, × 2; check 27 − 9). Every trap story is true as spoken: 33 really is the "at least 2" count, and A is phrased "what you'd get if".
Timing was checked on the current whisper words.json. All "lagging" end-of-line stills were taken before the last word was spoken (for example sol1-block L1 "thirty-six" at f244 vs still f235). None was a real lag. 28 first shows at sol1-block L8 f0 = the word "twenty-eight", and 18 at variant-answer L4. Neither appears before the pause or before its line. Packaging: intro 7.7 s, question card + choices up at 7.7 s, total 5:59. Chapters are 0:00 / 1:03 / 2:52 / 3:45 / 4:34 / 5:02 / 5:37, all ≥ 10 s and matching the description. "(Level 5 of 5)" and pinned_comment are present. The title is 59 chars.

1. **MUST**: hooks.txt row 139 (scratchpad `hooks.txt`) still says "Wren watches three buses…". Change it to the final hook text (see item 2), so later videos are checked against the real hook.
2. **MUST**: intro L1 hook "Ren watches three buses at one stop. How often do exactly two leave together?" has the same frame as the same-batch LCM video both-lights-green ("Odette watches two traffic lights turn green together…"): name + "watches" + a timing setup. New line: **"Ren counts buses at one stop. How often do exactly two leave together?"** (13 words, no leak). Re-voice it, update the meta/script.md/hooks.txt copies, and re-check that intro ≤ 8 s. The question card must still be up by ~8 s.
3. **MUST**: try1 pause card: `<Countdown … x={1690} y={650}>` in `Pause` has a ring bottom at y ≈ 880. While the line is spoken, the caption box covers the ring's lower edge (visible on the line still). Move it to `y={590}` (the ring then ends about y 820, still clear of the Board at x 940–1500 because the ring sits right of it).
4. NICE: sol1-block L4/L5 vertical connector lines at minute 60 and 120 (Bus 1 ↔ Bus 3) run straight through Bus 2's row. Bus 2 has no tick there (54, 72), but the line reads as "Bus 2 too". Draw each connector as two segments that skip Bus 2's row (gap from y(row2) − 14 to y(row2) + 14), or make it dashed between rows 1 and 3. The 90 connector (rows 2–3) is fine.
5. NICE: sol1-lcm L3 "Take each prime as often as it shows up the most." is vague for a kid ("the most" where?). Reword: **"Keep each prime as many times as it shows up in any one number."**
6. NICE: variant-answer L2 never says which pair meets every 36 / 45 / 60 or why. Only the dot colours hint at it. Make the chips `LCM(9, 12) = 36`, `LCM(9, 15) = 45`, `LCM(12, 15) = 60` (all numbers already said or on screen). Optional voice tweak: "Buses one and two meet every thirty-six minutes: four times. One and three, every forty-five: three. Two and three, every sixty: two." Split the line if the caption would pass 2 lines.
7. NICE: variant-answer L5 check "eleven plus nine plus seven… take away three times three" gives no where-from for 11/9/7 or for the 3 all-three moments. Add small rows above `11 + 9 + 7 = 27`: `360 ÷ 36 + 1 = 11`, `360 ÷ 45 + 1 = 9`, `360 ÷ 60 + 1 = 7`, and a chip "7:00, 10:00, 1:00 → 3 all-three moments". Or reword the line: "Check with whole-window lists: eleven, nine and seven pairs, twenty-seven. Three all-three moments, each taken away three times: eighteen."
8. NICE: KaTeX sums split into parts (`4 +`, `2 +`, `21 +`…) render the trailing "+" as unary, so the spacing is "4+ 2+ 1" (sol1-block L7, sol2 L4, variant-answer L3/L5). Use `4 \mathbin{+}` (or `4 \;+\;`) in each part.
9. NICE: thumb hook "Two Go, One Waits?" shares the key idea word with the title's "Exactly 2 Together?" (Two/2). Swap to the brief's runner-up **"Just a Pair?"**, or keep the hook and change the title to "Buses Every 12, 18, 30 Min: Which Leave as a Pair? | AMC 8 LCM" (57). Note: "Exactly 2 Heads?" in tails-get-do-over is the same title shape, so the swap also helps there.
10. NICE: recap L1 "two buses meet on their least common multiple" is loose as a rule. Say **"two buses meet again every least-common-multiple minutes"** (card: "Two buses meet every LCM minutes."), so it's exactly true.

Checked and fine: no number before it's spoken; no leak before either pause (board only, no timeline/ruler); every wrong choice explained; captions ≤ 2 lines; stage above y ≈ 860 elsewhere; choice B chip grows to full size (the small chip on the L8 still is the pop-in); sign-off varied ("Happy bus spotting!"); no extra "Vantee" lines.

## Fixed
1. done: hooks.txt row 139 now has the final hook (and the new thumb hook).
2. done: intro hook "Ren counts buses at one stop. How often do exactly two leave together?" re-voiced; intro 7.5 s; script.md updated (meta has no hook text).
3. done: try1 Countdown moved to y=590.
4. done: 60/120 connectors drawn as two segments skipping Bus 2's row (`Link skip`).
5. done: sol1-lcm L3 reworded ("Keep each prime as many times as it shows up in any one number."); glow cue re-keyed to 'any one'.
6. done: variant-answer L2 voiced per-pair ("buses one and two meet every thirty-six minutes, four times..."), chips LCM(9, 12) = 36 / LCM(9, 15) = 45 / LCM(12, 15) = 60, layout moved up.
7. done: variant-answer L5 reworded; derivation rows 360 ÷ 36 + 1 = 11 etc. and a "3 all-three moments: 7:00, 10:00, 1:00" chip.
8. done: trailing "+" parts use `\;+\;` (leading-ones used `\mathbin{+}`) in sol1-block, sol2, variant-answer.
9. done: thumb hook now "Just a Pair?".
10. done: recap L1 "two buses meet again every least-common-multiple minutes", card "Two buses meet every LCM minutes."
Total 6:06 (366.4 s); chapters re-copied to meta description (0:00 / 1:03 / 2:52 / 3:46 / 4:35 / 5:03 / 5:44). tts check, name_check, words.py run; all 46 stills and thumb read, no FAILED.
