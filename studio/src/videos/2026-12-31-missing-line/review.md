# Review: 2026-12-31-missing-line

Checked: verify.py, challenge_verify.py, every coordinate recomputed by hand from the brief, every line still at 0.93 and 0.5, 88 burst frames around the reveals, a still every 20 frames
for static stretches, the poster, words.json cues. The maths is right; circles touch each other and the line at one point; every right-angle mark sits on a true right angle.

1. MUST · ex1 3–8: a bare "9" stood beside the upper part of the radius only, next to the "5": it read as 9 = 5. Fix: a dimension bar over the whole radius.
2. MUST · signals 1: "60° angle" was on the card about 4 s before "sixty". Fix: key it to the word.
3. MUST · ex2-solve 4, 9 and ex3-solve 4–7: purple laid over green came out blue (blue = the length or area we want), and the two matching triangles had two colours. Fix: green gives way to purple.
4. MUST · ex3-solve 1–2: "AF" and "E" were in the text before F and E were named. Fix: key them to "at F" / "at E".
5. MUST · ex1 2–6: "?" and "A B" under the line touched the two-line caption. Fix: move up, "?" and "12" at 50 px.
6. NICE · demo 4: "equal diagonals" came 1 s before "equal". Fix: key it.
7. NICE · ex1 4: the touching point was hidden under the center line. Fix: draw it on top.
8. NICE · ex1 7: nothing moved on "Its longest side is thirteen". Fix: the 13 side pulses.
9. NICE · ex2-solve 7–10: stacked fractions nearly touched; the reference triangle's "2" was close to 6√3. Fix: more room.
10. NICE · ex3-solve 8–9: "s  + x= 11" spaced unevenly, the strike ran into "=". Fix: new columns.
11. NICE · ex3-solve 5: two identical rows "small + between = 90°". Fix: add "angle EAF" / "angle BAD".
12. NICE · intro 3: the pencil overlapped the title. Fix: figure 35 px lower.
13. NICE · traps 3: the better line was on screen for about half a second. Fix: start it on "try".
14. NICE · tips 0, 2: center dot under the radii; two pencils on top of each other. Fix: dot on top, one pencil.
15. NICE · caption, signals 0: "Draw the radius to it" is unclear (the voice says "to that spot"). Listed below, not applied (needs tts.py).

Caption edit proposed (spoken line -> caption), for the orchestrator:
- signals 0 -> "Signal 1: a circle touched by a point or a line. Draw the radius to that spot, or join two centers."

Seen and left: ex3-solve 0 shows a dashed green ghost of the square on "Could a square be almost there?", one line before the lines are drawn. It is the thing being asked, and it fades before the height is dropped.
The challenge card (lib/Challenge.tsx) stands still for about 7 s: shared, not changed.

## Fixed
1. The 9 is a bar from the center to A.
2. "60° angle" appears on "sixty".
3. Tip CDE and triangles ABE, ADF are the same clean purple.
4. "AF" and "E" appear when they are named.
5. Labels under the line clear the caption.
6. "equal diagonals" appears on "equal".
7. The touching point sits on the center line.
8. The longest side pulses on its words.
9. Rows spread out, reference triangle 40 px further right.
10. Columns re-spaced; the strike ends before "=".
11. The two 90° rows name their angle.
12. The pencil clears the title.
13. The new line starts on "try" and stays about 1 s.
14. Center dot on top; one pencil in tip 3.
15. Not applied: caption edit above.
