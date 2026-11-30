# Review: 2026-11-29-two-size-corners (independent, 2026-11-30)

Verdict: **FIXES 2 MUST + 7 NICE**. The math is right.

## Checks that passed
- **Math**: solved it blind before reading the files. Turns are 72° (X of them) and 18° (Y). 4X + Y = 20 with X, Y ≥ 1 gives
  X = 1..4 and sides 17, 14, 11, 8, which sum to **50 (B)**. Every case closes as a convex polygon, because no turn reaches 180°.
  `verify.py` passes. Variant: 3X + Y = 12 gives sides 10, 8, 6, which sum to **24**. Correct.
  Trap stories: 75 = 50+20+5, 70 = 50+20, 55 = 50+5, 42 = 17+14+11. All the arithmetic is true. See fix 1 for the 70/55 wording.
- **No answer leak before the pause**: the figure is an open chain cut from the 14-gon (1×108°, 3×162°). It has no lengths and
  no side count, and nothing in it points at 8, 42 or 50. The intro chip, question card and choice row are neutral.
  **About the builder's note on the 4+4 ring**: the ring is in `sol1-turns` L5 (83.8 s). That is AFTER `try1` (45.7–55.3 s), so
  it is not a leak. It does have a truth problem of its own; see fix 2.
- Every number appears on screen when it is spoken (checked frames: the 50 in sol2 L7 lands on "fifty" at +223 f, and the 0 in
  variant-answer L3 lands on "zero").
- **Packaging**:
  - The intro is 7.0 s. The question card and choices are up by 7.8 s.
  - The title is 59 chars, puts the hook first and ends "| AMC 8 Geometry". It does not give the answer.
  - The thumb ("Count the Sides?") shares no word with the title, reads at phone size and shows no answer.
  - The description follows §7: it has "(Level 5 of 5)", and the chapters match the timeline. The shortest chapter is the
    variant at 24 s.
  - The pinned comment is there. The duration is 6:18.5.
  - The hook wording differs from the angles-from-160-down and polygon-angle-ratio hooks.
- **Visual**: every caption fits in 2 lines, nothing sits below y ≈ 860, maths is ≥ 48 px, and no scene is empty.

## Fixes

1. **MUST** — `traps` L3, plus the on-screen notes in Composition.tsx lines ~826/828 ("kept only the 20-gon" / "kept only the
   5-gon"). Spoken: "Seventy is what you'd get if you kept only the twenty-sided shape. Fifty-five, only the five-sided one."
   As spoken, "kept only the twenty-sided shape" means the answer would be 20, not 70. The story is false as heard.
   - Replace L3 with two lines, so each caption stays within 2 lines:
     - "Seventy is what you'd get if you added the twenty-sided shape, but not the five-sided one."
     - "Fifty-five is what you'd get if you added the five-sided one, but not the twenty."
   - New on-screen notes: "added the 20-sided one too" / "added the 5-sided one too" (replaces the "-gon" jargon as well).
   - Move the `wf` anchors to 'twenty sided' / 'five sided' in the new lines, and re-voice them.

2. **MUST** — `sol1-turns` L5, the 360° ring (Composition.tsx ~546–565). The 8 wedges fly out of
   `st = [FP[1],FP[2],FP[3],FP[4]] ×2` with colours VIO/GRN alternating. So wedge 3, a violet **72°** wedge, flies out of FP[3],
   which is a **162°** corner, and so do the other violet wedges from FP[1]..FP[4] after the first. The ring is also the 8-gon's
   (4 big + 4 small), while the shape on screen is a piece of the 14-gon (2 big + 12 small). The voice says "all YOUR turns"
   for this shape, so the picture contradicts it.
   - Fix: on "all your turns", zoom the camera out to the whole `main-14` polygon (FP is its first 6 points).
   - Fly its 14 turn wedges in walk order, each from its own corner: 2 violet 72° and 12 green 18°, which sum to 360.
   - Stagger them by ~4 f, not 7, so it still ends before "three hundred sixty".
   - This also clears the builder's worry: the ring then shows 14 pieces, and 14 is not a choice and not the answer.
   - Fallback if that is too much: keep 8 wedges, but source each wedge from a corner of the same size (violet only from FP[1]),
     or fade them in at the ring with no source point.

3. **NICE** — `intro`: the chip says "Guess a side count!" (Composition.tsx 456), but the voice and caption say "Guess how many
   sides!". Change the chip text to "Guess how many sides!" so the screen matches the voice. This is the builder's last intro
   tweak, not re-rendered.

4. **NICE** — `sol1-list` L3: the list stops at X = 5 with no reason given for not trying 6, 7, …. Add a short reason after
   "so that's out". Add it as its own line, "Any bigger X, and Y goes below zero.", and show "X ≥ 6 → Y < 0" under the
   "no 18° turns" note (x 60, y ≈ 800, 50 px, above y 860).

5. **NICE** — `sol1-turns` L3: the "162°" label touches the green interior arc, and its ° sign sits on the arc. Move that
   corner's label ~30 px further out (left), away from the arc.

6. **NICE** — `sol1-turns` L4: the label "start heading (ghost)" (Composition.tsx 591) reads as jargon. Change it to "where you started facing".

7. **NICE** — `sol2` L3 ("trade four small turns for one big turn"): only the single violet 72° wedge is shown. Show 4 green
   18° wedges sliding together and merging into it, so "four small for one big" is visible. Keep the wedges inside x 1500–1800 and y 150–330.

8. **NICE** — `traps` L1 and L4: the red card is about 80% empty (one formula at the top). Draw the 20-gon and pentagon
   minis from L2 in L1 too, or shrink the card height to ~260 px for L1/L4.

9. **NICE** — `recap` L1 is almost word for word the recap of 2026-10-31-polygon-right-angles ("Walk around a convex shape, and your
   turns always add up to three hundred sixty degrees"). To avoid template-y repetition, use: "The big idea: one trip around a
   convex shape is one full turn, three hundred sixty degrees." Update the on-screen recap line to match.

Not a problem: variant-answer L3 ends on "When X is four, Y would be zero" with no "so that's out". The red strike through the
4 / 0 row shows it, which is enough.

## Fixed
1. done: traps L3 split into two lines ("added the twenty-sided shape, but not the five-sided one" / "added the five-sided one, but not the twenty"); on-screen notes "added the 20-sided / 5-sided one too"; strikes and cues re-keyed to the new line indices.
2. done: sol1-turns L5 ring now zooms out to the whole 14-gon (drawn at the fragment's scale and place); 14 wedges (2 x 72, 12 x 18) fly from their own corners in walk order, 4 f stagger.
3. done: intro chip now "Guess how many sides!".
4. done: new sol1-list line "Any bigger X, and Y goes below zero." with "X >= 6 -> Y < 0" under the "no 18° turns" note (card made taller, note hides when the sum starts); list line indices shifted.
5. done: 162° label in sol1-turns moved 45 px left (new per-corner dx).
6. done: label is now "where you started facing".
7. skipped (already in place): sol2 L3 already draws 4 green 18° wedges that merge into the violet 72° wedge; the stills sample the end of the line, where it has merged. Left as is.
8. done: traps 70, 55 and 42 cards now show mini shapes (20-gon, 5-gon, and the 17/14/11 shapes).
9. done: recap L1 reworded to "The big idea: one trip around a convex shape is one full turn, three hundred sixty degrees."; on-screen recap lines match.
Voice: tts --check all lines match, name_check ok, words.py re-run, meta.json chapters updated. Duration 385.9 s (6:26). No mp4 render.
