# Build brief: 2026-12-24-seven-digits-by-eleven (parent `2026-12-14-tiles-one-to-seven`, TWIN)

Question `amc_practice_amc8_mock_test_template:c2-133`. Answer **576** (choice D, index 3). Variant answer (tiles 2 to 8) **432**.
Prompt (verbatim): "A seven-digit number uses each of the digits \(1, 2, 3, 4, 5, 6, 7\) exactly once. How many such numbers are multiples of \(11\)?"
Choices A–E: 144, 288, 432, 576, 720 (same values and order as the parent).
Same maths as the parent: **reuse every scene of its Composition**. Only the changes below are new. Lines are 1-based.

## What changes from the parent
- **intro L1** is new: the hook now ASKS. Same tiles shuffling into `5 7 1 3 6 4 2`, name tag "Zeke", but the badge is a neutral "÷ 11 ?"
  (no green ✓, no quotient). The ✓ comes at sol1-rule L4, when both sums are 14.
- **question L3** new wording, and the prompt card shows THIS question's text (above). Highlight "exactly once" on L2, "multiples of 11" on L3.
- **asked** goal pill: "How many are multiples of 11?".
- **sol1-orders L5** is re-voiced as "Five hundred seventy-six numbers!".
- **variant L2** new wording ("multiples of eleven"); card: "Seven-digit numbers using each of 2, 3, 4, 5, 6, 7, 8 once: how many are multiples of 11?".
- **variant-answer has 7 lines, the parent has 6**: L2 is new, so parent L2–L6 are now L3–L7 (shift every `at()` index).
  L2 visual: two rows, violet `2 + 3 + 4 = 9` against green `26`; violet `6 + 7 + 8 = 21` against green `14`.
  L3 then names the gaps of those rows: 17 (green leads) and 7 (violet leads), pill "green leads by 11".

## Not on screen before
- 576 as a result, ✓ on D: sol1-orders L5. "4 teams": sol1-list L4. `6 × 24 = 144`: sol1-orders L3. `4 × 144 =` (blank): sol1-orders L4.
- Before the pause: no team colours, no place labels, no 14, no 28.
- Variant: 9 / 26 / 21 / 14 not before variant-answer L2; 12 and 23 not before L4; "3 teams" not before L5; 432 not before L7.
  432 is also choice C of the question: hide the A–E chips during the variant.

## Scenes (all from the parent, line → visual)
- **sol1-rule**: L1 places 1, 3, 5, 7 light green #0cc281; L2 places 2, 4, 6 violet #7b61ff, team names; L3 rule card "equal, or differ by 11, 22, …";
  L4 rows `5 + 1 + 6 + 2 = 14`, `7 + 3 + 4 = 14`, balance level, ✓.
- **sol1-target**: L1 `1 + 2 + … + 7 = 28`; L2 `1 + 2 + 3 = 6`, `5 + 6 + 7 = 18`; L3 `28 − 6 = 22`, `22 − 6 = 16` "biggest gap", marks 0 and 11;
  L4 "one odd + one even = odd", 28 "even", ✗ on 11; L5 `28 ÷ 2 = 14`, both teams 14.
- **sol1-list**: L2 {1, 6, 7}; L3 {2, 5, 7}, {3, 4, 7}, {3, 5, 6}; L4 {4, 5, 5} struck "repeat", bracket "4 teams".
- **sol1-orders**: L1 {3, 4, 7} in places 2, 4, 6, `3 × 2 × 1 = 6`; L2 {1, 2, 5, 6} in the others, `4 × 3 × 2 × 1 = 24`; L3 `6 × 24 = 144`;
  L4 `4 × 144 =`; L5 `576`, chip D ✓, chime at line end.
- **sol2**: L2 7 in the violet box with {1, 6}, {2, 5}, {3, 4}; L3 7 in the green box, `1 + 2 + 4 = 7`; L4 violet {3, 5, 6}, `3 + 1 = 4`; L5 tip.
- **variant-answer**: L1 `2 + 3 + … + 8 = 35` "odd"; L2–L3 above; L4 `23 − 12 = 11`, `23 + 12 = 35`, violet = 12;
  L5 {2, 3, 7}, {2, 4, 6}, {3, 4, 5}, "144" on each; L6 `3 × 144 =`; L7 `432`, chime at line end.
- **recap**: as parent; SignOff text "Until next time!".

## Traps in one line each (red cards)
A 144: `1 × 144`, only Zeke's team {3, 4, 7} (bank: one split of the digits) · B 288: `2 × 144`, two teams found · C 432: `3 × 144`, only the teams with 7,
{3, 5, 6} missed; also nearest to `5040 ÷ 11 ≈ 458` · E 720: `720 ÷ 144 = 5` teams, but the list has 4
(the bank also notes 720 = 6 factorial, "one seventh of all orders"; not spoken, don't show it).

## Off-scale
No figure and no lengths: number tiles only.

## Thumb
Chip "AMC 8 Practice", hook **"Lucky Shuffle?"** (last word red). Figure: seven plain grey tiles `5 7 1 3 6 4 2` with "÷ 11" and a small "?".
One tile colour only (two colours give the method away). No count, no 14, no 28, no choices.
