# Review: 2026-12-24-integers-total-thousand
Maths: `verify.py` OK (2000 = E, variant 600). Every number, chip letter and equation in the scenes matches the question and narration.

1. MUST sol1-small L3: the "4" tile lands on top of the word "negative" for about 25 frames. Fix: the −1 / 1 pair leaves as the 4 lands; `−1 + 1 = 0` stays until "three".
2. MUST sol2 L1-L5: blank tiles with "first … last" never say which list this is, then turn into −999 … 1000 without a word. Fix: "any list that adds up to 1000" under the rows, "any list" beside them, "our list" from the switch.
3. MUST sol2 L6: "our list hits that" shows only a column sum of 1, never the 2000 columns. Fix: at "is one" the product row becomes `2000 columns × 1 = 2000` (999 negatives + zero + 1000 positives, counted in solution 1).
4. MUST recap L2: "count me too!" is up for only 1.8 s. Fix: the zero strip stays until "your own total" is spoken (2.4 s).
5. NICE question L6: the pulse on D lasts 28 frames, but "1999" is spoken for 65. Fix: each pulse lasts as long as its speech segment. Starts match the waveform (0, 52, 98, 159, 241).
6. NICE sol1-why L2: `top number ≤ 1000` is up for about 2 s, fades included. Fix: 8 frames longer.
7. NICE sol2 L7: the space under the rows is empty for a few frames before the tip card. Fix: cross-fade.
8. NICE recap L2: "only the total is left" is still up when the cancelled tiles are lit again. Fix: tiles light at "crosses", as the label fades.

## Fixed
1. Pair ends at "four"; equation ends at "three".
2. Labels added.
3. Row added.
4. Switch moved to "your".
5. Pulses use [start, length].
6. Switch moved 8 frames later.
7. Card starts as the rows fade.
8. Both keyed to "crosses".
