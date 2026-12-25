# Build brief: 2026-12-24-single-mode-five-top
AMC 8-style, `amc_practice_amc8_mock_test_template:c3-139` (Level 4). Answer **15** (choice C, index 2): only list 5, 5, 7, 8, 15. Variant answer **24**: 6, 6, 9, 10, 24.
Nearest video (NEAR, layout ideas only): `2026-12-21-all-eights-list` / seat row and balance beam as in `2026-12-24-mode-twelve-only`. `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "Five positive whole numbers have mean \(8\), median \(7\), and a single mode, \(5\). What is the largest the biggest of the five numbers can be?"
Choices, in order: A 12, B 14, C 15, D 16, E 23.

## Shared visual
Five equal seats, seat numbers 1–5 underneath. Median violet `#7b61ff`, mode green `#0cc281`, seat 4 grey, seat 5 (the goal) amber. Clue chips "mean 8", "median 7", "single mode 5".
## Global rules
- No figure, nothing to scale: tiles are ALL the same size (never sized by value), so nothing can be measured.
- One equation per row, numbers >= 48 px, a number appears when it is said. Reveals: one strong beat, chime at line end.
- Traps red `#ef4343`, correct chip green `#21c45d`. Lines are 1-based per scene. Traps marked "what you'd get if" are not from the bank: keep that wording.
## Not on screen early
- Before the pause: 40 in asked L1 and "median 7" on seat 3 in asked L2 are fine; no 5 in a seat, no 17 or 23 as a sum.
- 15 only as chip C until sol1-last L5. Variant: filled seats only in variant-answer; 24 not before its L4. No choices on variant / try2.
## Scenes
- **intro**: five empty seats, a crown on a "5" chip; amber "?" on seat 5.
- **question**: prompt card + chips on L1; L2 mean and median; L3 the mode; L4 the goal; L5 choice chips pulse.
- **asked**: L1 `5 × 8 = 40`; L2 order arrow, seat 3 "median 7"; L3 tally: 5 with the tallest stack, "no ties". **try1**: pause card, prompt + chips.
- **sol1-seats**: L1 7 in seat 3; L2 bracket over seats 1–2; L3 one 5 among singles "tie", then two; L4 5, 5 lock in.
- **sol1-last**: L1 `5 + 5 + 7 = 17`, `40 − 17 = 23`, bracket over seats 4–5; L2 arrow down on seat 4, "7 or more"; L3 ghost 7 in seat 4, "two 7s, two 5s", red "tie";
  L4 8 locks in, `23 − 8 = ?`; L5 15, chip C ✓; L6 full list with ticks.
- **sol2** (balance beam, pivot at 8; bars down = below, up = above): L2 "below = above"; L3 bars 3, 3, 1, `3 + 3 + 1 = 7`; L4 seat 4 sits at or right of the pivot, no bar down;
  L5 seat 4 at 8 exactly, seat 5 bar 7 up (a brief ghost: seat 4 bar grows, seat 5 bar shrinks); L6 `8 + 7 = 15`, beam level; L7 pill "small gaps, no big total".
- **variant / try2**: card, five empty seats, "mean 11", "median 9", "single mode 6".
- **variant-answer**: L1 `5 × 11 = 55`, 6, 6, 9 seated; L2 `6 + 6 + 9 = 21`, `55 − 21 = 34`; L3 ghost 9 "tie", 10 in seat 4, `34 − 10 = ?`; L4 24; L5 list with ticks.
- **recap**: L1 "one big → the others small"; L2 "repeat? check the mode"; L3 `<SignOff text="Catch you next time!" />`.
## Traps
- D 16 (L1–2): 5, 5, 7, 7, 16, two modes. E 23 (L3): seats 4 and 5 together.
- B 14 (L4): 5, 5, 7, 9, 14 is valid. A 12 (L5): 5, 5, 7, 11, 12 is valid. L6: neither is the largest.
## Thumb
Hook **"Who's on Top?"** (red "Top?"). Five empty seats, seat 5 glowing with "?", chips "mean 8", "median 7", "single mode 5". No number in a seat.
