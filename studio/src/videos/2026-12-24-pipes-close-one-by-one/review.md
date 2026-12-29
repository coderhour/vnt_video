# Review: 2026-12-24-pipes-close-one-by-one
Re-solved hour by hour: 12, 22, 30, 36, 40 of 60 pipe-hours at hours 2–10, then 1 per hour, full at 30 (C). Variant: 12, 21, 27 of 32 at hours 3, 6, 9, full at 14.

1. MUST traps, row D: the hour-32 tank had 3 pipes, all open, and filled from 1/2. Six pipes, five shut; level 32/60, then + 30 = 62/60 with the overflow starting only past 60.
2. MUST recap: the tank was half full with all six pipes open and drifted to 0.7. Use the true level at each closing (12, 22, 30, 36, 40), mark the missing third, let the last pipe fill it.
3. MUST question + variant tanks: levels off-scale (question 1/2 at hour 10, true 2/3; variant flat at 0.3 while pipes pour) with no note, and water in the "empty" tank. Start empty, rise, "not drawn to scale".
4. MUST asked / variant bars: last bar reads 12.7 h (nearest choice 10) and 10.2 h, so the answer can't be measured, but the note was pale grey. Dark note.
5. MUST pipes told apart only by position and colour: letters P–U on every tank and bar row (not A–E, the choices).
6. MUST sol1-finish: valves shut again in the first 8 frames though they closed in the scene before. Shut from the start.
7. MUST sol1-finish: choice chips touched the two-line caption. Moved up.
8. MUST sol2: "30 pipe-hours" and "60 − 30 = 30" stayed under 2 s. Held longer.
9. NICE pause tanks: all pipes open at a level only reached after the first closing. Level 0.2.
10. NICE amber text too pale on the light background; trap strikes ran above the numbers; "pipe-hours" far from its 40; "every pipe-hour is the same water" reworded on screen.
11. NICE sol1-unit: empty for the first 4 s. The six-pipe tank shows until the grid.
12. NICE captions break "pipe-/hours" at the hyphen (shared caption component).

## Fixed
1. Done.
2. Done.
3. Done.
4. Done; the 30 px scale stays (55 px / 700 px doesn't fit beside the question card).
5. Done; the thumb stays without letters.
6. Done.
7. Done.
8. Done.
9. Done.
10. Done.
11. Done.
12. Left: it is in the shared library.
verify.py now asserts the levels at every closing, the valve order and timing in sol1-stages, the bar scales and the three notes.
