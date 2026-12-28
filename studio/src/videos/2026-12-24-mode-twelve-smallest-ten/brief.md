# Build brief: 2026-12-24-mode-twelve-smallest-ten
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-660` (level 5). Answer **8** (choice D, index 3): list 8, 8, 9, 9, 12, 12, 12.
Variant (mean 14, median 13, mode 17, smallest as big as possible) answer **11**: list 11, 11, 12, 13, 17, 17, 17.
Parent (TWIN): `2026-12-24-eight-is-the-mode` (six seats, largest number; no recorded voice yet). Same question as an example in `2026-11-24-push-to-extreme`. Lines are 1-based per scene.

Prompt (verbatim): "A list of seven positive whole numbers has mean \(10\) and median \(9\). The number \(12\) appears more often than any other number. What is the greatest possible value of the smallest number in the list?"
Choices, in order: A 5, B 6, C 7, D 8, E 9.

## Shared visual: the seat row
The seven-seat row of `2026-12-14-mode-ten-lists` (small seat numbers 1–7 underneath), numbers changed. 9 in seat 4 violet `#7b61ff`,
twelves green `#0cc281`, other seats grey, SEAT 1 (the one we lift) amber. Clue chips: "mean 10", "median 9", "12 most often".
## Global rules
- Not before sol1-three L5: 8 in a seat, ✓ on D, `8 + 8 + 9 = 25`. Before the pause every seat is empty (asked L2 may only mark seat 4 "median"); the seats passed on the way down in sol1-two show "9−1", "9−2", not their values.
- Not before variant-answer: any seat filled, 10, 34, 11. variant / try2: question and empty seats, no choices.
- No figure, nothing to scale. One equation per row, numbers ≥ 48 px, a number on screen when it is said. Reveals: chime at line end.
## Scenes
- **intro**: seven locked seats; on "How high" seat 1 lifts a little with a "?".
- **question**: prompt card + choice row on L1; L2 highlight mean 10, median 9; L3 the mode clue; L4 the question; L5 chips pulse.
- **asked**: question card on top, choice row below, seats between; L1 `7 × 10 = 70`; L2 arrow small → big, seat 4 marked "median 9"; L3 up arrow on seat 1.
- **try1**: pause card, prompt + choices.
- **sol1-twelves**: L1 9 in seat 4; L2 green bracket over seats 5–7; L3 one 12 "tie", then two cards "two 12s" / "three 12s".
- **sol1-two**: L1 12, 12 in seats 5, 6, chip "every other number: once"; L2 seats 1–3 "different, below 9";
  L3 steps down from the 9: "9−1", "9−2", "9−3", seat 1 shows 6, card "two 12s: 6 at most".
- **sol1-three**: L1 12, 12, 12 in seats 5–7, `12 + 12 + 12 + 9 = 45`; L2 `70 − 45 = 25`, bracket over seats 1–3; L3 ghosts 9, 9, 9,
  `9 + 9 + 9 = 27`, red `27 > 25`; L4 seat 1 pulses "?"; L5 8 locks in seat 1, chip D ✓, strong beat.
- **sol1-check**: L1 `8 + 8 + 9 = 25`; L2 whole row; L3 counts "12 ×3, 8 ×2, 9 ×2", ticks on the chips.
- **sol2**: L1 choices as a ladder, 9 on top; L2 9 in seats 1–4; L3 "needs five 12s", three seats, red ✗; L4 8 in seat 1, seats 2, 3 "8 or 9";
  L5 12, 12, 12, `12 + 12 + 12 + 8 + 9 = 53`; L6 `70 − 53 = 17`, `8 + 9 = 17`, seats 2, 3 = 8, 9; L7 the smaller choices dim.
- **traps** (red card): L1–2 E 9: the 9 is marked "median", then 9, 9, 9, 9 against three seats. L3 C 7: the seats counted 1–7, "7 numbers".
  L4 B 6: 6, 7, 8, 9, 12, 12, 16. L5 A 5: 5, 6, 7, 9, 12, 12, 19. L6 both rows, every clue ✓, tag "not the greatest smallest number".
- **variant / try2**: card "Seven positive whole numbers · mean 14 · median 13 · 17 most often · greatest possible smallest number?", empty seats.
- **variant-answer**: L1 `7 × 14 = 98`, 13 in seat 4; L2 17, 17, steps "13−1, 13−2, 13−3", seat 1 "10 at most"; L3 `17 + 17 + 17 + 13 = 64`,
  `98 − 64 = 34`; L4 `12 + 12 + 12 = 36`, red `36 > 34`; L5 11 in seat 1; L6 11, 11, 12, 13, 17, 17, 17, ticks.
- **recap**: L1 card "lift the smallest → keep its neighbors as equal as allowed"; L2 card "does the mode still win?"; L3 `<SignOff text="See you at the next one!" />`.

## Thumb
As built: seat 1 has no lock while lifted; sol2 marks seats 2, 3 with a bracket "8 or 9"; variant-answer adds the full sum = 98 and the clue ticks.
Hook **"How Tall, Tiny?"** (red "Tiny?"). SEVEN locked empty seats, the FIRST one amber with a "?" and an up arrow, chips "mean 10", "median 9",
"12 most often". The parent's thumb has six seats and the LAST one big: don't copy that. No number in any seat.
