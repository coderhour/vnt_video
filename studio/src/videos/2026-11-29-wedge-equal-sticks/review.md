# Review: 2026-11-29-wedge-equal-sticks

Reviewer: independent (Opus), 2026-11-29. Stills: every line at 90 % + thumb.

**Math: correct.** Re-solved blind: base angles 12k (exterior angle of triangle O P_k P_(k+1) = 12 + previous base),
need 12k < 90, so k ≤ 7 triangles, so 8 sticks (C). Variant 20°: 20, 40, 60, 80, then 100 fails, so 4 triangles and 5 sticks.
`verify.py` prints `OK: answer 8 (choice C), variant 5`. Sol 2 (top angles 156 … 12, then −12) is right. All four trap
stories are true as spoken (180 ÷ 12 = 15; 7 = triangles; 9 = O + P₁…P₈; 6 = jumps 12→84).
No answer leak before either pause. Pre-pause figure is off-scale (25°, extends to 4 sticks, not a choice), so a
paused-frame measurement can't give the answer. Variant card 35°: 3 sticks, not 5. Packaging: title 45 chars, hook first,
ends "| AMC 8 Geometry", no answer; thumb hook shares no word with the title; chapters match timeline.json
(1:11 / 3:27 / 4:18 / 5:10 / 5:30 / 5:48, each ≥ 10 s); "(Level 5 of 5)" present; pinned_comment present; 6:09.

## Fixes

1. **MUST: near-twin wording (`2026-11-18-rays-18-zigzag`).** These lines copy the twin word for word or follow the
   same template:
   - sol1-first L2 matches the twin's line word for word: "Our tool: when a triangle has two equal sides, its two base angles are equal too."
     → new line: **"Here's the key fact: two equal sides in a triangle mean two equal base angles."**
     (caption same with digits; Composition: `wf(scene, 1, 'our tool')` → `wf(scene, 1, 'key fact')`).
   - sol1-second L3 follows the twin's "Now stand at B on the top ray … Below that line, three angles meet at B". New line:
     **"Next, look along the top ray at P two. Below it sit three angles: twelve, one hundred thirty-two, and the next base angle."**
     (caption: "Next, look along the top ray at P₂. Below it sit 3 angles: 12, 132, and the next base angle." Add it to
     `captions`. Composition: `wf(scene, 2, 'stand')` → `wf(scene, 2, 'look')`.)
   - recap L1 paraphrases the twin's recap ("zigzag of equal sticks … one wedge angle steeper"). New line:
     **"The big idea: with equal sticks, every new base angle adds one more wedge angle."**
     (Composition: `wf(scene, 0, 'each base')` → `wf(scene, 0, 'every new')`; keep the chip text, or change it to
     "new base angle = last one + wedge angle".)
   Re-voice only these 3 lines (tts.py), then regenerate timeline/words and re-check the chapter times in meta.json.
   The visuals are different enough: P-labels, the right-hand ladder, zoom bubble, 96 sketch, and a thumb with its own hook and figure.

2. **MUST: asked L1, tick marks say the sticks differ.** `tk2={tri + 8}` adds a second tick to sticks 1 and 2 while stick
   3 keeps one tick. By the usual convention, that says stick 3 has a different length. Fix: drop `tk2` (keep single
   ticks on all three) and show "equal" by pulsing/colouring the ticks on sticks 1–2 green instead (`tkPulse`-style).

3. **MUST: traps L2 (E), a true equation is struck out.** `<Strike x={110} y={420} …>` crosses out `15 × 12 = 180`,
   which reads as "this is false". It is true; what fails is a base angle of 180. Fix: remove the `Strike`. At
   `m180 + 8`, put a red label at (110, 440), 48 px: **"a 180° base angle: impossible"**. Keep the "base angle" chip
   and the green "each base angle < 90 / (they come in pairs)" lines below it (move them down to y 520 / 590).

4. **MUST: thumb figure.** (a) The dashed ghost stick ends past the end of the upper ray: OP₄ = 2.33 L = 559 px at
   s = 0.8, but the rays are drawn only `g.ray(…, 620)` = 496 px. So the ghost points into empty space. Fix: both rays
   `g.ray(false, 780)` / `g.ray(true, 780)` (624 px, still inside the 700-wide svg). (b) "12°" sits under stick 1,
   with no arc, so it reads as a label on the stick, not the wedge angle. Fix: add a VIO arc at O, r = 110, stroke 8,
   from the lower ray to the upper ray. Move the text to x = O.x + 120, y = O.y − 12 (just inside the wedge mouth, right
   of the arc, above the lower ray), or keep it below and add a short leader line to the arc.

5. **NICE: thumb hook too close to a batch mate.** "When Does It Stop?" vs `2026-11-29-printer-runs-out` "When Does It
   Jam?". Same 4-word frame in the same batch. Use **"How Many Bounces?"** (option 4 in the brief). It shares no word
   with the title.

6. **NICE: sol1-pattern L2 → sol1-stop L5, the answer is on the figure before "Eight sticks!".** Figure B labels P₅…P₈
   from sol1-pattern L2. So "1 + 7 = ▢" waits under a figure that already says P₈. Fix: Sol1Pattern `lab` show only up
   to P₄ (`lab={[0,0,0,0,0,INF,INF,INF,INF]}`) and Sol1Stop `lab` P₅…P₈ from `eight` (sol1-stop L6). Same in
   variant-answer: `lab={[0, 0, c20, c40, INF, INF]}`, so P₄/P₅ appear at `five`. The answer 5 must not show as P₅ during L1–L2.

7. **NICE: sol1-stop L1, 96 is struck before the reason.** `Lad k={7} … strike` strikes 14 frames after "ninety-six",
   but the reason comes in L2. Fix: strike at `sk` (L2 "no triangle"). In `Lad`, pass a separate `strikeAt` prop
   (`strike ? strikeAt : INF`).

8. **NICE: sol1-second L3–L4, zoom bubble.** In the bubble, the segment P₂→P₃ (stick 3, already drawn) is dashed until
   36, as if it were new. Fix: make the bubble's `p3d` line always solid (`strokeDasharray={undefined}`). Stick 4 on the
   main figure stays dashed → solid as now.

9. **NICE: equal-length marks missing after stick 3.** On figure B, sticks 4–8 never get tick marks (`tick={[0,0,0]}`
   everywhere), and the variant figure D shows ticks only on sticks 1–3. All sticks are equal, so tick every stick: Sol1Pattern/Sol1Stop/Sol2
   `tick` for all 8 (new ones at their `st`); VarAnswer for all 5.

10. **NICE: try1 pause card lost the "not drawn to scale" note.** `<Label x={70} y={850} …>{''}</Label>` is empty. This
    is the frame a kid pauses on. Fix: text `not drawn to scale`, 48 px, `C.muted`, at (70, 800) so it stays above 860.

11. **NICE: captions mix digits and words.** question L2 "2 rays … twelve-degree angle", intro "twelve-degree wedge",
    variant L1 "the 2 rays make a twenty-degree angle", sol1-second L3 "three angles", sol1-stop L5 "So one plus 7 is…".
    Add `captions` overrides: "Two rays start at point O, with a 12° angle between them." / "Maya bounces equal sticks
    back and forth inside a 12° wedge. How many can she draw?" / "Your turn! Same rules, but now the two rays make a
    20° angle." / "… So 1 plus 7 is…".

12. **NICE: packaging timing.** The intro scene runs 8.4 s (limit 8), and the choice row appears at 10.9 s (question L2).
    Fix: intro `hold` 0.3 → 0, and in `Question` give `ChoiceRow` `start={0}` (with the card), so card + choices are up at 8.4 s.

13. **NICE: kid test, sol1-pattern L1.** "Every step repeats the same moves, so it climbs by twelve" asks the kid to take
    it on trust. Optional line if re-voicing anyway: **"Each new base angle is the old one plus the twelve at O, so it
    climbs by twelve every time!"** (true: exterior angle of triangle O P_k P_(k+1)).

14. **NICE: sizes.** The ladder "+12" / "−24" / "+20" jump labels are 46 px, and the choice chips are 46 px with 37 px
    letters. Raise to 48 px. The question card is 39 px. That's acceptable for the full prompt, but it's the smallest text.

## Fixed

1. done: 3 lines re-voiced (key fact / "Next, look along the top ray" / recap "The big idea: with equal sticks..."), cues, captions, chapter times updated in meta.json.
2. done: tk2 removed; ticks on sticks 1-2 turn green at "neighbor" instead (all single ticks).
3. done: Strike removed; red "a 180° base angle: impossible" at y 500 (440 overlapped the equation row), green lines moved to 580 / 650.
4. done: thumb rays 780; VIO arc at O; "12°" moved above the upper ray beside the arc.
5. done: hook "Count Every Bounce?" ("How" would share a word with the title "How Far Can...").
6. done: P5-P8 labels held back in Sol1Pattern, shown at "eight" in Sol1Stop; variant P4/P5 at "five".
7. done: 96 / 100 struck at the reason ("no triangle" / hundred + 14) via Lad strikeAt.
8. done: bubble stick 3 always solid.
9. done: ticks on every stick (Zig ticks all n; hidden on the paused figure with INF).
10. done: "not drawn to scale" on the pause card (figure raised 70 px so it fits above 860).
11. done: caption overrides for the 5 listed lines.
12. done: intro hold 0, ChoiceRow start 0 in Question.
13. done, reworded further: "Each new base angle is the old one plus the wedge angle: twelve more!" (the longer line made a 3-line caption).
14. done: jump labels, choice chips and trap chip raised to 48 px (question card left at 39).
Extra: Question L1 reworded "Two rays start at point O and form a twelve-degree angle." (transcriber flagged "degree"). name_check flags only the shared "Hi, I'm Vantee." clip (unchanged).
