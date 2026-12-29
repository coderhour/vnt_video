# Review
Maths: `verify.py` OK (35 = D, variant 50); every number, label, chip and figure on the line sheets matches the question and the voice.

1. MUST variant-answer:3 — "two, four, six" showed 19, 11 and 6 frames late (offsets 69, 80, 91): words.json puts "two" on the word "four", and the fixed offsets were misread. The spectrogram, and whisper on each cut-out word, give two 50, four 69, six 85, eight 106, twenty 123. Fix: use those five.
2. NICE flat:5 — the row label "3+2+1 = 6" sits on the same line as the panel's "4 + 3 + 2 + 1 = 10" with a 48 px gap, so the two read as one equation. Fix: move the staircase 70 px left in flat / tall / corner (and the ×n counter in corner).
3. NICE asked:2 — "Sticks out: doesn't count" is up only 1.9 s. Fix: show it from "so it doesn't count".
4. NICE variant-answer:4 — the row pill "21" nearly touches the sum "21 + 20 + 9". Fix: move the sums 45 px right.

## Fixed
1. variant-answer:3 cues are now 50, 69, 85, 106, 123 (checked on frames at each word).
2. Staircase moved left in flat / tall / corner, ×n counter with it.
3. The label now starts at "so it doesn't count" (2.4 s).
4. Sums moved to x = 1030.
