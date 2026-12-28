# Review: 2026-12-28-seven-in-a-line-three-drops

Own answer first: Eulerian row 7 = 1, 120, 1191, 2416, 1191, 120, 1, so 2416/5040 = 151/315 (C). Variant 120/5040 = 1/42. `verify.py` passes.

1. MUST sol1-grow L5: the keep/add spots of the line of five were drawn under the line of six (6 at the front), so "keep" sat under rises. Show the line of five with 6 waiting.
2. MUST sol1-table: rows too tight, boxes cut through the digits, "n = 1 1" read as one number. Rebuild the grid with centred cells and "5 people" labels.
3. MUST question: choice C ran to x = 1887 when lit; fractions touched the chip edges. Smaller step and width, taller chips.
4. MUST variant-sol L3: "114 + 6 = 120" and "120/5040" overlapped for 30 frames. End the first when the second starts.
5. MUST asked / pauses: choices missing in asked, figure and the meaning of "drop" missing in both pauses. Add them.
6. MUST sol2-ends: set chips spilled out of their cards, the tip card replaced 151/315 right after it was spoken, 0..5 and counts had no labels. Auto-width chips, keep the result, add a legend.
7. MUST traps: text and tokens on the card borders, cards under the chapter pill, strikes ended before the last letter. New spacing.
8. MUST recap: the hovering 7 crossed the heading and jumped from the end to the front; drops were grey. Start at the front, move the heading, red drops.
9. NICE sol1-table L6: the second 302 lit the wrong cells and had no source. Light 26 (keep) and 66 (add), one caption per sum.
10. NICE sol1-grow: "still 2" shown before it was said; 6 inside a rise stayed only 0.4 s. Re-cue both.
11. NICE sol1-count: "and so on" numbers used fixed frames. Key them to the words.
12. NICE sol2-idea: "how many lines?" pointed at the 7-person box. Move it to the 2 and 3 cards.
13. NICE equations: uneven space around x, + and -. NICE traps L5: "?" becomes "<" when the winner is said.
14. NICE intro is 8.03 s, so the question card starts at frame 241 (target 240).

## Fixed

1-13. Fixed in Composition.tsx, stills looked at again (line ends, mid-lines, single frames).
14. Left: one frame over is not worth a new recording.
