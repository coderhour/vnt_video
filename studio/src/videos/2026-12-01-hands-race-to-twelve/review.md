# Review: 2026-12-01-hands-race-to-twelve

Verdict: **FIXES: 2 MUST + 8 NICE**. The math is correct: I re-solved it blind and got 60/13 (B) and a variant of 60/61 s. `verify.py` passes.
There is no answer leak before either pause. Intro 7.3 s; question card and chips are up at 7.3 s; 5:30 total; every chapter ≥ 10 s;
title 60 chars; thumb "Race to the Top?" shares no key word with the title and shows no answer.

Math check: hour hand at t/2; minute hand at 6t (t ≤ 30), then 360 − 6t; 360 − 6t < t/2 ⇔ t > 720/13, which leaves 60/13 min.
For the variant: 360 − 6s < s/10 ⇔ s > 3600/61, which leaves 60/61 s. The trap stories are true as spoken: 30 ÷ 11/2 = 60/11; ×2 on one side gives 30/13;
120/13 = 2 × 60/13 (worded "what you'd get if"); 72/13 > 5 and at 12:55 the angles are 30° > 27.5°.

## Fixes

1. **MUST: sol1-meet L4/L5 time pill contradicts traps L9.** At the meeting moment (t = 720/13) the pill reads `12:55` (`timeText` floors)
   and the "=" tag says the two angles are equal. Then traps L9/L10 show the pill `12:55` with "minute hand still farther" (30° > 27½°).
   A kid comparing the two sees the same time with two different verdicts. Fix in `Composition.tsx`
   line 49: `const timeText = (t) => t >= 59.999 ? '1:00' : (Math.abs(t - Math.round(t)) > 0.01 && t > 55 && t < 56) ? 'just after 12:55' : \`12:${pad2(Math.floor(t + 0.0001))}\``.
   Or hide the Meet pill (`end={L4 + 34}`, show it again from `L5 + 100` as `1:00`). Don't show seconds: "23" is never spoken.

2. **MUST: same wording as mirror-hands-after-two (same batch).** sol1-speeds L1 and L2 are word for word the same as mirror-hands-after-two's
   sol1-speeds L1/L2 ("Welcome back! The minute hand turns three hundred sixty degrees an hour. That's six degrees per minute." /
   "The hour hand turns thirty degrees an hour. That's one over two of a degree per minute."). That makes it read as template content.
   Reword ours (screen rows `360° in 60 min`, `6°/min`, `30° in 60 min`, `1/2 °/min` stay):
   - L1: "Welcome back! In sixty minutes, the minute hand sweeps a full turn, three hundred sixty degrees. That's six degrees each minute."
   - L2: "The hour hand only creeps from the twelve to the one: thirty degrees in sixty minutes. That's one over two of a degree each minute."
   Re-run tts for these two lines only.
   (Also similar: traps L3 "Subtracting fits a chase…" against mirror's "That fits a chase. Here the two angles add, so the speeds add too".
   This is NICE: e.g. "A speed difference is for a chase, both hands turning the same way. Here they close in on the twelve from opposite sides, so the speeds add.")

3. **NICE: the "short way" label (asked L1) overlaps the numeral 11** and is half on the rim. In `Asked`, change the label's
   `x: -255, y: -225` to `x: -330, y: -300`, which puts it outside the rim, above-left, clear of the 11.

4. **NICE: the trap E ghost stretch is 9 minutes wide** (`ghost={[[0, 9, …]]}`, traps L7). The story is "a stretch after noon too", so
   the mirror of the real stretch should be 60/13 min wide: use `ghost={[[0, 60 / 13, wd(scene, 6, 'after')]]}` (and move the
   "after noon?" label to `SX(2.3)`).

5. **NICE: trap A (traps L5) stops at `13x = 30`** and never reaches its value, so the kid has to divide in their head. Add a red row `x = \dfrac{30}{13}`
   under `13x = 30` at the line's end (30/13 was spoken on L4), then strike the rows as the brief planned.

6. **NICE: variant-answer L6 has no answer badge.** Only the green `x = 60/61 s` row appears. Add the green badge "60/61 of a second"
   (same style as the sol1-total badge) at `lineEnd`, under the row at y ≈ 420. The chime is already at the line end.

7. **NICE: the sol1-total confetti (x 1600, y 540) covers the new `= 60/13 min` row and the choice chips** right at the reveal. Move it
   to `x={1750} y={300}` or launch it from the badge's right edge, away from the rows.

8. **NICE: question L2 "Today's AMC 8-style clock runs from noon until one in the afternoon."** An "AMC 8-style clock" is odd. Use
   "Today's AMC 8-style puzzle watches a clock from noon until one in the afternoon." (re-run tts for this line).

9. **NICE: the hook opener "Guess first:"** is used by 7 hooks in hooks.txt (ones-to-2025 and ones-side-by-side also start
   "Guess first: how many…"). Option: "Between noon and one, the minute hand wins the race to the twelve for a while. Guess how long!"
   (14 words. It doesn't leak: it doesn't say when the stretch happens or how long it is.) Update hooks.txt to match.

10. **NICE: the clock-hand colors are reversed between sister videos.** hands-opposite-after-four draws minute = green (`C.primary`) and
    hour = violet. This video draws minute = purple and hour = teal. Someone watching both in a row will mix them up. Pick one rule for the
    batch (this video's purple-minute is the brief's choice; mirror-hands-after-two isn't built yet, so tell its builder). Also NICE:
    the floating `6x°` / `6°` labels (sol2, variant-answer) sit at the clock's top corners, far from their wedges. Put them next to the
    wedge's outer edge (e.g. sol2 `6x°` at `x: -170, y: -170`).

## Fixed
1. MUST done: Meet-scene time pill hidden from L4+34 until the 1:00 pill returns at L5+100 (no more 12:55 vs "=" clash).
2. MUST done: sol1-speeds L1/L2 reworded as suggested (also traps L3 reworded); tts check + name_check pass; words.json re-run.
3. done: "short way" label moved to (-330,-300).
4. done: trap E ghost is 60/13 min wide, label moved to SX(2.3).
5. done: row x = 30/13 already existed; now stays on screen 50 frames into L5 (strike too).
6. done: variant-answer already had the green "60/61 of a second" badge at lineEnd (no change needed).
7. done: confetti moved to (1750,300) / (1750,250).
8. done: question L2 reworded.
9. done: hook reworded ("...wins the race to the twelve for a while. Guess how long!"), hooks.txt updated.
10. done: minute = green, hour = violet (batch rule); sol2 / variant-answer 6x / 6 labels moved next to the wedges.
Note: traps L3 caption now wraps to 3 lines (not re-voiced); meta chapters re-copied (0:55, 2:14, 2:55, 3:57, 4:27, 5:07 -> total ~5:2x).
