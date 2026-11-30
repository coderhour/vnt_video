# Review: 2026-11-29-third-lap-average (independent, SKILL §8)

Verdict: **FIXES: 1 MUST, 5 NICE.** The math is correct. There is no answer leak. Every caption fits on 2 lines or fewer.

## What I checked
- **Math.** I re-solved it blind. With a 36 m lap, the budget is 108/6 = 18 s and laps 1 and 2 use 9 + 6 = 15 s. That leaves 3 s, so lap 3 is 12 m/s (D). Per meter: 1/2 − (1/4 + 1/6) = 1/12 s, which also gives 12 m/s.
  - Variant: 12 m laps take 4 s and 3 s, the budget is 9 s, so 2 s are left and the answer is 6 m/s. The speed-average trap gives 5.
  - `verify.py` prints "all checks pass: answer 12 (choice D), variant 6".
  - Every trap story is true as spoken: B gives 6½ s, A gives 3 + 2 + 2 = 7 s, C gives 6⅕ s, E gives 5¾ s (under budget, so the average is above 6). B uses the bank's note. A is worded "what you'd get if…".
- **Leaks.** "Twelve" is first said at sol1-reveal L2. The lap 3 tag, the big 12 m/s and the D ✓ all appear on that word, and the chime plays at the end of the line. Before the pause the screen shows no lengths and no bars, so nothing can act as a ruler. The variant answer 6 does not appear before variant-answer L4. The try2 card shows only the question.
- **Captions.** Every caption is 2 lines or fewer on screen. This includes the long ones the builder asked about: traps L4 (94 chars), traps L8 (92), sol2 L3 (92), variant L1 (90) and recap L2 (90). None needs a split.
- **Packaging.**
  - Intro is 7.0 s; the full question card and the choice row are up by about 7.3 s.
  - The hook ("Pia started her run slow…") is distinct from the others in hooks.txt.
  - The title is 59 chars, puts the hook first, ends "| AMC 8 Average Speed" and has no answer.
  - The thumb "Slow Start. Fix It?" shares no key word with the title, reads at phone size and shows no 12.
  - The description has "(Level 5 of 5)" and 7 chapters; the shortest is the recap at about 18.5 s. The chapter times match the timeline.
  - `pinned_comment` is present, and the run time is 5:30.

## Fixes

1. **MUST: the caption doesn't match the voice.** In `narration.json` `captions`, variant-answer L1: the spoken line says "Choose a lap of twelve meters again…", but the caption override says "Pick a lap of 12 meters again…". Change the override's value to
   `"Choose a lap of 12 meters again. Lap 1 takes 4 seconds, and lap 2 takes 3."`
   This is caption-only, so no TTS is needed.

2. **NICE: in the traps scene, the "where from" of the 12 is never shown.** Traps L3 says "At eight, lap three takes twelve over eight…", but nothing in this scene says the laps are 12 m. The strip's 3 s / 2 s / 6 s budget is carried over from sol1-any-lap without a label, and the 12 m lap is first said in traps L5. Fix in `Traps` in Composition.tsx: add a soft label for the whole scene:
   `<Chip x={1580} y={764} start={0} color={C.muted} soft size={48}>12 m laps</Chip>`
   It goes to the right of the strip, past the "> 1 s" and "average > 6" labels, which end around x ≈ 1545.

3. **NICE: sol1-any-lap L1 skips the working for "three and two seconds".** The segments show 3 s and 2 s, but the divisions are never shown. In `AnyLap`, add these two rows:
   - `12\text{ m} \div 4\text{ m/s} = 3\text{ s}`, starting at `tg[0]`, at (RX, 150)
   - `12\text{ m} \div 6\text{ m/s} = 2\text{ s}`, starting at `tg[1]`, at (RX, 240)

   Then move the existing rows down:
   - `3 × 12 = 36 m` from y 150 to y 330
   - `36 ÷ 6 = 6 s` from y 240 to y 420
   - `12 m in 1 s = 12 m/s` from y 380 to y 530

   All rows stay well above the strip at y 760.

4. **NICE: after the variant reveal, Jade's lap 3 tag still reads "? m/s" in purple.** Pia's tag turns green "12 m/s" at her reveal. For the same payoff, in `VarAnswer` pass these to the Track:
   - `tags={['3 m/s', '4 m/s', f >= w(3, 'six') ? '6 m/s' : '? m/s']}`
   - `lap3Color={f >= w(3, 'six') ? OK : VIO}`

5. **NICE: a stray tick mark on the empty screen.** In sol1-budget L1–L2, before any segment exists, the time strip draws its 0-second tick, a lone grey dash at about (300, 824). In `TimeStrip`, render ticks only when `maxT > 0`:
   `{ticks && maxT > 0 && Array.from(...)}`

6. **NICE: a cramped "÷" after a unit.** `36\text{ m} \div` renders as "36 m÷ 4 m/s" (sol1-budget L3–L4), and "108 m÷ 18 s" (sol1-reveal L3) has the same problem. Add a space: `36\text{ m} \;\div` and `108\text{ m} \;\div`.

## No change needed
- The intro shows the lap tags (4 and 6 m/s) from frame 0, before they are spoken. They are the question's givens on the hook figure, as the skill asks, not a result.
- In variant-answer L5, the red row `(3 + 4 + 5) ÷ 3 = 4` is a true equation, and the struck item is the "5 m/s" chip, as the brief asked. That is fine.

## Fixed
1. done: the variant-answer L1 caption override now says "Choose a lap of 12 meters again…" (timeline rebuilt with tts.py --check, all lines match).
2. done: "12 m laps" chip added to Traps.
3. done: two division rows added to AnyLap, the other rows moved down.
4. done: Jade's lap 3 tag turns green "6 m/s" on the word "six".
5. done: TimeStrip draws ticks only when maxT > 0. The "⊢" budget cap still shows briefly before the budget bar grows (not touched).
6. done: `\;` added before ÷ after the unit (36 m, 108 m).
words.json re-run. No text-size values under 48. Duration is 5:30.
