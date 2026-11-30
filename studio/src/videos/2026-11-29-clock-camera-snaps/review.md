# Review: 2026-11-29-clock-camera-snaps (independent, SKILL §8)

Verdict: **FIXES 3 MUST + 6 NICE**. The math is correct. I re-solved it blind and `verify.py` prints "OK: answer 2 variant 1".

Math check (blind): at h:m the minute hand is on tick m and the hour hand is on tick 5h + m/12. When m is whole, the
minute hand sits on a tick, so the hour hand (15 ticks away) must sit on one too. That gives m ∈ {0, 12, 24, 36, 48}.
The offsets past a number are hour +k and minute (12k mod 5), giving +1/+2, +2/+4, +3/+1 and +4/+3. None match, so
m = 0, and 5h ≡ ±15 (mod 60) gives h = 3 or 9, so the answer is 2. Sol 2 is also right: the gap is 180/5.5 = 360/11
min, and 8k/11 is whole only when 11 | k, so the right angles on the dot are 6 h apart (3 AM, 9 AM, 3 PM, 9 PM).
22 per 12 h is right (5 before 3:00, 12 from 3:00 through 9:00, 5 after 9:00). The variant is right: 30 ticks, and
the same offset argument leaves only 6:00, so 1. Every trap story is true as spoken.
Packaging is fine. The intro is 6.6 s. The full card and choices are up at about 7 s. The hook is a real-world setup
that leaks nothing and differs from hooks.txt and the twin. The title is 52 chars, puts the hook first, ends
"| AMC 8 Clock Angles" and has no answer. The description has the hook, the link, a search line ending "(Level 5 of
5)" and chapters matching the timeline (0:54, 2:44, 3:51, 4:35, 4:56, 5:22, each ≥ 20 s). The pinned comment is there.
The video is 5:42. The thumb "Snap Every Minute!" reads at phone size, shows no answer and shares no word with the
title hook.

## Fixes

1. **MUST: intro, `Intro` (Composition.tsx ~l.294): a "22" shows before traps L1.** The scene's last frame is f = 196,
   and `n = Math.floor(f / 9)` reaches 21. For the last ~8 frames before the question card the screen shows
   `shots: 22` and 12:21. 22 is choice D, and the brief forbids it before traps L1. The same step rate also puts the
   hands at 12:16 (88°) exactly as "perfect right angle" and the "90°?" icon land. That reads as "12:16 is a right
   angle". Fix: `const n = Math.floor(f / 14);`. The last frame is then 12:14 with `shots: 15`, and the hands never
   get within 13° of 90° in the intro.

2. **MUST: sol1-offset L2–L5, table header overlaps the purple pill.** The `Box` "Both hands: SAME number of ticks
   past a number" is at y=180 and wraps to 2 lines (bottom ≈ 340). Its bottom border cuts through the top of the
   header labels "minutes / hour hand / minute hand" at y=330 (sheet 5, both top stills). Fix: move the Box to
   `y={140}` (bottom ≈ 300). Leave the header (330) and `ROWY` as they are.

3. **MUST: chapter names copy the same-batch twin `2026-11-29-clock-right-angles`.** Both videos have the chapters
   "Your turn: opposite hands" and "Opposite hands: the answer", the same opposite-hands variant, and the identical
   line "Opposite means one hundred eighty degrees apart." Renaming the chapters needs no re-voice. In narration.json
   (`variant`, `variant-answer`) and in the meta.json description, use **"Your turn: one straight line"** and
   **"Straight line: the answer"** (re-run the tts.py chapter output, or edit those two description lines by hand
   with the same timestamps 4:35 / 4:56). On screen, change the scene's chapter pill if it reads the chapter name.

4. **NICE: variant-answer L1, wording copied from the twin.** Re-voice it as "A straight line is a half turn: one
   hundred eighty degrees. That's thirty ticks, or exactly six numbers." Captions and rows stay the same (180, 30,
   6). Also asked L1 opens with the twin's exact clause "A right angle means the two hands are exactly ninety
   degrees apart". It could become "Right angle: the hands are a quarter turn apart, ninety degrees." The on-screen
   row already says both. Re-voice only if a TTS pass is happening anyway.

5. **NICE: traps L4, the strike on card C misses "= 4" and reads as an underline.** `<Strike x={256} y={555} w={190}>`
   crosses only the lower half of "twice" (sheet 9, bottom-right). Fix: `<Strike x={262} y={540} w={232} …>` so it
   runs through the middle of the whole "twice = 4". Optionally relabel the two greyed morning dots on the C strip
   "3 AM" / "9 AM". Right now they read "3:00" / "9:00" like the PM ones, so the strip looks like it strikes the
   answer times.

6. **NICE: sol2 L6, the "only after eleven gaps" claim has no reason (kid jump).** Gaps 4–10 show unlabeled dots,
   so the kid never sees why 8, 16, 24, … can't come out whole sooner. Re-voice L6 as "Eight times what is a
   multiple of eleven? Only eleven gaps: eighty-eight elevenths, exactly eight minutes." Keep the visuals, and
   briefly pulse each of the 7 unlabeled dots grey "✗" (no numbers) as "only" is said.

7. **NICE: sol1-ticks L1, where does "6 degrees" come from?** The 360 never appears, so "each tick is six degrees"
   is an unexplained number. Smallest fix with no re-voice: none, because shown must equal said. With a re-voice:
   "…one per minute. A full turn is three hundred sixty degrees, so each tick is six." Then show the row
   `360° ÷ 60 = 6°` in place of "1 tick = 6°" (x=1140, y=320, 64 px).

8. **NICE: sol2 L1–L2, the 11° jump.** "6° and ½° per min" goes straight to "gains 11° every 2 min" without the
   difference. Add the on-screen row `6° − ½° = 5½° per min` at y=350 between the two lines (it can be grey, like the
   L4 helper row). Better still, re-voice L2 as "So the minute hand gains five and a half degrees a minute: eleven
   degrees every two minutes."

9. **NICE: thumb, the figure label "90°?" repeats the title's lead token "90°".** The hook words don't overlap, but
   the big orange "90°?" is the same promise as "90° on the Dot". Swap the label for the dashed corner alone (drop
   the text), or use "?" only.

Checked and fine:
- No answer leaks. The ✓ on B and the "2" badge come only on "Two!". The variant's 1 and 6:00 come only on L4. The
  L3 caption stops at "that happens".
- Every pause card shows the question with no hint.
- The asked-scene sweep to 4:20 never lands on 3:00.
- Every caption is ≤ 2 lines. Nothing sits below y ≈ 860 except captions. All text is ≥ 48 px.
- Trap stories are worded "what you'd get if…".
- The twin uses different methods (catch-up pairing, degree count) and different visuals (no tick table, no
  elevenths timeline), and its hook and sign-off differ.

## Fixed
1. done: Intro step rate /14 (last frame 12:14, shots 15; no 22, hands never near 90).
2. done: sol1-offset Box moved to y=140; no overlap with table header.
3. done: chapters renamed "Your turn: one straight line" / "Straight line: the answer"; meta.json description chapters re-timed (0:54, 2:47, 3:58, 4:42, 5:03, 5:30).
4. done: variant-answer L1 re-voiced ("A straight line is a half turn..."); asked L1 re-voiced ("Right angle: the hands are a quarter turn apart, ninety degrees."), EqSplit reordered to match.
5. done: traps C strike now y=552 w=232 through "twice = 4"; morning dots labelled 3 AM / 9 AM.
6. done: sol2 L6 re-voiced ("Eight times what is a multiple of eleven? Only eleven gaps..."); grey ✗ pulses on dots 4-10.
7. done: sol1-ticks L1 re-voiced (360 degrees); row now "360° ÷ 60 = 6°".
8. done: sol2 L2 re-voiced (5 and a half degrees a minute); row "6° − ½° = 5½° per min" added, rows below shifted down.
9. done: thumb figure label changed from "90°?" to "?" (thumb poster.jpg not re-rendered; re-run `... thumb` stills if wanted).
Voice check: 3 known clock-time transcriber mismatches accepted. Duration 5:49.5.
