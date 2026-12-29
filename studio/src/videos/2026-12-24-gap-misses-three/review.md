# Review: 2026-12-24-gap-misses-three
verify.py passes (300, 150). Every tile, equation, chip letter, trap and the variant on screen match this question. No early answer. Fixes 1, 2, 4 and 6 of the sibling's review don't recur; its short-label fault does (item 2).

1. MUST sol2 chapter pill: "one from each group" is the sibling's wording; with three groups it says to pick three numbers. Fix: "pick from two groups" (narration, script.md, meta chapters).
2. MUST sol2:0: "one from each of two groups" and the two rings show for 1.3 s. Fix: hold them until line 3 starts.
3. MUST sol2:1 caption: "one of the 3" mixes words and digits. Fix: "1 of the 3".
4. MUST captions asked:2 "9 and / 2", groups:4 "jumps / of 3", traps:6 "other / 29", variant-answer:2 "cut in / half" break inside a maths phrase. Fix: no-break spaces.
5. MUST all:2: the tiles "9 2 = 2 9" can be read as 92 = 29. Fix: "same as" between the pairs.
6. NICE groups:3: "3 groups of 10" shows a second before it is spoken. Fix: start on "three groups".
7. NICE groups:4: the last +3 arrowhead runs under the ring of 14. Fix: raise and flatten the arrows.
8. NICE asked:2: the second pair is complete for only 1.7 s. Fix: both tiles on "two".
9. NICE centring: question figure 12 px and pause figure and choices 30 to 60 px off the card's middle; "= 300 pairs" row 12 px, "= 150 pairs" row 45 px to the right. Fix: centre them.
10. NICE variant-answer: "4 × 10" starts 8 px left of the fractions above. Fix: align.

## Fixed
1. Chapter is "Solution 2: pick from two groups" in narration.json, script.md and meta.json; times unchanged.
2. Label and rings hold until just before line 3 (about 6 s).
3. Caption reads "Leave out 1 of the 3".
4. No-break spaces added; all four captions still fit 2 lines.
5. "same as" stands between the pairs; the 870/2 row moved right to make room.
6. Label starts on "three groups" and stays about 2.4 s.
7. Arrows raised and flattened, heads redrawn; they stop above the ring.
8. Both tiles land on "two" (about 2.2 s).
9. Question figure, pause figure and choices, and both answer rows centred.
10. "4 × 10" lines up with the fractions.
