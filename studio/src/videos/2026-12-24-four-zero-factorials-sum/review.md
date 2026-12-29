# Review: 2026-12-24-four-zero-factorials-sum
Answer 110 (C) and variant 185 are right (`verify.py`); every scene's numbers, letters and figures belong to this question. No leftovers from 2026-12-24-factorial-five-zeros, no early answer.

1. MUST sol2:3 (frames 5148-5176). The "+1" blocks fly in an arc and clip the neighbour stack's top corner as they land. Fix: up, across above everything, then straight down.
2. MUST captions. Broken units and mixed numbers ("the fourth / 5, so it belongs", "It's 5 times / 5", "That's 5 / numbers", "1 times / 2 times 3", "brings 2 fives"). Fix: `captions` overrides with no-break spaces; a five that is a factor is written "five".
3. MUST traps:5. "so it must be a multiple of 5", 110 and 115 are up 1.4 s. Fix: keep the picture until "find" in the next line.
4. MUST sol1-grow:3. "the count stays at 4" is up 1.5 s. Fix: keep it until "twenty-five".
5. MUST sol1-fives. "= 2 x 5" and "plenty of twos" are up about 1.5 s. Fix: cue them at "ten is" and "there are plenty"; the coin picture starts at "five".
6. MUST all scenes. One picture fades to nothing before the next one fades in (blank stage). Fix: `Fade` starts its exit at `b`, so they cross-fade.
7. NICE traps:4. The line through "5 times the last" is done only about 0.5 s before the picture leaves. Fix: strike both at "not".
8. NICE sol2:2. The cross at 25, 26, 27 comes late. Fix: cue it at "six".
9. NICE variant-answer:2. "5 numbers" sits 15 px right of its bar's middle. Fix: moved.

## Fixed
1. Three-step path; no two blocks overlap at any half frame (simulated), and frames 5130-5184 looked at.
2. 19 caption overrides in narration.json; timeline.json rebuilt from the same audio, timing unchanged.
3. Kept until "find" (2.4 s).
4. Kept until "twenty-five" (2.3 s).
5. Both cues earlier (2.4 s and 2.7 s).
6. `Fade` cross-fades; all eight picture swaps looked at.
7. Both struck at "not".
8. Cross at "six".
9. Label moved 15 px left.
