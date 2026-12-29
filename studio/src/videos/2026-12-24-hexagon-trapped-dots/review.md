# Review: 2026-12-24-hexagon-trapped-dots
Maths checked: verify.py OK (133 = C, variant 65); rows 9, 11, 11, 13, 15, 15, edge dots 24 (variant 16), Pick's rule and its conditions are right.

1. MUST recap L1: the "+ 1" of the big-idea formula is up for only 26 frames before the scene cuts. Keep title + formula on screen through line 2, cards below.
2. MUST sol1-rows L1: the staircase (complete for ~27 frames), "left per row" (43) and "6 up" (45) are up for under 2 s. Hold them until row 1's edge is named.
3. MUST question L4: the choice chips B, C, D light up about 1 s after their number is spoken (words.json is late). Use the audio's speech segments.
4. NICE sol1-rows L5 (row 3): "eleven" starts at frame 221 of the clip, the tally came at 230; "to 13" came before "thirteen" (187, not 181). Fixed offsets.
5. NICE sol2-pick L3: "= 133" comes about 9 frames after "thirty-three" starts; the chime stays at the line's end.
6. NICE traps L2: "144 - 12 = 132" comes 23 frames after "one hundred forty-four" starts.
7. NICE sol1-total: the dashed middle line is drawn over the 15 dots of row 6. Draw it under them.
8. NICE pause cards: the countdown ring nearly touches the 2-line caption. Move it up 10 px.

## Fixed
1. Title and formula stay up through recap line 2; the two cards sit below them.
2. "4 left" / "6 up" stay 16 frames longer; staircase and "4/6 = 2/3 left per row" stay until "the edge" of row 1.
3. Chip pulses use the segment starts in words.json (`question:3:segs`).
4. Row 3: "to 13" at 187, tally at 221.
5. "= 133" 9 frames earlier, chime unchanged.
6. Trap B equation 23 frames earlier.
7. Middle line drawn under the dots.
8. Countdown 10 px higher on both pause cards.
