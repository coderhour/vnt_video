# Review: 2026-12-24-full-day-of-divisors

Maths, choices, figures and variant match the question; verify.py passes; no leftovers from the thirty-divisor twin or the sixteen-divisor parent; no early leak of 360 or 960.

1. MUST traps:2 (C): "too big: 480 > 360" is up 2 s before the voice says it, and the words end the line, so a later cue would leave it under 1 s. Fix: say "too big" first, tag on the words.
2. MUST traps:3 (D): "too big: 504 > 360" is up before the reason (a 7 where a 5 would do). Fix: tag together with the 5 tile, about 2 s on screen.
3. MUST sol1-compare:2: badge A is up 1.8 s. Fix: hold 1 -> 1.3.
4. MUST asked:0: the last chip (6) is up 1.6 s. Fix: hold 0.5 -> 0.9.
5. MUST sol1-shapes:1-2: the boxes vanish for 8 frames at every regrouping (blink). Fix: cut straight to the new boxes; only the first one fades in.
6. NICE traps:1: "24 divisors ✓" stays while the 7 tile is gone and the tiles read 2 2 3 5. Fix: hide it at "trade", back at "still".
7. NICE captions sol1-recipe:1 and sol2:1 mix words and digits ("zero, one or 2", "One and 360. 2 and 180"). Fix: caption overrides.

## Fixed
1. traps:2 now says "is too big. It's the smallest number of shape six times two times two." (re-voiced, voice check OK); tag on "too big", shape tag below it on "shape".
2. D's tag comes in with the 5 tile at "it uses" and stays until the next line (2 s).
3. hold 1.3: badge A up 2.1 s.
4. hold 0.9: chip 6 up 2 s.
5. Boxes cut straight to the next grouping; checked two consecutive frames at the first step.
6. "24 divisors ✓" fades out at "trade", returns at "still".
7. Both captions now use digits throughout.
Chapters in meta.json re-copied; brief.md updated.
