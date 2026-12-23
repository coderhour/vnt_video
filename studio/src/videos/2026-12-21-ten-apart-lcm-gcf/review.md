# Review: 2026-12-21-ten-apart-lcm-gcf

Verdict: FIXES 2 MUST + 6 NICE. Math is correct.

Checked: verify.py OK (40 from 15, 25; variant 24 from 10, 14). Re-solved blind: gx, gy coprime gives xy + 1 = 2x + 2y,
then (x − 2)(y − 2) = 3, so x = 3, y = 5, 2g = 10, g = 5. The negative pair gives a negative x or y. All five choice rows in
sol2 are right. Both trap stories are true as spoken: with "twice" dropped, 20 (5, 15) and 30 (10, 20) work, and 3 + 5 = 8.
Variant: (x − 3)(y − 3) = 8 gives (4, 11) or (5, 7). 7g = 4 has no whole-number g, and g = 2 gives 10, 14, 72 = 3 × 24.
No answer leaks: nothing appears before the pause except the "?" lockers, the "10 apart" arc and the unlettered chips. The
lockers are the same size with no scale. The variant card and try2 show no answer.
Packaging: question card and chips are up at 5.9 s, the intro is 5.8 s, the title is 54 chars and ends "| AMC 8 GCF & LCM".
The thumb "Crack the Pair?" shares no word with the title, reads at phone size and shows no answer. Chapters 0:54, 2:51,
3:49, 4:11 and 5:18 match timeline.json, and each is at least 10 s. "(Level 5 of 5)" and pinned_comment are present.
Duration is 5:30. Every result stays on screen at least 2 s: 40 for ~3.2 s and 24 for ~4 s after the chime. I found no stray
shapes before their start frames; scene starts are only the normal 10-frame fade-in.

## Fixes

1. **MUST: sol1-rectangle and variant-answer: the rectangle contradicts x < y.** The x side (bottom) is drawn 820 px and the
   y side (left) 380 px. After the cut, the green leftover shows x − 2 (640) about 3× longer than y − 2 (200). One line later
   the narration says x − 2 = 1 and y − 2 = 3 "since x is smaller", so the picture says the opposite of the step it
   supports. Keep it symbolic, but make it taller than wide:
   - `Rectangle`: `W = 340, H = 420`, `rectCy = 555` (y0 = 345, bottom 765, the x label ends ≈ 845). Keep `n=2, sw=90`
     (E = 180), so the leftover is 160 × 240 (x − 2 < y − 2, not 1 : 3, no grid). Keep `dx={370}, dy={170}`: the top strips
     land at y ≈ 175–355 after row 2 has faded at L3+6. The `y − 2` label at `x0 − 200` and the `2x` label at `x0 + W + 90`
     still fit.
   - `VarAnswer` `RectModel`: `cx={460} cy={590} W={320} H={400}` (y0 = 390, bottom 790), `n=3, sw=55` (leftover
     155 × 235), and `dy={130}` so the top strips stay below the `xy + 1 = 3x + 3y` row (ends ≈ 225).
2. **MUST: sol2 L1: "÷ 2" shows 1.6 s before "halve".** The whole row starts at "take" (frame 89 of the line), and "halve" is
   at 137. Split the row into parts:
   `parts={[[T\`\text{small} = (\text{sum} - 10)\`, wf(scene, 0, 'take')], [T\`\div 2\`, wf(scene, 0, 'halve')]]}`.
3. **NICE: recap: pill 3 "The gap gives g" is never said.** It pops on "factor" but the line only covers steps 1 and 2. Either
   drop pill 3, or re-voice recap L1 as "Pull out the GCF, let the rectangle factor, and the gap gives g." (≤ 12 words,
   start the pill on "gap").
4. **NICE: sol1-answer L4: x = 3 and y = 5 disappear just as "g times five, minus g times three" is said.** Change the
   `<Win from={0} to={L4}>` that holds `x = 3`, `y = 5` and the "share no factor ✓" chip to `to={L5}`. They sit at x 1000–1400,
   y 225–490, clear of the lockers (x ≥ 1447) and the 5g rows (y ≥ 560).
5. **NICE: sol1-setup L4–L5: the `gxy + g = 2gx + 2gy` / `xy + 1 = 2x + 2y` token row sits alone at x = 120**, under the
   lockers, with loose spacing ("x y", "2 x"). Move it to `left: 660` to line up with the rows above (width ≈ 900 at 68 px,
   ends ≈ 1560), and use `SQ.tok = 6`.
6. **NICE: sol1-rectangle L1: the −1 is still flying over the dimmed top row when the line ends.** Start its `Fly` at
   `wf(scene, 0, 'is')` (frame 204) instead of the third "minus" (208), with `dur={20}`, so it lands while "minus one" is said.
7. **NICE: sol2 L1: "big = small + 10" is shown but never said.** It follows from "differ by ten", so it can stay. If you want
   it said, show it with a muted color (`color={C.muted}`) so it reads as a reminder.
8. **NICE (publishing): the hook word "locker" is shared** with `2026-12-21-palindromes-by-nine` ("Pearl's locker…") and
   `2026-12-21-climbing-locker-code` ("…locker code"). The name Walter is unique. The visuals are built on lockers, so keep the
   hook, but don't publish these three on the same day.

Near-twins: the visuals differ (lockers and area model; neither twin uses either). Shared wording is limited to standard lines:
the GCF/LCM definitions, "share no factor bigger than one… g wouldn't be the greatest", and the pause lines. That is
acceptable.

## Fixed
1. done: Rectangle 340x420 (cy 555); VarAnswer 320x400 (cy 590, dy 158 instead of 130 so strips clear the green tile).
2. done: sol2 L1 "÷ 2" split into its own part at 'halve'.
3. done: recap pill 3 dropped (no re-voice).
4. done: x = 3, y = 5 hold to L5; the "share no factor" chip still ends at L4 (it touched the lockers).
5. done: token row at left 660, SQ.tok = 6.
6. done: -1 Fly starts at 'is', dur 20.
7. skipped: "big = small + 10" kept as is (follows from "differ by ten").
8. skipped (publishing note): don't publish with palindromes-by-nine and climbing-locker-code on the same day.
