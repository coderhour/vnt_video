# Builder brief: 2026-12-25-sixes-while-you-wait

Question `amc_practice_amc10_counting_template:c5-084` (AMC 10, level 4, no figure in the bank).
Prompt (question card, exact wording): A fair six-sided die is rolled until both a \(1\) and a \(2\) have appeared, in either order. What is the expected number of \(6\)s rolled?
Choices A 1/2, B 1, C 3/2, D 2, E 3. Answer **C, 3/2**. Variant (ten-slice spinner, stop after 1, 2, 3, count the 10s): **11/6**.
Core trick: ignore rolls that change nothing, split the wait into two stages, add the average 6s per stage (1/2 + 1). Check: 9 rolls x 1/6.
`verify.py` asserts every number below. 58 lines. Hook pattern: **surprise** (as assigned): a 1 must show up and a 6 may never, yet the averages tie. Sign-off: "Keep that pencil moving!".
Related, not a duplicate: `2026-12-24-roll-one-two-three` and `2026-12-25-lopsided-spinner-abc` count rolls / spins; this one counts a bystander number.
App-first: `"mp4": "pending"`, no mp4 render. Replace the "CHAPTERS" line in `videos/<slug>/meta.json` with the chapter list from `tts.py`.

## Look
- A `Die` with pips: copy or import the one in `studio/src/videos/2026-12-15-seven-vs-six-and-eight/kit.tsx`. Colours everywhere: 1 = green #0cc281, 2 = purple #7b61ff, 6 = amber #f59e0b. Faces 3, 4, 5 = grey; "crossed out" = 30% opacity plus one grey diagonal stroke.
- Faces strip: dice 1 to 6 in a row, size 110, centres x = 300 + 150(k-1), y = 170. Equations on the right panel, x from 1080 to 1860.
- Stage track (from sol1-ignore on): two boxes, "Stage 1: until the first 1 or 2" (x 120 to 920) and "Stage 2: until the other one" (x 1000 to 1800), y 330 to 780 when alone, or shrunk to a header strip. Same width on purpose: never imply the stages last equally long; no length scale until sol2-wait.
- `\dfrac` for all fractions, digits at least 48 px. Stage above y = 860. Narration `captions` are already digit versions.

## Global rules
- Never show 3/2, 1.5, `1/2 + 1` or C highlighted before sol1-add L1. The neutral choice row is fine.
- Never show 9 rolls before sol2-wait L6. Never show 11/6 (or the stage values 1/3, 1/2, 1 for the spinner) in variant / try2.
- Keep "6s" (what we count) amber and "rolls" (all of them) dark grey in every label. The unit is always written: "6s on average" or "rolls on average".
- Example rolls are the fixed data below, never random.

## Scenes (line numbers are 0-based)
**intro** (chapter "The question", at most 8 s). From frame 0: big dice 1, 2, 6 at x = 560, 960, 1360, y = 380, size 240. L0: green check under 1 and 2 ("must show up"), "?" under 6 ("may never show up"). L1: the 2 dims; between 1 and 6 an "=" with "average 1s = average 6s". No value.

**question** (hold 0.5). Full card visible from frame 0 of the scene. L0: a die rolls. L1: 1 and 2 light in the card, plus two empty slots "1" and "2". L2: highlight "expected number of 6s". L3: choices A 1/2, B 1, C 3/2, D 2, E 3, each pulsing as it is read, all neutral. L4: name line, no change.

**asked**. L0: "expected = average over many games". L1: two rows of small dice (size 90, step 120, first centre x = 420). Row 1 at y = 340: **5, 2, 3, 1**, tag "0 sixes". Row 2 at y = 560: **6, 4, 1, 6, 6, 3, 6, 1, 6, 2**, tag "5 sixes" (rows at the words "zero sixes" / "five sixes"). Do not average the two games.

**try1** pause: question card, choices, `<Countdown seconds={5}>`.

**sol1-ignore** (chapter "Solution 1: Two stages"). L0: faces strip; 3, 4, 5 wobble. L1: they get crossed out. L2: 1, 2, 6 slide together, each tagged "1 in 3 of the rolls that matter". L3: stage 1 box, "ends at the first 1 or 2". L4: stage 2 box, "ends at the other one".

**sol1-stage1**. L0: stage 1 box alone, `x = \text{average 6s in stage 1}`. L1: three game cards, centres x = 250, 550, 850, y = 420, with an opening die 1, 2, 6; label "typical games (rolls that matter only)". L2: cards 1 and 2 get "stop: 0 sixes". L3: card 6 gets "1 six" and a loop arrow back to the start of stage 1. L4: card 6 reads `1 + x`. L5: right panel `x + x + x = 0 + 0 + (1 + x)`, then `3x = 1 + x`. L6: `2x = 1`, then `x = \dfrac12` "6s on average".

**sol1-stage2**. L0: stage 2 box; slot 1 filled, slot 2 empty; strip 1, 2, 6 lit and 3, 4, 5 crossed. L1: the 1 is crossed out too. L2: two game cards, opening die 2 and 6. L3: card 2 "stop: 0 more", card 6 `1 + y` with a loop arrow back to the start of stage 2. L4: `y + y = 0 + (1 + y)`, `2y = 1 + y`, `y = 1` "6s on average", one row per phrase. L5: dice 1 and 2 swap places (slot 2 filled, slot 1 empty); y stays.

**sol1-add** (hold 1). L0: both boxes, values `\dfrac12` and `1` in them, no plus sign yet. L1: `\dfrac12 + 1 = \dfrac32`, the result at the spoken "three over two"; Answer badge "C", chime at the END of the line.

**sol2-wait** (chapter "Solution 2: Count the rolls"). Nothing is crossed out here: all six faces are back in full, because every roll counts. L0: strip, "count ALL rolls". L1: 1 and 2 ringed, `\dfrac26 = \dfrac13`. L2: `W = 1 + \dfrac23 W`, "1" tagged "this roll", the second term tagged "start again". L3: `W - \dfrac23 W = 1`, `\dfrac13 W = 1`, `W = 3` "rolls on average". L4: stage 2: only the missing number (show the 2) ringed, the other five grey, "miss: 5/6". L5: same steps with a new letter, `V = 1 + \dfrac56 V`, `\dfrac16 V = 1`, `V = 6` "rolls on average" (V is only on screen; the voice says "the wait"). L6: two bars end to end, to scale, 120 px per roll: 3 rolls x = 420 to 780, 6 rolls x = 780 to 1500, then `3 + 6 = 9` "rolls on average".

**sol2-share** (hold 1). L0: a die in the air, `\dfrac16` chance of a 6. L1: the row 5, 2, 3, 1 rolls out one at a time; the tag "last roll" appears on the 1 only after it lands. L2: "+ 1/6" drops from the die in the air into a counter labelled "6s on average" (counter shows no running total). L3: `9 \times \dfrac16 = \dfrac96 = \dfrac32`, green check, chime. L4: dice 1 and 6 side by side, each `9 \times \dfrac16`, with "=" between them (the intro picture, now explained). L5: pill "Use it when the average number of rolls is quick to find".

**traps** (chapter "Common traps"). One red card per choice, letter and value; earlier cards stay small. L0 **A 1/2**: stage 1 box filled, stage 2 box empty, `\dfrac12 + \;?`. L1 **B 1**: stage 2 filled, stage 1 empty, `? + 1`. L2 **D 2**: `1 + 1 = 2`. L3: under D, stage 1 with TWO enders (1 and 2) against stage 2 with one; the first 1 becomes 1/2. L4 **E 3**: the bar "stage 1: 3 rolls" from sol2-wait, with "rolls" struck and "6s?" beside it.

**variant** (chapter "Your turn: a variant"). Spinner with ten EQUAL slices (36 degrees each, number k centred at 36(k-1) degrees clockwise from the top), radius 290, centre (520, 450). Slices 1, 2 green / purple, 3 blue #3b82f6, 10 amber, 4 to 9 neutral white (do not grey them here: that is the pause hint's job). L1: three empty slots 1, 2, 3; "expected number of 10s?".

**try2** pause: variant card and `<Countdown seconds={5}>`.

**variant-sol** (hold 1). L0: slices 4 to 9 fade; three stage headers. L1: stage 1 with 1, 2, 3, 10: `4x = 1 + x`, `3x = 1`, `x = \dfrac13`. L2: stage 2 `\dfrac12` (two numbers still needed, plus the 10), stage 3 `1` (one still needed, plus the 10). L3: `\dfrac13 + \dfrac12 + 1 = \dfrac{11}{6}`, the result on "eleven over six", chime at the end.

**recap** (chapter "Recap", hold 1.5). L0: strip with 3, 4, 5 crossed out and the two stage boxes. L1: `\dfrac12 + 1 = \dfrac32` "6s on average". L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px, "3, 4, 5" in red): **"Ignore 3, 4, 5?"**. Figure: six dice in two rows of three; 1 green, 2 purple, 6 amber and slightly bigger; 3, 4, 5 grey with a red cross. No 3/2, no choice row.
Title: "Waiting for a 1 and a 2: How Many 6s? | AMC 10 Probability" (58 characters).
Pairs considered:
1. "Waiting for a 1 and a 2: How Many 6s?" + "Ignore 3, 4, 5?" (chosen: the title is the whole puzzle, and the thumb adds a bold move the viewer wants to check)
2. "A 6 May Never Show Up" + "Tied With 1s?" (runner-up: a nice surprise, but the title does not say what the problem is)
3. "Roll a 1 and a 2: Count the 6s" + "Two Stages?"
4. "How Many 6s Before You Stop?" + "Not One Each!"
5. "Sixes on the Way to 1 and 2" + "Zero or Five?"
Searches it should match: "AMC 10 probability expected value dice", "expected number of 6s rolled until 1 and 2".
