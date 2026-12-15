# Review: 2026-12-14-hexagon-wide-corners

Math: re-solved blind. Hexagon: 6 obtuse (3 in a row), 12 right (one side, hypotenuse = long diagonal), 2 equilateral, 6 + 12 + 2 = 20 = C(6,3).
Octagon: per corner 1 (both neighbours, 6 slices = 135°) + 2 (5 slices = 112.5°) = 3, × 8 = 24. verify.py passes. Every trap story is true as spoken
("what you'd get if…"). No answer leak found (no counter/✓ before sol1-count L4, no 24 before variant-answer L6; thumb shows two right triangles and no 6).
Packaging: title 60 chars, thumb "Find the Wide Ones" shares no word with it, chapters all ≥ 10 s, "(Level 5 of 5)", pinned_comment present, 5:18 total.
Hook "Juno" is unique in hooks.txt.

## Fixes

1. **MUST: intro L1 (8.13 s, over the 8 s cap; 14 words).** Replace with (12 words, same claim, no leak):
   `"Juno says six hexagon corners hide twenty triangles. Some have wide angles!"`
   In `Intro` (Composition.tsx ~l.321) the faint P,R,S triangle starts on `wf(scene, 0, 'different')`, which no longer exists:
   change to `wf(scene, 0, 'triangles')`. The `'twenty'` and `'wide'` cues still match. Re-run tts.py, then check that the question
   card + choices are up by about 8 s.

2. **MUST: sol1-slices L4: "the sixty degrees left over" doesn't say left over from what** (180 is never said, yet sol1-count L2
   relies on "over one hundred eighty"). Kid jump. New line (15 words):
   `"A triangle's angles add to one hundred eighty, so sixty is left over: thirty each."`
   On screen: replace row `60° left over` with `180° − 120° = 60°` (one `=`; 180 appears on "one hundred eighty", 60 on "sixty"),
   keep `60° = 30° + 30°` and the two "30°" labels on "thirty each". Update the `wf` phrases for this line.

3. **NICE: sol2 L11, "When to use it" + "Want proof no case is missed" chips** (y 678 / 750) end about y 825, ~25 px above the
   caption box. Shift the whole bins block (bin headers, bins, the 6 / 12 / 2 counts) up 40 px, and put the chips at y 638 and y 710
   (they then end about y 785). Keep size 48.

4. **NICE: sol2 L7, chip "= 90°, not wide"** (Composition.tsx l.640, `y={575}`) sits across the hexagon's lower edges PU and ST.
   Move it to `y={500}` (still centred at x 560): the lower half of the hexagon is empty there and wide enough (x 290–830).

5. **NICE: sol1-rule L3, the "120°" label** (l.483, x 405, y 420) sits right on the edge QU and the PS diagonal, so it reads as
   outside the violet triangle U,P,Q. Move it to x 345, y 400 (centre of the thin triangle, near P); keep `bg`.

## Fixed
1. done: intro L1 reworded (12 words), 'triangles' cue; tts check, name_check, words.json rerun.
2. done: sol1-slices L4 reworded; row now `180° − 120° = 60°` (cues 'eighty' / 'sixty'), second row cue 'left'.
3. done: sol2 bins block shifted up 40 px; chips at y 638 / 710.
4. done: "= 90°, not wide" chip at y 500.
5. done: 120° label at x 345, y 400.
Chapters in meta.json description updated (2:15, 3:32, 3:57, 4:17, 4:57); duration 317.7 s; all sheets read, no FAILED; no text under 48.
