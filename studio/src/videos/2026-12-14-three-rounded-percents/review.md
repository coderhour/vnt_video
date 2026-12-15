# Review: 2026-12-14-three-rounded-percents (Opus, independent)

Math: re-solved blind. Tacos' window [22.5%, 23.5%) holds no k/n with n ≤ 12 (1/4, 1/5, 2/8, 2/9, 3/12 all miss; 4/12 = 33%);
3/13 = 23.08%, 4/13 = 30.77%, 6/13 = 46.15%, 4 + 3 + 6 = 13. Variant: soccer [20.5%, 21.5%) first hit is 3/14 = 21.43%,
4/14 = 28.57% → 29%, 7/14 = 50%; nothing smaller (1/4, 1/5, 2/9, 2/10, 3/13 = 23.1% miss). `verify.py` passes (13 C, variant 14).
Every trap story is true as spoken (7: 14/29% steps, 10: 20/30%, 26: 8/6/12 fit, 100: 31/23/46 fit). No MATH ERROR.

Packaging OK: intro 6.9 s, card + choices at 6.9 s, title 56 chars, thumb "How Few Kids?" readable, no answer, no shared key
word; description chapters all ≥ 10 s, "(Level 5 of 5)", pinned_comment present. No pre-pause leak (only percent widths
on screen; no class-size ruler). Pacing: 56 lines in 5:20, longest line ≈ 8 s, no dead stretch; fine.

## Fixes

1. **MUST** · variant-answer L3–L5 · `Composition.tsx` lines 655–657: the "1 fan" / "2 fans" / "3 fans" chips at
   `x={700} y={122}` sit on top of the pin fractions (covers the numerator of `1/5` at L3 and of `2/10` at L4).
   Fix: move all three chips to `x={100} y={300}` (below the sport bar, which ends at y ≈ 259; left of the strip's first
   pin at x ≈ 726, so nothing overlaps).

2. **NICE** · near-twin wording (2026-11-16-rounded-41-percent). Visuals are different (strip / step ruler, no table,
   no mediants), but several lines are near-copies. Reword (TTS only these lines):
   - window L1 "Welcome back! Which real percents round to twenty-three?" (twin: "Welcome back! First, which percents round
     to forty-one?") → "Welcome back! What real taco share could show up as twenty-three?"
   - window L2 "Anything from twenty-two and a half, up to just under twenty-three and a half." (twin: "Anything from forty
     and a half percent, up to …") → "At least twenty-two and a half, but less than twenty-three and a half."
   - table L1 "Zero fans means zero percent." (twin: "Zero walkers is zero percent") → drop the sentence, start
     "Start with one taco fan: four students give twenty-five percent. Too high!" and delete the "0 fans → 0%" chip (line 393).
   - recap L1 "The big idea: a rounded percent is a window." (twin: "The big idea: a rounded percent is really a window")
     → "Remember: every rounded percent hides a small window. Test small classes until every share fits."
     (keeps the WINDOW card text valid).

3. **NICE** · table L3 (kid test): after 9 students the script stops trying bigger classes for 2 fans without saying
   why. Change to "Two taco fans: eight students is twenty-five percent again. Nine rounds to twenty-two. Too low, and
   more students only go lower!" (no new numbers).

4. **NICE** · sol2 L2/L3 say "fourteen percent" twice in a row. Cut the repeat: L3 → "Steps land at fourteen, then
   about twenty-nine. Twenty-three gets skipped!" (screen unchanged: 14% tick, `2/7 ≈ 29%`).

5. **NICE** · table L7 · `Composition.tsx` line 417: "fewer students → even higher" starts at `wf(scene, 6, 'way') + 20`,
   so it shows only in the hold, after the line ends. Start it at `wf(scene, 6, 'already')`.

6. **NICE** · recap L2 / `SignOff text`: "See you soon!" is the sign-off of 14 videos in this batch (hooks.txt). Use
   e.g. SignOff text "Catch you next time!" and spoken "… guess the smallest crowd behind it. Catch you next time!"
   (check hooks.txt first; pick any sign-off not used there yet).

## Fixed
1. done: variant "N fans" chips moved to x=100 y=300 (checked on stills, no overlap with pin fractions).
2. done: window L1/L2, table L1 (0-fans chip deleted), recap L1 reworded (window L1 used "Which taco shares could round to twenty-three?" after a transcriber misheard the first wording; recap cues re-keyed to 'every', window cue to 'less').
3. done: table L3 now explains "more students only go lower".
4. done: sol2 L3 reworded, no repeat of fourteen.
5. done: "fewer students → even higher" starts at 'already'.
6. done: sign-off "Keep estimating!" (spoken + SignOff).
Voice check all lines match; words.json rebuilt; chapters in meta.json re-copied (5:05 recap).
