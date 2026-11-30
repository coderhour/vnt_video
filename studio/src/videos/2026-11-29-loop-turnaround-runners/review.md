# Review: 2026-11-29-loop-turnaround-runners (built, 5:27)

Verdict: **FIXES 2 MUST + 7 NICE**. No math error.

## What I checked
- **Math, solved blind:** chase 200/2 = 100 s (both at 100 m). Head-on 400/8 = 50 s, so 150 s (at 250 m). Full-lap chase
  400/2 = 200 s, so 350 s (at 50 m). Head-on 50 s, so 400 s (at 200 m). The next one is at 600 > 540, so the answer is **4**.
  `verify.py` passes ("answer 4 variant 5"). Variant: 75, 125, 275, 325, 475, then 525 > 480, so **5**. Trap stories:
  C (5, counting 600) is true. A (no turns: 100, 300, 500) is true. D (a 200 m gap every chase: 100, 150, 250, 300, 400, 450) gives 6, true.
  E is not quite true as spoken (item 1).
- **Mid-leg runner animation** (renders at frames 26/61/97 intro, 2387/2453 chase, 3233 head-on, 3668/3699/3902
  chase2): every in-between position matches true relative speeds. In the chase legs the counters match the
  dots (e.g. Ann 220 m and Ben 130 m put them at 220 and 330 m). Both runners use one shared easing, so no leg shows a false
  crossing or meeting. Ann's direction arrow is right in every leg, and the meeting spots are at 3 o'clock, 7:30, 1:30 and 6 o'clock as the brief says.
- **Trap E / 900:** traps L7 has no axis at all, so there is **no dot at 900** (OK per brief).
- **Leaks:** none. The 4 badge, B✓ and chime come on "Four!" (chime at line end). The choice row in sol1-count is neutral until then.
  The variant shows no answer before try2. Its "5 meetings" chip appears on "Five" and the chime comes at the line end.
- **Packaging:** intro 6.7 s. The full card is up at 6.7 s and the choice row by about 7 s. The title is 60 chars, leads with the hook, ends "| AMC 8 Rate
  Problem" and has no answer. The thumb hook "She Turns Back!" shares no word with the title, reads well at phone size and shows no answer.
  The description has the question hook, the skill-check link, "(Level 5 of 5)" and 7 chapters (all ≥ 10 s, and their times match the timeline).
  `pinned_comment` is present. Hook ("She turns around every time… Guess:") is distinct in hooks.txt.
- **Near-relatives:** two-lifts-pass and two-ferries-river use a time graph plus an "unfold"/"count widths" method, and their
  titles, hooks and thumbs ("Up, Down… Cross?", "Wave Mid-River?") are distinct from this one. **pool-swimmers-meet is the close
  one:** it has "Ana and Ben", speeds 3 and 5 m/s, a loop-track drawing in Solution 2, and nearly the same recap rule ("Head-on passes use the speeds
  added; catch-ups use the speeds subtracted" vs our recap L1). The names and speeds come from the bank (verbatim card), so they can't change.
  Space pool-swimmers-meet and this video far apart when publishing. All four are unpublished. Optional rewording in item 9.

## Fixes

1. **MUST: traps L7 (choice E) is not true as spoken.** With 900 s the meetings are 100, 150, 350, 400, 600, 650,
   850 **and 900**, so "the first 900 seconds" gives 8 (no such choice), and 7 only counts the meetings *before* 900. A kid who checks gets 8.
   New line: `"Choice E: seven. That's the count before nine hundred seconds, if you turned nine minutes into nine hundred, not five hundred forty."`
   Caption: `"Choice E: 7. That's the count before 900 seconds, if you turned 9 minutes into 900, not 540."` (2 lines).
   The screen stays as is (`9 min → 900 s ✗`, `9 × 60 = 540 s ✓`, still no axis and no 900 dot). The `wf(scene, 6, 'nine')` cue
   now first matches "nine hundred" (the first "nine"), so the `9 min →` part and the `900 s` part land together. Use
   `wf(scene, 6, 'nine minutes')` for the first part and `wf(scene, 6, 'nine hundred')` for the 900 part, and keep `'not'` / `'five hundred forty'`.
2. **MUST: variant-answer L4 says "five twenty-five".** SKILL §6 (batch 2) says to write numbers out in full. In a time problem,
   "five twenty-five" also sounds like a clock time (5:25). New line: `"The next one lands at five hundred twenty-five seconds, too late. So the count is <short pause>"`,
   caption `"The next one lands at 525 seconds, too late. So the count is…"`. In `VarAnswer`, change `w(3, 'five twenty-five')` → `w(3, 'five hundred twenty-five')`.
   Re-voice only these two lines, then rerun `--check`.
3. **NICE: sol1-count L1, the 4th "two hundred" has nothing on screen.** "The wait goes 50, 200, 50, 200": only 3 arcs get labels.
   Bring the dashed 400 → 600 arc in on the 4th word: in `Count`, set the 4th `arcs` entry's `at` to `wf(scene, 0, 'two hundred', 0, 0, 1)`
   (keep its "200 s" label). The ghost dot and the "600" label stay on L2, so 600 still isn't shown before it's said (the arc end has no number).
4. **NICE: question L4, Ann's arrow flips back on "Ben keeps running clockwise".** It reads as Ann turning a second time.
   In `Question`, change `dirF = 1 - 2*ease(f, t1, 10) + 2*ease(f, t2, 10)` to flip back at `at(scene, 4)` instead of `t2`,
   and pulse Ben alone on "keeps", for example a purple ring at `P(G_Q, 200, -12)` from `t2` for 26 frames (the `Loop` `halo` prop pulses both dots).
5. **NICE: intro, Ben's label runs over "start".** At about frame 26, Ben passes 12 o'clock and his inner label prints over "start"
   ("sBenrt"). Drop `startLabel` from the intro `<Loop>` (the start tick stays).
6. **NICE: sol1-chase2 L1, the struck "half" is cramped and shows for only about 0.5 s.** It sits between "a FULL lap" (y = cy−26) and Ben's inner
   label at 7:30, and the strike covers most of it. Move the `half` Label to `y={g.cy - 110}` (above "a FULL lap") and the Strike to `y={g.cy - 84}`.
   Change both `end`s to `wf(scene, 1, 'two hundred seconds')` so the tag stays up a moment after "not half."
7. **NICE: traps L4 (choice A), the runners never move.** "Then Ann just laps Ben at 100, 300 and 500 seconds" plays over a static loop.
   Run the no-turn legs: `run(f, 0, 200, [{f0: L4+4, f1: wf(3,'one hundred'), dur:100, da:1}, {f0: wf(3,'one hundred')+6,
   f1: wf(3,'three hundred'), dur:200, da:1}, {f0: wf(3,'three hundred')+6, f1: wf(3,'five hundred'), dur:200, da:1}])` on
   `G_TA`, with a `Burst` at 100 m, 300 m and 100 m on each spoken time (true meeting spots with no turns).
8. **NICE: traps L6 (choice D), the loop's start tick touches the struck "every chase: a 200 m gap?" row** (tick top about y 383, strike about y 360).
   Change `G_T.cy` from 545 to 590. Ann's label then ends at about y 810, still above 860.
9. **NICE: edges and pool-swimmers overlap.**
   (a) asked L2: the `200 = half of 400` row ends at about x 1888, past the 1880 limit. Move all three right-column items
   (`EqSplit` ×2 and the `time limit` Chip) from x 1410 to x 1390.
   (b) Optional, to set this apart from pool-swimmers' recap: recap L1 → `"The big idea: follow the gap. Running the same way, it shrinks by the difference of the speeds. Head-on, by their sum."`
   (keep the two chips). Re-voice only if you're already re-voicing items 1–2.

Not changed / fine as is: the variant 480 s line passes through the 475 dot, which is true to scale and has the labels on separate rows.
The empty trap card in the first ~1.5 s of L7 (before "nine") is fine. All captions are ≤ 2 lines. Numbers are ≥ 48 px. Nothing is drawn below y 860.

## Fixed
1. Done: traps L7 reworded (count before 900 s), caption updated; cues now `wf('nine minutes')` / `wf('nine hundred', 0, 0, 1)` (2nd "nine hundred") for the ✗.
2. Done: VarAnswer L4 "five hundred twenty-five seconds"; cue updated; re-voiced, --check all lines match.
3. Done: dashed 400 -> 600 arc + "200 s" now on the 4th "two hundred" of sol1-count L1.
4. Done: Ann's arrow flips back at line 5 start; Ben alone pulses (purple ring) on "keeps".
5. Done: intro `startLabel` removed.
6. Done: "half" label/strike moved above "a FULL lap", both end at "two hundred seconds" of L2.
7. Done: traps A runs the no-turn legs with bursts at 100/300/500 s (100, 300, 100 m).
8. Done: G_T.cy 545 -> 575 (not 590: Ann's label hit the card edge), card h 650 -> 670.
9. Done: (a) asked right column x 1410 -> 1390; (b) recap L1 reworded ("Running the same way, it shrinks by the difference of the speeds. Head-on, by their sum."), re-voiced. Chapters in meta.json updated (4:07, 4:31, 5:09). Duration 5:31. No text < 48 px.
