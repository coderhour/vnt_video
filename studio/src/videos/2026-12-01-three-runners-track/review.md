# Review: 2026-12-01-three-runners-track

Verdict: FIXES 3 MUST + 6 NICE. The math is right.

Math: I re-solved it blind. Gains over 340 s are 1360 / 1020 / 340 m, giving 3 + 2 + 0 = 5 passes (C). The pass times
90, 120, 180, 240, 270 never coincide. Variant: 1500 / 900 / 600 m on a 400 m loop gives 3 + 2 + 1 = 6, and its pass
times are all different. verify.py passes. Every trap story is true as spoken: ceil gives 1 + 3 + 4 = 8; counting the
start gives 5 + 1 = 6; the 8&4 pair alone gives 3; that pair rounded up gives 4. No answer leaks (the pass animation in
sol1-fast L2 is after the pause and has the right direction: purple comes up behind teal). No off-scale ruler. Runtime is
5:31. The intro is 4.9 s. The card and choices are up by about 7 s. Chapters match the timeline and each is at least 10 s.

## Fixes

1. **MUST: question L4 (Composition.tsx ~l.336/340).** The "first 340 s" chip (x=800) covers the end of the
   "360 m around" chip (x=470, which runs to about x=855), so it reads "360 m aroun". Fix: move the `first 340 s` Chip to
   `x={900}`.

2. **MUST: sol2 L3.** The voice says "Eight gains **three** a second on five", but no 3 is on screen. The 120 s also
   has no "where from" (L1 got `360 ÷ 4 = 90 s`, so this line should get the same treatment). Fix: under the 8&5 chip,
   add a KaTeX row `360 \div 3 = 120\text{ s}` in the same style and size as L1's row, timed to "a pass every". Change
   the chip text to `8 & 5: +3 m/s`. The 360 is the lap length, already on screen from L1–L2.

3. **MUST: chapter wording shared with 2026-11-29-loop-turnaround-runners.** That video uses "Solution 1: follow the
   gap" (word for word the same) and "Your turn: a smaller loop" / "A smaller loop: the answer" (ours: "a bigger loop").
   Its recap is also "follow the gap". cars-meet-on-loop has "Solution 1: follow the meetings". Rename the chapters in
   narration.json and the meta description:
   - "Solution 1: follow the gap" → **"Solution 1: laps gained, pair by pair"**
   - "Your turn: a bigger loop" → **"Your turn: a 400 m track"**
   - "A bigger loop: the answer" → **"400 m track: the answer"**

   No re-voice is needed (chapter names are not spoken). Re-run tts.py only if it regenerates the chapter lines for the
   description. Also update the description's "Then try the variant: three runners on a 400 m loop." → "…on a 400 m track."

4. **NICE: variant-answer L5–L6 (VA).** The `3+2+1 = 6` row (EqSplit y=790, size 72) and the "6 passes" chip (y=780)
   reach about y=885, past the 860 stage line. The caption is short here, so nothing collides yet. Fix: `VR = [110, 316, 522]`,
   EqSplit `y={752}`, Chip `y={740}`, Confetti `y={780}`.

5. **NICE: captions mix words and digits.** Examples: "3 plus 2 plus zero" (sol1-total L1), "one plus 3 plus 4"
   (traps L1), "3 plus 2 plus one" and "One pass" (variant-answer L4–L5). Fix: caption override with digits ("3 plus 2
   plus 0", "1 plus 3 plus 4", "3 plus 2 plus 1", "1 pass"), or fix caption_digits for "zero"/"one". Captions only,
   no re-voice.

6. **NICE: traps L2 / L3.** The brief says to strike the `1 + 3 + 4 = 8` row (8 card, L2) and the `5 + 1 = 6` row
   (6 card, L3). Only the header numbers are struck. Add the red strike on each row at "round down" / "nobody passes".

7. **NICE: trap-card small text.** "1 lap" (8 card) and "the start counts as a pass?" render at about 40–44 px. Raise
   them to 48 px (card width allows it if "the start counts as a pass?" wraps to 2 lines as now).

8. **NICE: thumb looks like the cars-meet-on-loop thumb.** Both have the same layout: hook left, grey ring right,
   speeds stacked in the ring centre. Make ours distinct: drop the centre speed stack and put each speed tag next to
   its own dot (outside the ring), with a small stopwatch icon on "340 s". The hook "Who Laps Whom?" is fine: it shares
   no word with the title, reads at 320 px and shows no answer.

9. **NICE: packaging consistency.** narration.json `title` ("Three Runners, One Loop… AMC 8-Style Level 5") and the
   script.md heading don't match meta.json's title. Set both to the meta title. The hook ("How many times does someone
   get passed…") and the title ("…How Many Passes?") are close to 2026-11-29-two-ferries-river ("How many times will
   you wave…") and 2026-11-29-two-lifts-pass ("How Often Do Two Lifts Pass?"). They are acceptable, but space these three
   apart when publishing.

## Fixed
1. done: "first 340 s" chip moved to x=900.
2. done: sol2 L3 chip now "8 & 5: +3 m/s" plus KaTeX row `360 ÷ 3 = 120 s` beside it (x=660, timed to "a pass").
3. done: chapters renamed in narration.json, meta.json description, script.md.
4. done: VR / EqSplit / Chip / Confetti moved up.
5. done: caption overrides with digits (sol1-total, traps L1 and L3, variant-answer L4-L5).
6. skipped: striking `1+3+4=8` / `5+1=6` would strike a true equation; the wrong-choice header strike stays.
7. done: "1 lap" and "the start counts as a pass?" raised to 52 px (eq and red label below shifted to avoid overlap).
8. done: thumb redrawn: speed tags beside each dot, stopwatch icon with 340 s in the centre.
9. done: narration title and script.md heading set to the meta title.
