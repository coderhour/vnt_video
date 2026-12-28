# Review: 2026-12-28-self-powers-thousand-end-six

Solved first: 300 (C); variant 24. `verify.py` passes; every number, chip letter and wheel on screen is right.

1. MUST sol1-two-eight L1: "n is a multiple of 4" vanished under 1 s after it was spoken, just as 2, 12, 22, 32 are tested. Fix: keep it through that line.
2. MUST sol1-four L1: the "even!" tag touched the caption. Fix: put it in the empty tally place under column 4.
3. MUST asked: question card touched the chapter pill, "units digit" chip touched the choices and 1000^1000. Fix: re-space.
4. MUST variant-answer L2, L4: the wheels had no step numbers, so "one / three more than a multiple of 4" came from nowhere. Fix: labels 1-4, strip moved up to make room.
5. MUST variant-answer L6: 12 showed before it was spoken; the row vanished at the answer. Fix: 12 on its word, the row stays.
6. MUST wheels: arrowheads were half hidden behind the stations (fully in the recap). Fix: gap computed from station size and radius.
7. MUST traps: the last digits of 12^12 and 22^22 were on screen for about 1 s. Fix: card stays until the next choice's number is spoken.
8. MUST question: card and choices finished fading in after frame 240. Fix: faster entrance.
9. NICE sol1: 18 and 38 crossed in grey, 2 and 22 in red; 992 and 998 never marked. Fix: all red, 992 yes, 998 no.
10. NICE sol1-two-eight L4: 100 / 2 = 50 gone too soon. Fix: stays into the next line.
11. NICE sums: uneven spacing around "+". Fix: binary-operator spacing.
12. NICE board: 1000 was crammed. Fix: lighter weight, looser letters.
13. NICE sol2 L2: big gap above the blocks. Fix: moved up.
14. NICE try1: card almost touched "Pause & try it!". Fix: narrower card.

## Fixed
1. Rule stays on screen until the "+10" line.
2. "even!" sits under column 4, clear of the caption.
3. Card, choices, chip and 1000^1000 re-spaced, no contact.
4. Step numbers 1-4 on both variant wheels; strip at y 160.
5. "240 / 20 =" then "12 blocks" on its word; both rows stay with 24.
6. Arrowheads clear of the stations everywhere; recap wheels bigger.
7. Trap cards A and E stay about 1 s longer; the digit shows from "in" (about 1.5 to 2 s).
8. Card and choices readable at frame 240.
9. All misses red; 992 green, 998 crossed.
10. 100 / 2 = 50 stays into the wheel of 8.
11. Even spacing around every "+"; the sum is 72 px so "=" clears the 300 badge.
12. 1000 fits its cell, lighter weight.
13. Block row moved up.
14. Pause card narrower.
