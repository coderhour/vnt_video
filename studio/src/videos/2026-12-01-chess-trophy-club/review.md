# Review: 2026-12-01-chess-trophy-club

Verdict: **FIXES 4 MUST + 5 NICE**. Math is correct.

Math (re-solved blind): k players with 6 or more wins each lose at most 3 games. Their C(k,2) inside games each give one of
them a loss, so k(k-1)/2 ≤ 3k, which means k ≤ 7. 7 works (circle, each beats the next 3, plus all 3 others; the 3 others
play a 3-cycle). Variant: 8 games each, at most 2 losses, k(k-1)/2 ≤ 2k, which means k ≤ 5. 5 works. `verify.py` → `OK: answer 7 variant 5`.
Every spoken claim checks out (the "1, 2 or 3 steps apart one way" claim is exactly true for 7; the 28/8 = 3½ argument
holds; the trap stories are worded as "what you'd get if…"). No answer leak in the video: nothing shows 7 before sol1-build L7
or 5 before variant-answer L6. The thumb shows exactly 3 trophies plus "?" tokens and gives nothing away. The title is 52
chars, and its words don't overlap the thumb's. The chapters are each ≥ 10 s. Runtime 5:17. Intro 6.9 s, and the card and
choices are up at 6.9 s. The near-twin (tournament-four-wins) uses different routes and visuals, so no scenes are copied.

## Fixes

1. **MUST: sol1-build L3–L7: the top badge overlaps the chapter pill.** Token 0 of `R7 = RP(7, 600, 470, 240)` sits at
   y = 230, and `badgePts` puts its badge straight above it at y ≈ 130 (box ≈ 94–166). The chapter pill covers about y 50–110,
   x 60–700, so the "3 W · 3 L" and "3 + 3 = 6" badges cut into the pill. Fix: in `badgePts`, special-case the top token
   (|ux| < 0.1 and uy < 0) and place its badge beside the token: `{x: p.x + 175, y: p.y}`. Re-check that it clears the
   neighbouring token at R7[1] (it should sit between them, about x 775, y 230; if it collides, use `{x: p.x - 175, y: p.y}`).
   The same overlap (badge just touching the pill) happens in **variant-answer L4–L7** with `BADGE5`. Apply the same
   special case there.

2. **MUST: traps L3–L4: "forty-five games" is never derived.** The video counts 28 and 21 inside games, but 45 (all games)
   appears for the first time in the traps with no "where from". Fix: split traps L3 into two lines:
   - L3a: "Choice D, eight: ten players play ten times nine, over two, or forty-five games."
     On screen: row `10 \times 9 \div 2 = 45 \text{ games}` (new top row, y 350).
   - L3b: "Split forty-five by six wins: seven and a half. Round that up, and you'd get eight."
     On screen: the existing rows `45 ÷ 6 = 7½` and `7½ → 8` plus "rounded up" (move them down one slot, to y 450 / 560 / 650 and keep them above y 860).
   Both captions are under 100 chars. Then re-run TTS for the changed lines.

3. **MUST: variant-answer L7: "thirty-six games" is not derived.** Fix: reword to two lines:
   - L7a: "Notice: nine players play nine times eight, over two, or thirty-six games."
     On screen: row `9 \times 8 \div 2 = 36 \text{ games}` above the `36 ÷ 6 = 6` row (row at y 780, push `36 ÷ 6 = 6` and its tags to y 850 max, or move both rows up into the empty right panel at x 1050, y 480 / 580).
   - L7b: "Split by six wins, that says six. Only the inside count catches the problem."
   The "too high" and "inside count" tags stay on L7b.

4. **MUST: meta.json description leaks the answer.** "Find out why eight players can never all reach six wins, then
   watch a circle of players make it work." This rules out 8 and points straight at 7 for anyone who opens the
   description before watching. Replace it with: "Count the games inside a group to find the limit, then watch a
   circle of players make it work."

5. **NICE: sol1-build L1: the "× n" stepping counter is too fast.** `step0 = wf(scene,0,'going')` = frame 149, and the
   steps come every 5 frames (149 → 177, out of a 195-frame line). The whole "slide to each token" happens in under 1 s, after
   the voice has moved on, and the counter flickers through 5 and 6. Fix: start at `wf(scene,0,'next')` (f 121) and step
   every 10 frames: `t(s) = s === 0 ? wf(scene,0,'next') : wf(scene,0,'next') + s * 10`. The counter then reaches × 7 at
   about f 181.

6. **NICE: traps L5: 54 has no "where from".** Reword: "Choice E, nine, needs nine times six, fifty-four wins. Way more
   than forty-five!" On screen: `9 \times 6 = 54 \text{ wins}`, then `only 45 games` in red (two rows).

7. **NICE: the hook wording echoes 2026-11-29-marble-gift-ratio** ("How many marbles, at most?"). Reword the intro:
   "At Zainab's chess club, six wins earn a trophy. How many trophies can she hand out?" (15 words. Check that the intro
   still ends ≤ 8 s, and update the hooks.txt row.)

8. **NICE: sol1-build L4–L7: the arrows to the grey triangle cut through the right-side ring.** The faint arrows from
   tokens 5 and 6 cross the trophy of the token at about (790, 400) and run under the "3 + 3 = 6" badge at about (985, 635).
   Fix: move `GT` right by 100 px (`{1350,400}, {1550,400}, {1450,570}`). The "1 W" chips move with it and still end
   before x 1880. This also clears the reveal badge at x 1740: check that the badge and the chips don't collide, and if
   they do, move the badge to (1780, 620).

9. **NICE: try1 (pause card): the top token of the small ring touches the bottom of the question card** (card bottom ≈ y 410,
   top token centre ≈ y 420). Move the pause-card ring down 40 px.

## Fixed
1. done: top-token badge (sol1-build, variant-answer) moved inside the ring below its token (beside-token spot collided with the neighbours' badges).
2. done: traps split into 6 lines, "10 x 9 / 2 = 45 games" row added, rows re-slotted; reworded "Divide forty-five by six: seven and a half." (TTS misheard "wins").
3. done: variant-answer L7 split in two; "9 x 8 / 2 = 36 games" row added; "5" badge/confetti raised to y 400/300 to make room; L7b reworded "Divide thirty-six by six, and it says six."
4. done: meta.json description replaced, chapters re-copied.
5. done: step counter starts at 'next', every 10 frames.
6. done: E line reworded, rows "9 x 6 = 54 wins" / "only 45 games".
7. done: intro reworded ("...How many trophies can she hand out?", 6.1 s), hooks.txt updated.
8. done: GT moved right 100 px; no collisions with badge/chips.
9. done: pause-card ring moved down 40 px.
