# Review: 2026-12-24-six-squares-ends-differ

Maths, choices, traps and variant match the question; verify.py passes; no leftovers from the parent, no leaks.

1. MUST, intro: the scene lasts 9.3 s (limit 8 s): six colors read out one by one. Fix: "Something is wrong with this row of six squares. Can you spot it?", squares pop on their own beat.
2. MUST, sol2 lines 4-6: 6, 10 and 22 in the "doesn't end in red" column appear without a "where from" (arrows only explain the red column). Fix: a working line under the table, e.g. 6 x 2 + 10 = 22.
3. MUST, sol1-climb line 0 and recap line 1: the staircase's last row (six squares) pops as the scene fades, so the climb never finishes. Fix: start the stairs earlier.
4. NICE, traps line 3: the forced green square lands 1 s before the card changes. Fix: land it on "dodges".
5. NICE, variant-answer line 3: "four times as many rows" has no reason on screen. Fix: label "5th square: 4 choices".
6. NICE, sol1-bad and recap: the right edge of the green "good row" outline sits partly under the cover. Fix: smaller padding.
7. NICE, thumb: "Row" is also in the title. Left: the brief fixes this hook, and it is app-only.

## Fixed
1. Intro reworded and re-voiced: 5.9 s, question card and choices up by frame 155; chapters updated in meta.json.
2. Working line under the table for every row (RB, RG; 0 x 2 + 2 = 2; 2 x 2 + 2 = 6; 2 x 2 + 6 = 10; 6 x 2 + 10 = 22), each with its spoken number.
3. Both staircases finish before their scene fades.
4. Green square lands on "dodges"; the two dodged colors glow on "because".
5. "5th square: 4 choices" shows under 4 x 320 until "take away".
6. Outline padding 10 in both scenes.
7. Left as is.
