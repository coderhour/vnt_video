# Review: 2026-12-24-integers-total-forty
Maths right: verify.py passes, 80 (E), variant 60; every tile, bracket, equation and chip matches the question. No early answer, no measurable figure.
Word times: all 46 lines re-transcribed with a second model (whisper small.en) and compared with words.json and the speech segments; cues agree within about 10 frames, no bunched list.

1. MUST variant-answer L2: total "−30" is up 1.3 s and the full arcs about 0.6 s. Fix: counters stay on a lower row until the signs flip, arcs stay until "one zero".
2. MUST sol2 L2: the last "−1" labels are up about 1 s. Fix: step labels stay until "same sum".
3. MUST sol2 L6: tiles jump from first / ? / last to −39…40 with no word on screen, and "= 1" never shows why that hits 80. Fix: label "our list: −39 to 40", a small pulse, and a row "80 columns × 1 = 80".
4. MUST traps L2: "39 + 40 = 79" fades to nothing before "39 + 1 + 40 = 80" (blink). Fix: straight cut.
5. MUST sol1-big L3: total "40" is up 1.8 s. Fix: counters stay until the choices come in.
6. NICE traps L3: "≠" between two 40s reads as "40 ≠ 40". Fix: put it between "what they add to" and "how long the list is".
7. NICE sol2 L1: the first 1.5 s are nearly empty. Fix: both dashed rows from the start, darker.
8. NICE sol1-big L4: "39 negatives" lands 9 frames after its word. Fix: 8 frames earlier.
9. NICE variant-answer L5: the flipped total "30" shows before its word. Fix: cue on "thirty".

## Fixed
1. Counters sit at y 700 until the flip; arcs stay until "one zero".
2. Step labels stay until "same sum"; the last one is up about 2 s.
3. "our list: −39 to 40" label, pulse and "80 columns × 1 = 80" added.
4. One row that switches on "but" (checked on two consecutive frames).
5. Total "40" stays about 2.3 s; the choices come in as it leaves.
6. "≠" moved to the description row.
7. Both dashed rows show from the start (also darker in sol1-small).
8. Bracket and "39" cued 8 frames earlier.
9. "total 30" cued on "thirty".
