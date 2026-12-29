# Review: 2026-12-24-painters-five-hours-less
Solved blind: 1/x + 1/(x+5) = 1/6 gives x² − 7x − 30 = 0, so 10 (C). Variant x² − 17x − 84 = 0, so 21. Both agree.
1. MUST sol2: the bars are off scale (extra = 330 px next to 6 h = 300 px, really 4 h) without a note. Fix: "not drawn to scale".
2. MUST thumb: "6 h together" sat on a wall that is only about 72% painted, but in 6 h the whole wall is done; the tag also covered the wall. Fix: tag above the wall, "whole room: 6 h together", wall clearly in progress.
3. MUST painters and job bars told apart by colour only (intro, thumb, sol1, traps B and D, variant answer). Fix: "fast" / "slow" in every bar and over the painters; neutral A / B on the thumb (the hook asks who is quicker).
4. MUST sol1: "in 6 hours" pill touches the chapter pill and the job bar, "1 room" is struck by its own dashed line, "too slow" / "too fast" cover a fraction. Fix: re-space.
5. MUST trap A: the strike crosses 5 < 6, a true inequality. Fix: "5 h alone beats 6 h together?" + "impossible!", no strike.
6. MUST results gone in under 2 s: "= 36" and "extra = 4 h" (sol2), "too fast" (sol1-eight), "extra = 9 h" (variant-answer). Fix: hold into the next line.
7. MUST checks: 15 and 28 appear with no "where from". Fix: "slower: 10 + 5 = 15", "slower: 21 + 7 = 28".
8. MUST variant / try2: "+7 h" touches its box border. Fix: gap piece 120 -> 140 px (still off scale, verify.py).
9. MUST question / variant cards: marking a phrase made it bolder, so the lines re-wrapped while being read. Fix: constant weight.
10. NICE intro wall and asked L1 bars: off scale without a note from the start. Fix: note added.
11. NICE intro: the violet painter rolled against the amber paint. Fix: each paints from an own side, bare middle.
12. NICE spacing: "6 +4", "12 +9 =?"; sol2 row labels not level with their bars; white on amber hard to read; legend orange on white. Fix all.
13. NICE verify.py did not look at the scenes. Fix: job-bar parts, bar sizes and the wall split are read from Composition.tsx and checked.
14. NICE captions "3 times to think about", "the 2 times" (caption_digits). Left: understandable, narration.json untouched.
## Fixed
1. Note beside the bars from the first piece on.
2. Tag moved and reworded; verify.py asserts the wall is under 80% painted and its split does not read as 10.
3. Names added everywhere, colours kept.
4. Bar lowered, plain "in 6 hours" label, shorter dashed line, stamps moved into free space.
5. Reworded, strike deleted.
6. All four stay at least 2 s.
7. Both sums added on the word "fifteen" / "twenty-eight".
8. Gap piece 140 px in the scene and in verify.py.
9. Same weight before and after the mark.
10. Notes added.
11. Wall redrawn.
12. Done.
13. Asserts added: every painted part = hours shown / that painter's time.
14. Left as is.
