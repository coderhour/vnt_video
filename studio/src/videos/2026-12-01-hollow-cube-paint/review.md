# Review: 2026-12-01-hollow-cube-paint

Verdict: **FIXES 3 MUST + 6 NICE**. The math is correct. I re-solved it blind and got 72: 8 corner cubes × 3, plus 12 edge
cubes × (2 outside + 2 facing a hole). The variant is also correct: 8 × 3 + 24 × 4 = 120. `verify.py` prints `main 72 variant 120 OK`.
Every trap story is true as spoken (A, C and E follow the bank's choice_notes; A-outside-only and B are worded "what you'd get if").
Nothing leaks the answer: 72 first shows on sol1-total L3, L2 shows `24 + 48 =` with no result, and 120 first shows on
variant-answer L5. Off-scale does not apply (no ruler lengths). The faces on each net are correct: the "×" faces are an opposite pair,
and the purple hole faces are opposite the green outside faces. Timing: intro 6.1 s, question card and choices up at 6.1 s,
total 4:59, every chapter ≥ 18 s. Every caption is ≤ 2 lines, nothing is drawn below y ≈ 845, and on-screen text is ≥ 48 px.

## Fixes

1. **MUST: thumb hook clashes with another video.** `Thumb` hook "Pull It Apart!" is almost the same as
   2026-11-29-painted-cube-staircase's "Pull It Apart?", which is also a painted-cube video on the same channel. Change it to
   **"Every Last Square?"**. That shares no key word with the title (Paint / Hollow / Faces), gives no answer, names no method,
   and is 3 words. Update the hooks.txt row and brief.md to match.

2. **MUST: asked L1 has a dashed "empty" circle drawn on a cube that is there** (`Asked`, `<circle cx={mx} cy={my}>` at (430, 420)).
   In this isometric view, the hidden center cell lands on the same spot as the front-top corner cube. The circle therefore sits
   on that cube's top vertex and reads as "this corner cube is missing" right before the pause. Remove the circle. The chip
   "empty inside too" already carries the idea. If a marker is wanted, put a small separate inset at x ≈ 1500, y ≈ 300: a
   3×3×3 outline with the middle cell dashed.

3. **MUST: the finger points up from below the hole and covers the front corner column** (`Finger` in asked L2, sol1-edge L3 and
   recap L2). The SVG draws the tip at the top and the 170 px body hanging downward. In asked L2 the tip sits at the top hole
   (430, 293), but the body covers the front-top corner cube and the front vertical edge, so it looks like it is poking that
   cube. This is the moment that defines "touched", the key idea. Flip the finger so it comes down from above: draw the tip
   at the bottom (`transform="rotate(180 30 95)"` on the path and ellipse) and set `top: y - 170 + 20 - (1 - p) * from`.
   The body then sits above the hole and the tip ends in it. Apply the same change in all 3 places.

4. **NICE: hook phrase repeats within the batch.** Two other videos use "…before I do" (2026-12-01-decagon-star-tips,
   2026-11-29-grandma-candy-table). New intro line: **"Shout your number now: how many tiny squares end up painted?"**
   (guess-first, 11 words, no size claim, no method). Update the caption, script.md, and the hooks.txt row.

5. **NICE: sign-off is nearly a copy of 2026-11-29-cube-crossed-holes** ("Stack some sugar cubes … count the faces. Happy
   building!"). "Happy building!" is also used by 2026-12-01-two-corner-pieces. Recap L3: **"Build this frame from sugar
   cubes, then poke a finger through every hole. Paint on!"** with `SignOff text="Paint on!"`.

6. **NICE: sol1-total L1 is a tangle.** Seven dashed purple ghost cubes plus 6 arrows sit on top of the 20 grey exploded
   cubes, and you can't pick out the center cube. During this line, fade the 20 real cubes to opacity 0.25, then restore them
   on L2.

7. **NICE: the trap B strike reads backwards.** `Strike x={cx0(1)+30} y={565}` crosses only "nothing", so the card reads
   "~~nothing~~ removed?". Move it to cross the `6 × 9 = 54` row (y ≈ 500), or drop it, since the card is already red.

8. **NICE: the trap C strike appears, then disappears.** `Strike … start={wd(scene,3,'instead')} end={wd(scene,4,'borders')}`
   crosses out "3 per edge cube?" on L4 and removes the line on L5, just as "2 holes, not 1" proves it wrong. Change to
   `start={wd(scene,4,'borders')}` with no `end`, so the strike lands on the reason and stays.

9. **NICE: query test, plain "x".** Parents type "3x3x3 cube painted faces". The title and description only use "3×3×3". Add
   "3x3x3" once to description line 3: "AMC 8 practice problem on a painted 3x3x3 cube and counting faces in 3D, …".

Checked and fine: title is 54 chars, leads with the hook, ends "| AMC 8 Counting" and gives no answer. Description follows §7,
including "(Level 5 of 5)" and 7 chapters (each ≥ 10 s). pinned_comment is present. The thumb reads at phone size and shows
no answer or choice row. `"mp4": "pending"` is correct.

## Fixed
1. done: thumb hook "Every Last Square?" (Composition, brief.md, hooks.txt row).
2. done: dashed circle removed from asked L1.
3. done: Finger flipped (tip down, comes from above) in all 3 places; checked on stills.
4. done: intro line "Shout your number now: ..." (narration, script.md, brief.md, hooks.txt).
5. done: recap L3 "Build this frame from sugar cubes, then poke a finger through every hole. Paint on!", SignOff "Paint on!".
6. done: sol1-total L1 real cubes fade to 0.25, restored on L2.
7. done: trap B strike moved to the 6 x 9 = 54 row.
8. done: trap C strike now starts at 'borders' and stays.
9. done: "3x3x3" added to description line 3.
Also: chapter "Edge frame: the answer" now 4:10 in meta.json; total 299.1 s; words.json rerun; no text sizes under 48.
