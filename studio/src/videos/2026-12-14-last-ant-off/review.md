# Review: 2026-12-14-last-ant-off (Opus, independent)

Verdict: **FIXES 0 MUST + 6 NICE**. Math correct; no answer leak; packaging OK.

Checked: re-solved blind (pass-through: 10→R 110 cm, 70→R 50, 40→L 40, 100→L 100 → max 110 ÷ 2 = 55 s, C);
followed every meeting by hand (7½ s at 25 and 85; 22½ s at 55; drops 20 / 25 / 50 / 55; ant 100 at 115 cm when 40/70
meet, so no extra meeting); variant hats 80 / 40 / 35 / 85 cm → 85 ÷ 5 = 17 s. `verify.py`: ALL CHECKS PASS.
Every trap (A first off, B hat from 100, D whole stick, E cm not s) is true as spoken. No 55 before sol1-middle L6:
the 55 cm meeting is a star with no label/tick, clock goes 7½ → 22½ → 50 → 55 only on the reveal; "22½ + 32½ = ?"
holds until L6. Variant card/try2 show no choices and no 17; "85 ÷ 5 =" on L3, "17 s" on L4. Answer is a time, so the
to-scale stick is no ruler for it. Question card + choices by ~6.5 s, intro 6.1 s, total 4:51. Title 60 chars, no
answer; thumb has no answer; chapters all ≥ 10 s (traps at 205.97 s = 3:25 OK); "(Level 5 of 5)", pinned_comment,
valid JSON. All Composition font sizes ≥ 48. Traps B/D results ("= 50", "= 60") do land on "two" before the line ends.

## Fixes

1. **NICE — sol1-first L8 (builder's "17½" row).** The row `35 ÷ 2 = 17½ s` / `7½ + 17½ = 25` is fine as the
   "where from" of 25, but L6 speaks its 12½ and L8 doesn't. Reword L8 to match L6 (re-TTS one line):
   "The ant from one hundred has thirty-five centimeters to go: seventeen and a half more seconds. It drops at twenty-five."
   If no re-voice, keep the rows as they are (not misleading).
2. **NICE — sol1-first L2 ("gap shrinks 2 + 2 = 4").** Keep the row: it's the only place the kid sees WHY 4. Optional
   re-voice: "Two ants facing each other close their gap by two plus two: four centimeters every second."
3. **NICE — sol1-middle L3–L5, clock vs ant 70.** On L3 the clock reads 50 while ant 70 still sits at the 55 cm star;
   on L4–L5 ant 70 walks 55 → 120 under "t = 50 s" (at t = 50 it should be at 110). Mirror sol1-first L8's pattern:
   in `Sol1Middle` set `clock = '22½'` again from `wf(scene, 3, 'walks')` (when ant 70 starts) until `e5`, so the
   clock and the moving ant agree; the reveal still jumps to 55 green.
4. **NICE — Thumb hook.** "Last One Off?" echoes "Last One Standing?" (2026-11-29-last-number-standing, hooks.txt).
   Use candidate 3's hook **"Who Drops Last?"** (shares no word with the title). Thumb tags at 40 px on the 1280 frame
   are secondary and read OK; leave them.
5. **NICE — near-twin wording (2026-11-18-ants-on-stick).** Three lines are near copies:
   asked L1 (0.94 match "Key facts: every ant has the same speed, and a bump flips both ants around"),
   sol2-walks L6 (0.86), recap L1 (0.82). Suggested:
   - asked L1: "What matters: all four share one speed, and a meeting turns both back."
   - sol2-walks L6: "When does the hat trick work? Equal speeds, bounces, and a question about time."
   - recap L1: "The big idea: equal-speed ants that bounce act like ants that walk straight on."
   (Question lines resemble the twin only because the bank prompts share a template; fine.)
6. **NICE — try1 pause card figure.** The mini stick shows ants + arrows but no start tags/marks. Add the
   10 / 40 / 70 / 100 numbers inside the existing arrow pills (TagPill `tag` at size 48; the mini stick spans
   x ≈ 1390–1865, ants ≈ 115 px apart, so four ~110 px pills fit) and labels 0 / 120 (48 px) under its ends.

No MUST items.

## Fixed
1. done: sol1-first L8 reworded + split (L8 "...seventeen and a half more seconds." / L9 "It drops at twenty-five."); cues re-keyed.
2. done: sol1-first L2 "close their gap by two plus two: four centimeters every second."
3. done: Sol1Middle clock back to 22½ from L4 'walks' until the 55 reveal.
4. done: Thumb hook "Who Drops Last?" (hooks.txt row appended).
5. done: asked L1, sol2-walks L6, recap L1 reworded (cues re-keyed to 'all' / 'act' / 'equal-speed').
6. done in part: try1 card shows 10/40/70/100 in the arrow pills (new Stick `tags="mini"`, alternate pills raised); 0/120 end labels skipped (collide with "Pause & try it!").
Voice check all match, name_check ok, words.json rewritten, chapters re-copied to meta.json, duration 297.0 s (4:57), all sheets re-read.
