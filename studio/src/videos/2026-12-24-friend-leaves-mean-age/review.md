# Review: 2026-12-24-friend-leaves-mean-age
Maths, narration, choices, variant and every on-screen number agree with `verify.py`. The crowd (4 heads, the last fading, then "…" and "?") suggests no count: 4 is no choice and no "others" count.

1. MUST sol1-gap L3: the removed pieces are drawn 2 : 1 beside a blue "12", so a kid can read the ages off as 24 and 12 (they are 17 and 5). Tag "not to scale".
2. MUST traps: each chip was struck about 1 s after its picture changed. Switch both at the line start.
3. MUST traps L3 and L5: the card stood empty for 2-3 s. Show the bars (wrong +1, then true +2) and the seven others from the line start.
4. MUST windows faded to nothing before the next one came in (sol1-gap, traps, variant-answer, recap): a blink. Cross-fade.
5. NICE sol2 L3 / L5: the person turned solid while the text still said "gone". Switch both on "eleven".
6. NICE try1 and sol1-compare: figure and panels ended 2-3 px above the caption. Moved up.
7. NICE question / variant: the "years apart" chip ran past x 1880 while popping. Moved left.
8. NICE traps L5: "7 others" was tight under the card edge. Moved down.
9. NICE thumb: the "…" was cut by the frame edge. Smaller crowd.

## Fixed
1. "not to scale" tag under the bars, up from the word "totals" until the bars leave.
2. Chips A, D, E, C turn red at the start of their line, with the picture.
3. Trap E: bars of 10 from the line start, +1 on "one", +2 on "two". Trap C: the seven others from the line start.
4. `Win` now fades out over the 8 frames after `to`, so neighbours cross-fade (checked on frames at each step edge).
5. Outline to person, and "gone" text to equation, both on "eleven".
6. try1 figure ends at y 810, panels at y 832.
7. Chip 15 px left.
8. Trap C row and label 10-15 px lower.
9. Thumb crowd 270 to 240 px: the whole "…" shows.
