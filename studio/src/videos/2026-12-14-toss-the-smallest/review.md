# Review: 2026-12-14-toss-the-smallest (Opus, fresh context)

Math: re-solved blind. Total 100, list n, ≤21, 21, ≤n+10, n+10 → 3n + 62 ≥ 100 → n ≥ 13 (and n ≥ 11 from the range), 87/4 = 21.75 (C).
Variant: 3n + 88 ≥ 150 → n ≥ 21, list 21, 32, 32, 32, 33, 129/4 = 32.25. verify.py: ALL OK. Every equation row on screen is true.
No answer leak (the 21.75 and 32.25 pills, the C ✓ and the "?" rows all wait for their reveal lines). Duration 5:59 (10777 frames), intro 6.3 s,
question card + choices at 6.3 s, chapters match the description (all ≥ 10 s), title 57 chars, thumb "How High Now?" shares no word with the
title, shows no answer and reads at phone size. pinned_comment present, meta.json valid.

## Fixes

1. **MUST: traps L3 + E card header: the trap story is not true as spoken.** "Choice E is what you'd get if you forgot about the total of one
   hundred", but the card's next rows use that total (`100 − 11 = 89`). The real slip is taking the smallest number allowed by the median
   and range alone (11) without checking that a list starting at 11 can still add to 100.
   New L3: "Choice E is what you'd get from the median and range alone, never checking the total."
   E card subtitle (Label at `XE + CWD/2, CY + 100`): `forgot the total 100` → `never checked the total` (start at `w(2, 'never')`; drop the `<Late>`
   100 because L3 no longer says the number). L5 already gives the check ("with eleven, the total of one hundred is out of reach"), so the story then closes.
2. **MUST: hook name "Soren" sounds like "Oren"** in its near-twin `2026-12-14-drop-any-number` (same batch, same topic: remove a number,
   look at the mean; the hooks are also built alike: "Oren drops any one of his six numbers…" / "Soren tosses out his smallest number…").
   Rename to an unused name, e.g. **Rafael** (0 hits in hooks.txt): intro L1 "Rafael tosses out his smallest number. Guess how high the new
   average can climb!", question L2 "…Rafael's list of five whole numbers has a mean of twenty." Re-voice those 2 lines and update the hooks.txt row.
3. **MUST: sol1-push L1: the "goal: total 100" chip covers slot 4's "↑ push" chip** (both at y = 350; the goal chip at x = 1010 sits right on
   `sx(3)`), so only one push arrow shows while the voice says "push every other number". Move the goal chip below the arrows:
   `<Chip x={sx(2)} y={450} center start={w(0, 'hundred')} end={L2} … >goal: total 100</Chip>` (it ends at L2, before the L2 rows at y = 450 appear).
4. **NICE: sol2 L5: the green list `13, 21, 21, 22, 23` appears only on "list" (the last word, frame ~211 of 239) and disappears ~10 frames later**
   because its `Win` ends at L6. Start the ListRow at `w(4, 'thirteen')` (plus 4-frame steps) and keep it through L6 (`<Win from={L5} to={INF}>`
   for the ListRow only, or move it outside the Win); nothing else is drawn at y = 380 in L6 (the "When to use it" label is at y = 560).
5. **NICE: traps L2: the "can't happen" stamp pops at "ninety-eight" + 16 (line end)** although the line opens with "But twelve can't happen".
   Fine as a conclusion stamp, but showing it at `w(1, "can't")` keeps sync with the words; the 98 row still lands on "ninety-eight".
6. **NICE: sol1-push L1 wording.** "Can a small number n still reach a total of one hundred?" says n reaches the total. Reword:
   "With a small n, can the five numbers still reach one hundred? Push every other number as high as it goes." (re-voice, same numbers.)
7. **NICE: frame 0 is nearly empty** (the slot row fades in over ~6 frames). The brief asks for the figure from frame 0; start the intro slot row
   at full opacity (drop the fade on the row only, keep the "mean 20" chip pop).
8. **NICE (near-twin check):** `2026-12-14-drop-lowest-quiz` also uses a sorted slot row and a "drop the lowest" story. The maths and wording differ
   (no copied lines found); after the rename in item 2, consider not publishing this one and drop-lowest-quiz / drop-any-number back to back.

## Fixed
1. done: traps L3 reworded, E subtitle "never checked the total" (cue w(2,"never")).
2. done: Soren -> Rafael (narration, script.md, meta, hooks.txt row appended).
3. done: goal chip moved to y=450 under the arrows.
4. done: sol2 green list starts at "thirteen", kept through L6.
5. done: can't stamp at w(1,"can't").
6. done: sol1-push L1 reworded.
7. done: intro slot row has no fade (noFade).
8. skipped: publishing-order note only (do not publish back to back with drop-lowest-quiz / drop-any-number).
New duration 10832 frames (6:01); chapters in meta description updated.
