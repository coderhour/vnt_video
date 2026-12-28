# Build brief: 2026-12-28-seven-tiles-two-teams

Question `amc_practice_amc10_mock_test_template:c1-620` (AMC 10, level 4). Answer **C = 576** (index 2). Variant (tiles 0 to 6) answer **288**.
Parent (TWIN): `2026-12-24-seven-digits-by-eleven`. Same maths: reuse its Composition; only the changes below are new.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "The digits \(1\) through \(7\) are each used once to make a seven-digit number. How many of these numbers are divisible by \(11\)?"
Choices: A \(144\), B \(288\), C \(576\), D \(720\), E \(1152\). **Not the parent's list**: no 432, and the answer is C, not D.

## What changes from the parent
- **question** has 5 lines (parent 4): L1 is only "Here's today's AMC 10-style puzzle.", L2 the digits, L3 "divisible by eleven", L4 the choices. Shift `at()` / `wf()` indexes.
  The whole card and the choice row are up from L0. New card text and chips; 1152 is a wider chip, so check the row ends before x = 1840.
- **asked** goal pill: "How many are divisible by 11?".
- **sol1-orders** L4: the tick goes on chip **C**.
- **traps**: A and B as the parent; the C 432 card, the `5040 / 11` row and the "guess" stamp are gone; D and E are new.
- **variant / try2 / variant-answer**: tiles 0 to 6, all numbers new; variant has 3 lines, variant-answer 9.
- **recap** sign-off: "Keep exploring!". Chapter names "Your turn: tiles zero to six" and "Tiles zero to six: the answer".

## Not on screen too early
- Before the first pause: no team colours, no place labels, no 14, no 28. Zeke's badge is a neutral "÷ 11 ?"; its tick comes at sol1-rule L3.
- "4 teams" not before sol1-list L3; `6 × 24 = 144` not before sol1-orders L2; `4 × 144 =` stays blank on L3; 576 and the tick on C only on L4.
- Variant card and try2: no team colours, no 21. In variant-answer: 3 / 18 / 15 / 6 not before L1, leads 15 / 9 / 11 not before L2, 5 and 16 not before L3,
  "2 teams" not before L5, `2 × 144 =` blank on L7, 288 only on L8. 288 is also choice B: hide the A–E chips from variant on.

## Look and coordinates (as the parent)
Seven rounded number tiles in a row. Four-tile team (places 1, 3, 5, 7) green #0cc281; three-tile team (places 2, 4, 6) violet #7b61ff.
Zeke's tiles: `5 7 1 3 6 4 2` (5,713,642 is divisible by 11), centred on x = 960, 130 px tiles at a 146 px step in the intro. The balance scale tilts to the heavier
team as spoken. Nothing is to scale (tiles only, no lengths).

## Scenes
- **intro** L0: tiles shuffle into Zeke's number, label "Zeke's number", badge "÷ 11 ?" on "Does eleven".
- **question**: L0 card and chips up. L2 mark "each used once". L3 mark "divisible by 11". L4 chips A to E pulse as read.
- **asked** L0: `7 × 6 × 5 × 4 × 3 × 2 × 1 = 5040` "orders", then the goal pill. **try1**: card, chips, countdown.
- **sol1-rule**: L0 places 1, 3, 5, 7 turn green. L1 places 2, 4, 6 turn violet, team names. L2 rule "Team sums equal, or differ by 11, 22, …".
  L3 `5 + 1 + 6 + 2 = 14`, `7 + 3 + 4 = 14`, scale level, tick.
- **sol1-target**: L0 `1 + 2 + … + 7 = 28`, green + violet = 28. L1 `1 + 2 + 3 = 6`, `5 + 6 + 7 = 18`. L2 `28 − 6 = 22`, `22 − 6 = 16` "biggest gap", scale heavier on green,
  gap marks 0 and 11. L3 "11 apart: one odd, one even, so the total is odd", "28 is even", red cross on 11. L4 `28 ÷ 2 = 14`, green = 14, violet = 14, scale level.
- **sol1-list**: L0 header "violet teams that add to 14". L1 {1, 6, 7}. L2 {2, 5, 7}, {3, 4, 7}, {3, 5, 6}. L3 {4, 5, 5} struck, "repeat"; bracket "4 teams".
- **sol1-orders**: L0 {3, 4, 7} in places 2, 4, 6, `3 × 2 × 1 = 6`. L1 {1, 2, 5, 6} in the other places, `4 × 3 × 2 × 1 = 24`. L2 tiles swap inside a team, sum stays 14,
  `6 × 24 = 144`. L3 four teams each tagged 144, `4 × 144 =`. L4 `576`, chip C green with tick.
- **sol2**: L0 a 7 tile over two boxes. L1 violet box: {1, 6}, {2, 5}, {3, 4} beside the 7. L2 green box: `1 + 2 + 4 = 7`. L3 violet gets {3, 5, 6}, `3 + 1 = 4`. L4 tip pill.
- **traps**: L0 card A: Zeke's team {3, 4, 7}, `1 × 144 = 144`. L1 card B: two teams, `2 × 144 = 288`, two dashed chips "missing".
  L2 card D: the four teams plus a red fifth chip {4, 5, 5}. L3 `5 × 144 = 720`, then the tile row 1 to 7 with its single 5 ringed and the second 5 crossed.
  L4 card E: one split drawn twice ("counted twice"), `2 × 576 = 1152`. L5 the violet team {3, 4, 7} over four green slots: one slot stays empty, red cross; then "each split counts once".
- **variant**: L0 loose tiles 0 to 6 (a loose pile, not in the seven slots, so no number seems to start with 0). L1 card: "Seven-digit numbers using each of 0, 1, 2, 3, 4, 5, 6 once:
  how many are divisible by 11?". L2 the 0 tile above an empty first slot, red cross; add "can't start with 0" to the card. **try2**: the same card, countdown.
- **variant-answer**: L0 `0 + 1 + … + 6 = 21`, tag "odd". L1 rows violet `0 + 1 + 2 = 3` against green 18 (scale: green heavier), violet `4 + 5 + 6 = 15` against green 6 (violet heavier).
  L2 `18 − 3 = 15`, `15 − 6 = 9`, pill "green leads by 11" (green heavier). L3 `16 − 5 = 11`, `16 + 5 = 21`, violet = 5.
  L4 `1 + 2 + 3 = 6` "too big without 0", the 0 tile drops into the violet box. L5 {0, 1, 4} and {0, 2, 3}, bracket "2 teams", tag 144 on each.
  L6 seven slots, the 0 steps (never tweens) through places 2, 4 and 6; place 1 is green, "never 0". L7 `2 × 144 =`. L8 `288`, badge "288 numbers".
- **recap**: L0 "The 11 test: two teams, gap = a multiple of 11". L1 "gaps → teams → orders". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 144: one team, Zeke's · B 288: only two teams found · D 720: {4, 5, 5} let in as a fifth team · E 1152: each split counted twice (the bank's note: groups in both roles).
Never show the parent's "one in eleven" estimate: here `5040 ÷ 11 ≈ 458` lands nearest the right answer.

## Thumb
Chip "AMC 10 Practice", hook **"Which Orders Work?"** ("Work?" red). Figure: seven plain grey tiles `5 7 1 3 6 4 2` with "÷ 11" and a small "?". One tile colour only
(two colours give the method away). No count, no 14, no 28, no choices.
