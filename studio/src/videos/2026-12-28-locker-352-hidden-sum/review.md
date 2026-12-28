# Review: 2026-12-28-locker-352-hidden-sum

Own answer 126 (D) = 96 + 12 + 18; variant 77. Bank agrees, verify.py passes, no wrong maths on screen, no parent or AMC 8 leftovers.

1. MUST sol2 / variant-answer bin 1: the round count chips (7, 5 / 5, 3, 1) overlap each other and the box border. Fix: rows "(1,2) … (1,8) → 7 pairs".
2. MUST sol2 L2: the "pairs" label pops up at "five pairs", alone in an empty area. Fix: drop it, the rows say "pairs".
3. MUST sol2 L3: the two rows of order chips overlap, digit circles touch the top border. Fix: smaller chips, wider rows, taller box.
4. MUST sol2 L9: 126 stays only 1.3 s before the scene changes. Fix: show it earlier and hold it into L10.
5. MUST sol1-first / sol1-middle: chips 110, 101 and 990 cover the bottom of the row above. Fix: respace, 990 next to "9 → 1 way".
6. MUST asked L2: "0 OK" under the last slot only, the voice says the other two places. Fix: under both.
7. MUST traps: choice pills touch the text below, the strike misses the letters and runs past the pill. Fix: smaller pill, strike on it.
8. MUST traps E: both 770 chips mark the first 7. Fix: the second marks the middle 7 (that is why it counts twice).
9. NICE sol1-doubles: a, b, c never introduced, shown too briefly. Fix: "Digits a, b, c: if … then …", from the line's start.
10. NICE sol1-doubles: 707 touches the box border; the "9" chips land before their numbers. Fix: taller box, later chips.
11. NICE sol2 L2 caption "Two pairs with 3 through 7" reads as a count of pairs. Fix: "2 pairs with …" (caption only).
12. NICE sol1-middle L1 caption "zero to 8. 9 ways". Fix: "0 to 8. Nine ways." (caption only).
13. NICE recap slots off centre. Fix: centred.

## Fixed
1. `PairRow` rows in both scenes, sol2 now lists all four rows.
2. Label removed.
3. Chips 48 px on an 84 px pitch, box 20 px taller.
4. 126 now holds about 2.4 s.
5. Rows respaced, 990 moved.
6. Both slots labelled.
7. Pill 48 px, strike follows its width.
8. Second chip marks the middle 7.
9. Sentence reworded and shown for the whole line.
10. Box taller, chips after their lists.
11. Caption changed, audio unchanged.
12. Caption changed, audio unchanged.
13. Centred.
