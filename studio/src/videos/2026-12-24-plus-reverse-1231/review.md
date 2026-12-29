# Review: 2026-12-24-plus-reverse-1231

Solved again by brute force before opening the scenes: 1231 → 8 numbers (269 … 962, choice C), 1453 → 6 (479 … 974). No number ending in 0 reaches either sum, so a reverse with a leading 0 never matters.

1. MUST variant-answer: the board showed 1231 with the last 1 ringed while the voice says "ends in three". Fix: sum 1453.
2. MUST thumb: hook "Mirror Math?" is the sibling's (`…-plus-reverse-by-13`). Fix: a new hook, no word from the title.
3. MUST question: the board's "+" and sum line were hidden behind the question card. Fix: move the board right.
4. MUST asked: the figure (board) was missing. Fix: add it; keep 123 + 321 = 444 on screen.
5. MUST try1: the countdown ring ran under the caption. Fix: ring up, board smaller.
6. MUST board tiles: 1, 2 and 3 dots read as the digits 1 2 3, so the board seemed to say 123 + 321 = 1231. Fix: ★ ● ▲.
7. MUST variant, try2: no question card, only "How many?". Fix: the card with 1453.
8. MUST sol1-middle: "100 short" stayed 0.8 s, "ends in 3" 1.3 s; the dashed 1 ran under the caption. Fix: hold them, move the 1 up.
9. MUST traps: chips and rows touched each other. Fix: taller cards, wider gaps, "100 short" in the last row.
10. MUST sol1-count: "2 ways" chips overlapped, the choice row touched the logo. Fix: wider rows, choices to the right.
11. MUST sol2, variant-answer: "1 is too small", "outer total = 11" and "13 − 9 = 4" were gone in under 2 s. Fix: earlier cue, keep them in the next line.
12. NICE sol1-middle: the hundreds column (11 + 1 = 12) was never shown. Fix: add the row.
13. NICE sol2: "last digit" sat on the row of 1111; the last line left the stage almost empty. Fix: digit rows up, rows stay.
14. NICE carry chip touched the chapter pill; tight "×" and "=" spacing; short strikes. Fix: board down, spacing, longer strikes.

## Fixed

1. sum 1453, the 3 is ringed
2. "Backwards Buddies?"
3. board moved, "+" and line clear of the card
4. board added, 444 stays
5. ring clear of the caption
6. ★ ● ▲ on every board
7. question card with 1453 in both scenes
8. both held about 2 s or more, dashed 1 above the caption
9. cards re-laid, nothing touches
10. rows spaced, choices at the right
11. all three stay 2 s or more
12. 11 + 1 = 12 added (assert in verify.py)
13. digit rows at the top, rows kept to the end
14. done
