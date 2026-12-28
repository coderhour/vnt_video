# Review

Maths re-solved by brute force: 984 (C), variant 120, 2205 -> 1104, tables 54 / 24 / 324 / 640 all right. `verify.py` passes.

1. MUST sol1-two L3: the "exactly 2 carries" chip covers "no carry out here". Fix: chip to the top of the right panel, where the rule card was.
2. MUST sol2: header pill runs under the chapter pill and into the row below. Fix: big header alone in L0, then the ledger, moved up.
3. MUST sol2: the grey pair totals have no column names and touch each other. Fix: Th H T O above them, thinner chips.
4. MUST traps: card A runs under the chapter pill. Fix: 20 px lower.
5. MUST traps A: 54 + 640 = 694 also counts n = 0 and n = 2025, which the question leaves out (without them it is 692). Fix: say so on the card.
6. MUST traps E: struck "27 | 36" is notation kids don't know. Fix: "36 isn't a multiple of 27".
7. MUST sol1-carry: the red -9 chips touch the digit-total card. Fix: card up.
8. NICE all split equations: "x7", "+144", "=?" had no space after the sign, and the braced 9 sat above its line. Fix: spacing and baseline in PartsRow.
9. NICE sol2: the running subtraction jumped left when 984 came in. Fix: fixed left edge.
10. NICE pause cards had no figure, and S(n) + S(2025 - n) broke over two lines. Fix: small empty board, unbroken sum.
11. NICE recap: carry chips off centre, arrows glued to the words. Fix: centred, spaces kept.
12. NICE traps D didn't show 1104. Fix: added.
13. NICE sol1-case1: the crossed 0 was up for only about a second. Fix: earlier cue.
14. NICE sol1-two, sol1-case1, variant-answer: the red cross hid the digit it crosses out. Fix: cross beside the digit.

## Fixed

1. Chip moved to the top of the right panel; nothing covers "no carry out here".
2. Header is alone on screen in line 0, then the ledger starts under the chapter pill.
3. Th H T O above the pair totals, thinner chips with a gap.
4. Card A starts at y 130, clear of the pill.
5. Card A reads "54 + 640 = 694 (with n = 0, 2025)". The voice doesn't say it.
6. Card E reads "36 isn't a multiple of 27".
7. Digit-total card moved up; the 36 equation moved left, clear of the red text.
8. Spacing and baseline fixed in PartsRow for every split equation.
9. Running subtraction has a fixed left edge.
10. Small empty boards on both pause cards; the sum stays on one line.
11. Recap chips centred, arrows spaced.
12. Card D shows 1104.
13. The 0 now appears with "the hundreds", its cross with "zero".
14. Crosses sit beside the digits.
