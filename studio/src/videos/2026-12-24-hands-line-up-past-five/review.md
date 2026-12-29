# Review: 2026-12-24-hands-line-up-past-five

Maths recomputed: 150 ÷ 11/2 = 300/11 = 27 3/11 → 5:27 (C); 240 ÷ 11/2 = 480/11 = 43 7/11 → 8:44. `verify.py` passes. Every clock is at its exact angles
(5:25 hour hand 162.5° after the frozen one, 5:26 at 163°, 5:30 at 165°). Before the pause the big clock is only ever at 5:00.

1. **MUST** variant-answer L1: "hour hand at mark 40" is complete for under 1 s. Fix: own place on screen, stays until "four hundred eighty".
2. **MUST** sol2 L3: the result 11/2 degrees is up for 1.6 s. Fix: the gain row stays through the division (which uses it).
3. **MUST** traps L2: "not caught yet" is up for 1.4 s. Fix: show it on "ahead".
4. **MUST** sol1-solve L2: "must gain 25 marks" is up for 1.8 s, and its 25 comes before the word. Fix: 25 on its word, the row stays until "three hundred".
5. **MUST** choice row (sol1-solve): the whole row jumps when C grows its check mark. Fix: equal fixed-width chips wherever C can turn green.
6. **NICE** sol1-solve L5: the big 5:27 box goes after 1.7 s, leaving a hole. Fix: keep it until L7.
7. **NICE** sol1-marks L3: 5 marks per hour → 1/12 has no "where from". Fix: show 5/60 = 1/12.
8. **NICE** minute hand tip touches the 12 (also in the thumb), the 5 and the 9. Fix: length 205 → 194.
9. **NICE** recap: opens on an empty screen, then an empty box. Fix: box and "head start" are there from the first frame.
10. **NICE** the 5:00 / 8:00 chip pops in again at every scene cut. Fix: no entrance by default.
11. **NICE** sol2 L2: the 1/2 nearly touches the 6° row above. Fix: move it down.

## Fixed
1. done (row at y 330, until "four hundred eighty").
2. done (gain row until sol2 L5 "pick").
3. done (cue "ahead").
4. done.
5. done (280 px chips in sol1-solve and traps).
6. done (until L7).
7. done.
8. done (194).
9. done.
10. done.
11. done (y 375).
