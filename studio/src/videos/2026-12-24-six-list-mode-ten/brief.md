# Build brief: 2026-12-24-six-list-mode-ten
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-711` (level 5). Answer **25** (choice A, index 0): list 1, 2, 6, 10, 10, 25.
Variant (mean 12, median 9, mode 11) answer **40**: list 1, 2, 7, 11, 11, 40.
Parent (TWIN): `2026-12-24-eight-is-the-mode` (same six-seat puzzle with the mode BELOW the median; here it is above). Lines are 1-based per scene.

Prompt (verbatim): "A list of six positive whole numbers has mean \(9\) and median \(8\). The number \(10\) appears more times than any other number in the list. What is the greatest possible value of the largest number in the list?"
Choices, in order: A 25, B 26, C 28, D 30, E 36.

## Shared visual: the seat row
The parent's SIX seats, numbered 1–6; the median mark sits BETWEEN seats 3 and 4. Tens green `#0cc281`, the six violet `#7b61ff` (parent: violet
eights, green ten), seats 1 and 2 grey, seat 6 (the one that grows) amber. Clue chips: "mean 9", "median 8", "10 most often".
## Global rules
- Not before sol1-total L3: 25 in a seat, ✓ on A, `54 − 29 = 25`. Before the pause every seat is empty (asked L3 shows only a bracket "= 16" over seats 3 and 4).
- Not before variant-answer: any seat filled, 7, 32, 40. variant / try2: question and empty seats, no choices.
- No figure, nothing to scale. One equation per row, numbers ≥ 48 px, a number on screen when it is said. Reveals: chime at line end.
- 6 and 10 in seats 3 and 4 not before sol1-middle L5.
## Scenes
- **intro**: six locked seats; on "How giant" seat 6 grows a little with a "?".
- **question**: prompt card + choice row on L1; L2 highlight mean 9, median 8; L3 the mode clue; L4 the question; L5 chips pulse.
- **asked**: question card and choices on top; seat row left, equations right. L1 `6 × 9 = 54`; L2 arrow small → big, marker "median" between seats 3 and 4; L3 `2 × 8 = 16`, bracket over them.
- **try1**: pause card, prompt + choices.
- **sol1-middle**: L1 seat row, bracket 16; L2 one 10 "tie", two 10s ✓ (tiles under the row); L3 grey bracket "a 10 here?" under seats 1–3, ghost 10 in seat 3 and "≤ 6" in seat 4, red "out of order", leave,
  green bracket over seats 4–6; L4 ghost 10 in seat 6, tag "largest = 10", leaves; L5 10, 10 lock in seats 4, 5, `16 − 10 = 6`, 6 locks in seat 3.
- **sol1-small**: L1 chips "10: twice" and "every other number: once"; L2 seats 1, 2 "different, below 6"; L3 1 and 2 lock.
- **sol1-total**: L1 `1 + 2 + 6 + 10 + 10 = 29`; L2 `54 − 29`; L3 `= 25`, seat 6 fills, chip A ✓, strong beat; L4 ticks on the chips.
- **sol2** (parent's ladder): L1 choices, 36 on top; L2 "every choice is bigger than 10", 6, 10, 10 locked, `6 + 10 + 10 = 26`; L3 `54 − 26 = 28`, bracket "28" over seats 1, 2, 6;
  L4 36 and 30 ✗ `> 28`; L5 `28 − 28 = 0` ✗; L6 `28 − 26 = 2`, 1, 1 tie 10, 10 ✗; L7 `28 − 25 = 3`, 1, 2 ✓; L8 whole row, ticks (stay until the pill);
  L9 pill "largest + choices → test from the top".
- **traps** (red card): L1–2 B 26: 1, 1, 6, 10, 10, 26, tie 1s and 10s. L3 C 28: bracket over seats 1, 2, 6 "28 together".
  L4–5 E 36: 1, 1, 6, 10 and 36, one empty seat, "five numbers" (`54 − (1 + 1 + 6 + 10) = 36`). L6 D 30: `6 + 10 + 10 + 30 = 56`, red `56 > 54`.
- **variant / try2**: card "Six positive whole numbers · mean 12 · median 9 · 11 most often · largest possible number?", empty six seats.
- **variant-answer**: L1 `6 × 12 = 72`, `2 × 9 = 18` over seats 3, 4; L2 11, 11 in seats 4, 5, `18 − 11 = 7` (stays through L3); L3 chip under it, 1, 2;
  L4 `1 + 2 + 7 + 11 + 11 = 32`, `72 − 32`; L5 `= 40`.
- **recap**: L1 card "one big → the others small"; L2 card "last = total − the rest, then check every clue"; L3 `<SignOff text="Catch you later!" />`.

## Thumb
Hook **"Who's the Giant?"** (red "Giant?"). SIX locked empty seats, the last one very tall with a "?", chips "mean 9", "median 8", "10 most often".
The parent's chips say 10, 9 and 8: change all three. No number in any seat.
