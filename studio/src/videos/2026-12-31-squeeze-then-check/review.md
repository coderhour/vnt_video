# Review: 2026-12-31-squeeze-then-check

Leak check first: intro, title card, signals, steps, demo, pause screen and poster never show 60, 30, 10 or 55 as an answer (60 is only choice C). One spoiler inside the solution: item 2.
Maths solved from scratch (demo, ex1, ex2, ex3, traps, tips, both challenges): all right, walls and greyed tiles at the right numbers.

1. MUST, ex2-solve line 7: `3n` appeared 3 s early (cue "three n" matched "n plus three, n squared"), before the equation it comes from. Cue on "so three n".
2. MUST, ex3-solve line 4: only 55 to 60 turned amber and 61 stayed blue, so the rail told where the search ends. 61 waits too.
3. MUST, ex3-solve line 7: the sums 79 and 89 vanished after about 1.2 s. Each spoken sum now stays under its tile (71, 98, 79, 89, then 100).
4. MUST, captions that misread (13, already in `narration.json`, need a caption rebuild):
   - "A power is 1 in 3 cases" reads as odds -> "A power equals 1 in three cases: ..."
   - "over 11. 4 gives" reads as 11.4 -> "n = 3 gives 25/11. n = 4 gives 26/18. No, and no."
   - "Now test. One gives ... 2 gives" -> "n = 1 gives 23/3 ... n = 2 gives 24/6 ..."
   - "And 5 gives exactly one" -> "And n = 5 gives exactly 1."
   - "5n is / 1." -> "5n = 1."
   - "5². 13 gives 289" -> "n = 2 gives 25, which is 5². And n = 13 gives 289, which is 17²."
   - "56: 56, 28 and 14" -> "Test 56: 56 + 28 + 14 = 98."
   - "60: 60, 30 and 20" -> "Test 60: 60 + 30 + 20 = 110."
   - "for 10. 60, 30 and 10" -> "for 10: 60 + 30 + 10 is exactly 100!"
   - "In example 1, 5 made" -> "In example 1, n = 5 made ..., and it worked."
   - "one over a, plus ..." -> "1/a + 1/b + 1/c = 1."
   - "one over a is the biggest piece: at least one third" -> "1/a ...: at least 1/3."
   - "The cube of minus 5 is minus 125" -> "(−5)³ is −125."
5. NICE, demo line 4: 99, 92, 73 were failed a second before "36 is a square". 36 goes green first, then the others fail.
6. NICE, ex1 line 5: the lens stayed on the greyed 6, and the left wall slid across the label n. Lens hides, wall starts right of the label.
7. NICE, all rails: tick and cross badges covered the corner of the digits, the lens touched the badge. Badge smaller and higher, lens higher.
8. NICE, ex3-solve, 59: label said "3 biggest divisors" over 59 + 1. Now "all its divisors".
9. NICE, spacing: signal 3 text near the card edge, x and y not in maths type, `27/27=` touching, `x³ :`, "= 100 again!".

Shared challenge scenes (lib/): steps are right, match the speech and fit. Their choices and steps are smaller than the other scenes; not edited.

## Fixed

1, 2, 3, 5, 6, 7, 8, 9: fixed, all 85 lines re-rendered at the end and at 0.5, plus bursts at the reveals.
4: written to `narration.json`; not in the stills until the orchestrator rebuilds the captions.
