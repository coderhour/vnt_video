# Build brief: 2026-12-24-mode-twelve-only
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-627` (level 5). Answer **31** (choice C, index 2): list 1, 2, 3, 9, 12, 12, 31.
Variant (mean 12, median 8, only mode 11) answer **48**: list 1, 2, 3, 8, 11, 11, 48.
Parent (TWIN): `2026-11-18-median-after-adding` (topic only, shares almost no lines). Scenes: take the seat row of `2026-12-14-mode-ten-lists`. Lines are 1-based per scene.

Prompt (verbatim): "Seven positive whole numbers have mean \(10\) and median \(9\). The number \(12\) is the only mode. What is the largest possible value of the largest number?"
Choices, in order: A 28, B 30, C 31, D 33, E 34.

## Shared visual: the seat row
The seven-seat row of `2026-12-14-mode-ten-lists` (small seat numbers 1–7 underneath), numbers changed. 9 in seat 4 violet `#7b61ff`,
twelves green `#0cc281`, left seats grey, seat 7 (the one that grows) amber. Clue chips: "mean 10", "median 9", "only mode 12".
## Global rules
- Not before sol1-total L3: 31 in a seat, ✓ on C, `70 − 39 = 31`. Before the pause every seat is empty (asked L2 may only mark seat 4 "median").
- Not before variant-answer: any seat filled, 36, 48. variant / try2: question and empty seats, no choices.
- No figure, nothing to scale. One equation per row, numbers ≥ 48 px, a number on screen when it is said. Reveals: chime at line end.
## Scenes
- **intro**: seven locked seats + chips; on "How high" seat 7 grows a little with a "?".
- **question**: prompt card + choice row on L1; L2 highlight mean 10, median 9; L3 the mode clue; L4 the question; L5 chips pulse.
- **asked** (question card, empty seats and choices stay on screen): L1 `7 × 10 = 70`; L2 arrow small → big, seat 4 marked "median 9"; L3 chip "only mode 12" → "most often".
- **try1**: pause card, prompt + choices.
- **sol1-seats**: L1 9 drops into seat 4; L2 green bracket over seats 5–7; L3 ghost 12 in seat 5, chips "12: once" / "9: once", "tie", then a second ghost, "at least 2 twelves ✓";
  L4 ghost 12 in seat 7, tag "largest = 12", leaves; L5 12, 12 lock in seats 5, 6, seat 7 turns amber "?".
- **sol1-small**: L1 chip "every other number: once"; L2 seats 1–3 "?" "different", ghost 9 bounces off; L3 bar "70" split between
  left seats and seat 7, the left part shrinks (20 → 13 units, never its true share), 9 + 12 + 12 fixed between them; L4 1, 2, 3 lock, `1 + 2 + 3 = 6`.
- **sol1-total**: L1 `6 + 9 + 12 + 12 = 39`; L2 `70 − 39`; L3 `= 31`, seat 7 fills, chip C ✓, strong beat; L4 ticks on the chips.
- **sol2** (new: a balance beam, pivot at 10; bars down = below, up = above): L1 beam + pivot (the beam tilts with the unmatched amount, level at the end); L2 "below = above"; L3 bars 9, 8, 7 for
  1, 2, 3; L4 bar 1 for the 9, `9 + 8 + 7 + 1 = 25`; L5 bars 2 and 2, `2 + 2 = 4`; L6 `25 − 4 = 21`, the last bar; L7 `10 + 21 = 31`, beam level;
  L8 pill "small gaps, no big total".
- **traps** (red card + seat row): L1–2 E 34: 1, 1, 1, 9, 12, 12, 34, "three 1s, two 12s". L3 D 33: 1, 1, 2, 9, 12, 12, 33, tie.
  L4–5 B 30: 1, 2, 3, 9, 12, 13, 30, "every number once". L6–7 A 28: 2, 3, 4, 9, 12, 12, 28, every clue ✓, tag "not the largest".
- **variant / try2**: card "Seven positive whole numbers · mean 12 · median 8 · only mode 11 · largest possible number?", empty seats.
- **variant-answer**: L1 `7 × 12 = 84`, 8 in seat 4; L2 11, 11 in seats 5, 6, ghost 11 in seat 7 leaves; L3 1, 2, 3;
  L4 `6 + 8 + 11 + 11 = 36` (under it `1 + 2 + 3 = 6`), `84 − 36`; L5 `= 48`.
- **recap**: L1 card "one big → the others small"; L2 card "watch the mode: a repeat can tie or beat it"; L3 `<SignOff text="Until next time!" />`.

## Thumb
Hook **"How High Up?"** (red "Up?"). SEVEN locked empty seats, the last one taller with a "?", chips "mean 10", "median 9", "only mode 12".
No number in any seat: 1, 2, 3 or 12, 12 would give the method away.
