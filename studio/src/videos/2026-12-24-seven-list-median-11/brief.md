# Build brief: 2026-12-24-seven-list-median-11
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-841` (level 5). Answer **29** (choice B, index 1): list 1, 2, 3, 11, 12, 12, 29.
Variant (mean 11, median 8, mode 9) answer **45**: list 1, 2, 3, 8, 9, 9, 45.
Parent (TWIN): `2026-12-24-eight-is-the-mode` (six seats; no recorded voice yet). Scenes: take the seven-seat row of `2026-12-14-mode-ten-lists`; sol1 is built like `2026-12-24-mode-twelve-only` with 11 in seat 4. Lines are 1-based per scene.

Prompt (verbatim): "A list of \(7\) positive whole numbers has mean \(10\) and median \(11\). The number \(12\) appears more often than any other number. What is the largest possible value of the largest number in the list?"
Choices, in order: A 27, B 29, C 30, D 32, E 36.

## Shared visual: the seat row
The seven-seat row of `2026-12-14-mode-ten-lists` (small seat numbers 1–7 underneath), numbers changed. 11 in seat 4 violet `#7b61ff`,
twelves green `#0cc281`, left seats grey, seat 7 (the one that grows) amber. Clue chips: "mean 10" (blue), "median 11" (violet), "12 most often" (green).
Built from `2026-12-24-mode-twelve-only/Composition.tsx` (same seven-seat row and scene ids).
## Global rules
- Not before sol1-total L3: 29 in a seat, ✓ on B, `70 − 41 = 29`. Before the pause every seat is empty (asked L2 may only mark seat 4 "median").
- Not before variant-answer: any seat filled, 32, 45. variant / try2: question and empty seats, no choices.
- No figure, nothing to scale. One equation per row, numbers ≥ 48 px, a number on screen when it is said. Reveals: chime at line end.
## Scenes
- **intro**: chip "mean 10" and seven locked seats; on "How far above" seat 7 grows a little with a "?".
- **question**: prompt card + choice row on L1; L2 highlight mean 10, median 11; L3 the mode clue; L4 the question; L5 chips pulse. Seat 7 keeps its "?" (no number).
- **asked**: L1 `7 × 10 = 70`; L2 arrow small → big, seat 4 marked "median 11"; L3 chip "12 most often", "no ties".
- **try1**: pause card, prompt + choices.
- **sol1-seats**: L1 11 drops into seat 4; L2 green bracket over seats 5–7; L3 one 12 "tie", two 12s ✓; L4 ghost 12 in seat 7,
  tag "largest = 12", leaves; L5 12, 12 lock in seats 5, 6, seat 7 turns amber "?".
- **sol1-small** (full-size row; verdict labels "three 1s beat two 12s", "two 1s tie two 12s"): L1 chip "every other number: once"; L2 ghosts 1, 1, 1 "three beat two" red, then 1, 1, 2 "tie" red; L3 1, 2, 3 lock.
- **sol1-total**: L1 `1 + 2 + 3 + 11 + 12 + 12 = 41`; L2 `70 − 41`; L3 `= 29`, seat 7 fills, chip B ✓, strong beat; L4 ticks on the chips.
- **sol2** (new: a stack of unit blocks on every seat, one block = 1; right panel = chip "total: 70", clue ticks, equations): L1 empty row; L2 5, 6, 7, 11, 12, 12, 17, ticks, sum 70; L3 one block flies from a left seat to seat 7, sum
  stays 70 (demo, then reset to L2's list); L4 5 → 1, 6 → 2, 7 → 3, "−4" on each, blocks gather beside seat 7; L5 `4 + 4 + 4 = 12`, `17 + 12 = 29`, seat 7 fills;
  L6 ghosts 0, 2, 3 and 1, 1, 3 red; L7 padlocks on 11, 12, 12; L8 two pills "one list that fits", "→ stretch it".
- **traps** (red card + seat row): L1–2 D 32: 1, 1, 1, 11, 12, 12, 32, "three 1s, two 12s". L3 C 30: 1, 2, 3, 10, 12, 12, 30, seat 4 red "median 11".
  L4–5 E 36: 1, 2, 3, 4, 12, 12, 36, seat 4 red, then `11 − 4 = 7`, `36 − 7 = 29`. L6–7 A 27: 1, 3, 4, 11, 12, 12, 27, every clue ✓, tag "not the largest".
- **variant / try2**: card "Seven positive whole numbers · mean 11 · median 8 · 9 most often · largest possible number?", empty seats.
- **variant-answer**: L1 `7 × 11 = 77`, 8 in seat 4; L2 9, 9 in seats 5, 6, ghost 9 in seat 7 leaves; L3 1, 2, 3;
  L4 `1 + 2 + 3 + 8 + 9 + 9 = 32`, `77 − 32`; L5 `= 45`.
- **recap**: L1 card "one big → the others small"; L2 card "none of the others can shrink → that's the limit", padlocks on seats 1–6; L3 `<SignOff text="See you soon!" />`.

## Thumb
Hook **"One Runaway?"** (red "Runaway?"). SEVEN locked empty seats, the last one apart from the row with a "?", chips "mean 10", "median 11",
"12 most often". The parent's thumb has six seats and other chips: don't copy it. No number in any seat.
