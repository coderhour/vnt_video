# Review: 2026-12-01-both-lights-green

Verdict: **FIXES: 2 MUST + 5 NICE**. Math is correct.

- I solved it blind. Loops are 60 and 50, LCM 300. The overlaps in one repeat are [0,20]=20, [60,70]=10, [100,120] vs [120,145]=0 (they only touch), [150,170]=0 (Light 1 is red), [200,205]=5 and [250,265]=15, so 50 per repeat and 2 × 50 = **100 (C)**.
- Variant: loops 40 and 30, LCM 120. The second light's starts land 0, 30, 20 and 10 s into the first light's loop, giving overlaps 15, 5 (spill), 0 (touch) and 10, so 30 per repeat and 3 × 30 = **90**.
- `verify.py` prints "all checks pass: answer 100 variant 90".
- Every trap story is true as spoken: 50 = one repeat; 200 = 20 × 10 if both restarted every minute; 120 = 20 × 6 if they restarted together every 100 s (at t = 100, Light 1 is 40 s in, which is red); 80 = 40 × 2 if you miss 60–70.

Timing: I checked against the current whisper `words.json`. No answer leaks. 100 first shows on "hundred" in sol1-answer L2, and the variant's 90 first shows in variant-answer L6. 50 first shows in sol1-windows L6. Before the pause there are no shared timelines or overlaps. The off-scale bars are the same width (900 px) and nothing on them can serve as a ruler for the answer. The "0" at 120 lands on "zero" (frame 247 of 267). The "every 50 s" tag lands on "fifty".

Packaging:
- Intro is 7.1 s, and the full card plus choices are up at about 7.4 s.
- Duration is 5:44.
- The chapters match the timeline (1:02, 2:32, 3:35, 4:23, 4:52, 5:29) and each is at least 10 s.
- Title is 60 chars, starts with the hook, ends "| AMC 8 LCM Problem" and gives no answer.
- Thumb "Do They Line Up?" shares no word with the title, reads at phone size and shows no answer.
- The description has "(Level 5 of 5)", and `pinned_comment` is present.
- No caption runs over 2 lines.

## Fixes

1. **MUST: batch rename Wren → Odette, and the hook is too close to buses-leave-in-pairs** ("Wren watches three buses…").
   - Where: intro L1 in `narration.json`, `videos/<slug>/script.md` and the hooks.txt row. It is not in meta.json or the thumb.
   - New intro line: `"Odette sees two traffic lights flip green together. Guess: how many seconds are both green?"` (14 words, no size claim, no method).
   - Re-voice only `intro:0` (tts.py), then re-run whisper words for that line. Every intro cue is keyed by phrase: `wd(scene, 0, 'guess')` still matches.

2. **MUST: sol2 L1–L3 (stage A) don't show the spoken times, and the labels read ambiguously.**
   - The problem: L2 says "At fifty seconds … At one hundred, it's forty seconds in", but 100 is never on screen. The dots carry no time labels, only Light 1's positions (50, 40, 30, 20, 10). A kid can read the "50" under dot 2 as the time, and then the "40" under dot 3 as the next time.
   - The first "fifty" (the time) is also unlabelled. The `50` label waits for the second "fifty" (`valAt[1] = w(1,'fifty',1)`).
   - Fix: add a grey time label above each dot: `0 s`, `50 s`, `100 s`, `150 s`, `200 s`, `250 s` at `x = DX(i)`, `y = 262`, size 48, color `MET`. Show each with its dot (`start = dotStart[i]`), as in the brief's "tick marks 0, 50, … 250".
   - Move the `every 50 s` label from (`(DX0+DX1)/2`, 235) to the right of the "Light 2 turns green" chip (x ≈ 620, y ≈ 160) so the two don't collide.
   - Keep the violet "seconds in" values below the dots, and add a small violet heading `Light 1: seconds in` at the left (x ≈ 130, y ≈ 380) in place of "start", or rename "start" to `0 s in`.

3. **NICE: sol1-answer L2, the C chip collapses at the reveal.**
   - The problem: `ChoiceRow` multiplies the scale by `Math.min(1, pop(f, greenAt))`. At `greenAt` the chip shrinks to about 0 (a tiny "C 100 ✓" glyph on the line still) and then pops back, which reads as a glitch on the strong beat.
   - Fix: use `gp = 0.85 + 0.15 * pop(f, greenAt)`, or start the pop from 1 (`1 + 0.15 * (1 - pop)` bump). Same fix for any other reveal that uses this row.

4. **NICE: sol1-windows, the kid count.** Light 2 has six green windows in the strip, but only five overlaps are named. The window at 150–170 passes silently (Light 1 is red from 145 to 180).
   - Fix: at L5 start, show a muted `red` tag under the 150–170 window at (`SX(160)`, 676), size 48, `C.muted`. Narration and the sum row stay as they are, because "red" is a word and not a new number.
   - Better, if a re-voice is acceptable: put "From one fifty to one seventy, light one is red." in its own new line before L5.

5. **NICE: question L4 and variant L2, "both turn/start green at 0", while the icons show different lamps.** The icons cycle at 6× speed, and on those lines Light 2 is red while the caption says both are green.
   - Fix: freeze both icons on green (`lit = 'g'`) from the line's start to "zero" + 30 frames.

6. **NICE: sol2 L5–L7, Light 2's 20 s bar at dock 50 runs to x ≈ 1893** (past the 1880 limit).
   - Fix: clip the bar like `MinuteBar` does (`width: Math.min(BX(s+20), 1880) - BX(s)`), or set `BX0 = 230`.
   - The brief also asked for ghosts left at each dock in L5. Only the moving bar shows. Optional: leave a faint 20 s outline (opacity 0.2) at each passed dock.

7. **NICE: question L5, the pulse highlight colour.** The choice pulses use a teal (`#0cc281`) border and glow, close to the correct-answer green. At the end of the line E (200) is left with a teal outline.
   - Fix: pulse in violet (`VIO`) instead, so no chip looks "marked green" before the pause.

## Fixed
1. Wren -> Odette hook ("Odette sees two traffic lights flip green together. Guess: how many seconds are both green?"): done (narration.json, script.md, brief.md; intro re-voiced, tts check and name_check pass, words.py re-run).
2. sol2 stage A: done (grey "0 s".."250 s" time labels above each dot, "every 50 s" moved right of the chip, "start" renamed "0 s in").
3. ChoiceRow C-chip collapse: done (gp = 0.85 + 0.15 * pop).
4. sol1-windows red tag under 150-170: done (muted "red" at L5 start; narration unchanged).
5. Icons frozen green on question L4 and variant L2: done.
6. sol2 dock-50 bar clip at 1880: done (ghost outlines skipped, optional).
7. Pulse colour teal -> violet: done.
Chapters in meta.json description updated (3:36, 4:24, 4:53). Duration 5:44.5. verify.py passes.
