# Review: 2026-12-01-marble-colors-tie

Verdict: **FIXES 0 MUST + 6 NICE**. Math right (blind re-solve: a tie-free hand has three different counts ≤ 10, so ≤ 27; 28 forces a
tie; variant 10+9+8+7 = 34 → 35). `verify.py` passes. No answer leak: 28 / D✓ appear at "twenty-eight"+6 f, 35 at "thirty-five"+6 f,
chimes at line end; nothing tie-free of 27 or 10/9/8 before sol1-dodge. Question card at 7.5 s, choices at 7.7 s; intro 6.0 s;
duration 4:56; chapters all ≥ 10 s; title 60 chars, hook first, "| AMC 8 Counting"; thumb "Eyes Closed. Match?" shares no key word with
the title, reads at phone size, no answer; description has "(Level 5 of 5)"; pinned_comment present; hook distinct in hooks.txt.

## Fixes

1. **NICE: rule not exactly true for empty colors** (sol1-dodge L2, sol2 L3, variant-answer L1). `asked` L2 says a tie needs both
   colors in her hand, so a hand like 5 red, 0 blue, 0 green has no tie but its counts are not "all different", and two colors that
   both leave 10 behind do not tie. The bound still holds (a hand missing a color has at most 10 + 9 = 19), so no number changes.
   Fix (re-voice one line): sol1-dodge L2 → "With all three colors in her hand, no tie means all three counts are different."
   Leave sol2 L3 and variant-answer L1 as they are once this framing is set.

2. **NICE: sol2 L3 tie badge flashes for ~0.8 s.** `Tie` starts at "tie" (scene frame 495, the line's last word) and ends at L4 (520),
   with a 7-frame fade-out. Fix: `start={wd(scene, 2, 'counts')}` (frame 458) and `end={wd(scene, 3, 'smallest')}` (the same frame the
   hands switch to 10/9/8), so it reads for ~2 s. Keep the ring condition in line with that (`f < wd(scene, 3, 'smallest')`).

3. **NICE: trap headers struck inconsistently.** Only "A 4" gets a `Strike`. Add the same strike for B at `wd(scene, 3, 'but')`
   (`x={bx + 24} y={by + 54}`), C at `wd(scene, 4, 'one')` (`cx + 24, cy + 54`) and E at `wd(scene, 5, 'not')` (`ex + 24, ey + 54`).

4. **NICE: trap E row "28 < 30" sits on the card's bottom border** (card bottom y = 823, row bottom ≈ 815). Move up: "sure ✓" chip
   `y={ey + 105}`, "fewest ✗" chip `y={ey + 175}`, `Parts` `y={ey + 245}`.

5. **NICE: recap L1 card says "then add +1"** (double plus). Change the second part to `'then add 1'` (caption already says "add one").

6. **NICE: trap A has no "where from" for 4.** The line names the other puzzle but never says why it gives 4. Optional re-voice of
   traps L1: "Four is what you'd get from a different classic puzzle: three colors, plus one, means two marbles of the same color."
   (Numbers 3, 1, 4, 2; add a small `3 + 1 = 4` row in card A under the header at `ax + 270, ay + 90`, size 56, timed on "three"/"one"/"four".)

## Fixed
1. done: sol1-dodge L2 re-voiced ("With all three colors in her hand, no tie means all three counts are different."); tts check, name_check, words.json, chapters re-copied.
2. done: sol2 tie badge/ring now from "counts" to "smallest".
3. done: Strikes on B, C, E headers.
4. done: trap E chips/Parts moved up.
5. done: recap "then add 1".
6. skipped: optional re-voice + 3+1=4 row (not cheap).
