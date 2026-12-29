# Review
Blind solve: 10 h (C), variant 16 h; both agree. All four trap stories recomputed, correct.

1. MUST, all tank scenes: pipes pour but the water level never moves. Fix: level computed from the open pipes, their rates and the time.
2. MUST, traps L1: "pipe A alone" with A and B both running into a tank that stays empty. Fix: only A runs (5 h, empty to full), B shut; then A shut.
3. MUST, sol2 L6: "60 L at 6 L an hour" over a tank already 2/5 full. Fix: starts empty, B alone fills it in 10 h, A shut.
4. MUST, thumb: water at 1/10, exactly pipe B's hourly rate, in an "empty" tank. Fix: level 0.
5. MUST, variant scenes: 1/4 water on a tank marked in fifths. Fix: quarter marks.
6. MUST, question / asked / pause: choices touch the card, pause pipes overlap the choices. Fix: re-spaced.
7. MUST, traps L4: 3/5 and 2/5 labels collide, the strike lies on the fraction bar. Fix: taller tank, slanted red strike on a dark 2/5.
8. MUST, results shown under 2 s: 6 L/h, 10 hours (sol2), 10 -> 10 hours, 2 L/h (trap E). Fix: held into the next line.
9. NICE, sol1-answer L1: near-empty stage with a white sliver for about 4 s. Fix: A + B bar from the start, cut on "take pipe A away".
10. NICE, "60 L" squeezed between the streams. Fix: "Tank: 60 L" under the tank.
11. NICE, traps: choice 6 struck only at the last word. Fix: struck on "only three fifths".
12. NICE, shut pipe: white letter on grey is hard to read. Fix: dark letter.
13. NICE, variant-answer L3: 3/4 bracket stays while an empty tank is discussed, the answer box shows for under 1 s. Fix: tank empties and the box appears on "An empty tank".

## Fixed
1. `run()` drives every level; verify.py checks the end level of all 20 jobs and that no pipe runs in the question, asked, variant or pause scenes.
2. Done. 3. Done. 4. Done. 5. Done. 6. Done. 7. Done; choice chip also moved clear of pipe A's letter. 8. Done.
9. Done. 10. Done. 11. Done. 12. Done. 13. Done.
