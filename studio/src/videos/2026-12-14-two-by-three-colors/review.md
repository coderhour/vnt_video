# Review: 2026-12-14-two-by-three-colors (Opus, independent)

Verdict: **FIXES 2 MUST + 6 NICE**. No math errors.

Checked: re-solved blind (columns: 6 × 3 × 3 = 54; top row first: 6 × 5 + 6 × 4 = 54; 2×4 variant 6 × 3³ = 162);
verify.py passes; every trap story is true as spoken (96 = 3 × 2⁵, 72 = 6 × 3 × 4 without the yellow-over-yellow check,
48 = 12 × 4, 36 = 6 × 3 × 2). Bank prompt names no person, so "Walt" is fine; Walt appears in hooks.txt only for this
slug and isn't close to another hook name (nearest are Wolf / Wes / Wynn, all distinct). "Something went wrong!" and the
thumb "Is It 96?" are unique in hooks.txt. 96 is choice E, the trap, and its neighbour is 72, so ruling it out doesn't point
at 54. Thumb shares no word with the title, reads at 0.25 scale, shows no answer. Title is 57 chars. Description and
chapters are fine (every chapter ≥ 15 s, "(Level 5 of 5)"). pinned_comment is present. Duration 4:53. Intro 5.3 s;
question card and choices are up at 6.4 s. No answer leaks: 54 / ✓ C land 2 frames after "Fifty-four" starts, and 162
2 frames after "One hundred sixty-two" starts; nothing before the pauses shows a fit count. Pause cards show the board. No
copied scenes from 2026-10-30-grid-coloring (different method and visuals) or 2026-12-14-treehouse-lock-code (only the
shared pause / "Welcome back" template lines).

## Fixes

1. **MUST, traps L2 (narration + Composition), the 96 trap never says what goes wrong.** "But some squares touch two
   colored neighbors" stops before the reason, and this is the hook's payoff ("Something went wrong!"). New line:
   "Three times two to the fifth is ninety-six. But a square touching two different colors has just one choice."
   (caption "3 times 2 to the fifth is 96. But a square touching 2 different colors has just 1 choice.", about 90 chars,
   2 lines). In `Traps`, change the anchor `tw = wf(scene, 1, 'two colored')` to `wf(scene, 1, 'two different')`, and
   start both `Arrow`s at `wf(scene, 1, 'touching')` instead of `'colored'`. Re-voice traps L2 only, then rerun tts.py's check.
2. **MUST, sol1-first L3 (end of the line and the hold), overlap.** The six mini-columns (`PAIRS6` `MCol`, x 1100…, y 520,
   s 80) slide in over the green "2" label (x 1075, y 468, 72 px) and next to the B/Y swatches, so the first mini-column
   covers the "2". Move the strip down: `y={520}` → `y={640}` (bottom ≈ 808, above 860; nothing else is there).
3. **NICE, intro, the ✗ covers the bubble's last letters.** The red ✗ at `left: 1530` sits over "s!" of "96 colorings!"
   (the bubble ends ≈ x 1590). Use `left: 1640` so it stamps on the bubble's right edge and every letter stays readable.
4. **NICE, traps L5 / L6, flashes.** "= 48" starts at "four" + 10 (≈ 0.5 s before the 48 window fades) and the right shelf's
   "4" tags start at "twelve" + 12 (≈ 0.8 s on screen). "= 36" shows for about 0.5 s in the same way. Start the left "4"
   tags at `wf(scene, 4, 'acted like')` and the right ones at `wf(scene, 4, 'red blue yellow')`. Drop the `= 48` part
   and the `= 36` span: both values are already on the red B / A chips from each line's first word.
5. **NICE, variant-answer L3, detached "= 162".** `<Eq x={1240} y={640} …= 162>` floats about 430 px right of the row
   `6 × 3 × 3 × 3` (which ends ≈ x 810). Use `x={840}`; the badge (centre 1560, 330, radius 120) stays clear.
6. **NICE, sol1-total L2, choice C blinks out.** In `ChoiceRow`, `gp = pop(f, greenAt)` starts at 0, so chip C vanishes
   for a few frames at the reveal (seen at frame 3840). Use
   `const gp = green ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - greenAt) / 14)) : 1;`.
7. **NICE, shown but never said.** sol2 L11's card "Columns: 6 × 3 × 3" and recap L2's `6 × 3 × 3` row are on screen,
   but neither line says them. Change the sol2 card text to "Columns first" and remove the `6 × 3 × 3` Tex from recap L2
   (the "Same count every step, so multiply" text carries it).
8. **NICE, housekeeping (not this video).** hooks.txt still has three older rows for this slug (names Moss ×2 and Jory, lines
   245, 246, 342). Only the Walt row (343) is current. Prune the old rows so later name-clash checks don't count names
   nobody uses.

## Fixed
1. done: traps L2 reworded ("...a square touching two different colors has just one choice."), anchors/arrows moved, re-voiced, words.json rebuilt.
2. done: PAIRS6 strip y 520 -> 640.
3. done: intro ✗ left 1530 -> 1640.
4. done: "4" tags keyed to 'acted like' / 'red blue yellow'; "= 48" and "= 36" removed.
5. done: "= 162" x 1240 -> 840.
6. done: choice C no longer blinks (scale pulse from 1).
7. done: sol2 card now "Columns first"; recap "6 × 3 × 3" Tex removed.
8. skipped: hooks.txt is append-only per the instructions (Walt row is the latest).
Chapters in meta.json updated (4:05 / 4:22 / 4:38); duration 295.0 s. All stills read, no FAILED.
