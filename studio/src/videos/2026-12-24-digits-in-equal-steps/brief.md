# Build brief: 2026-12-24-digits-in-equal-steps
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-754` (Level 4). Answer **30** (choice C, index 2). Variant (three-digit numbers): **45**.
NEAR: new script; `2026-12-21-climbing-locker-code` has usable digit tiles, but its method is not used here. Lines are 0-based per scene.

Prompt (verbatim): "How many four-digit numbers have digits that form an arithmetic sequence from left to right? (For example, \(1357\) and \(5555\) count.)"
Choices, in order: A 21, B 24, C 30, D 33, E 36. No figure in the bank, nothing is measured.

## The maths
- Step 0: 1111 to 9999, 9. Up 1: first digit 1–6, 6. Up 2: 1–3, 3. Up 3: would be 0369, not allowed.
- Down 1: first digit 3–9, 7 (3210 to 9876). Down 2: 6–9, 4 (6420 to 9753). Down 3: 9630, 1. 9 + 9 + 12 = 30.
- Two ends: last − first is a multiple of 3. First 1, 2, 4, 5, 7, 8: 3 choices; first 3, 6, 9: 4 choices (0, 3, 6, 9). 18 + 12 = 30.
- Variant: ends both odd 5 × 5 = 25, both even 4 × 5 = 20. Total 45.

## The figure
Digit staircase: four tiles whose height is the digit, on a 0–9 scale at the left; a line joins them (flat, climbing or falling). One staircase at a time.

## Scenes
- **intro**: tiles 1 3 5 7 as a staircase from frame 0, "+2" on each jump.
- **question**: L0 name clip. L1 prompt card, highlight "arithmetic sequence". L2 1357 and 5555 with ✓. L3 choice chips.
- **asked**: L0 "same step every time" over three equal arrows. L1 1357 "+2 +2 +2"; 5555 "0 0 0". L2 8765 "−1 −1 −1"; a 0 tile in the first slot crossed out.
- **try1**: pause, `<Countdown seconds={5}>`, prompt.
- **sol1-up**: a table "step / first digit / how many" builds on the right. L0 row "0". L1 1111 … 9999, `9`. L2 a climbing staircase, three arrows, ceiling line at 9. L3 row "+1", 1 to 6 (1234 and 6789), `6`. L4 row "+2", 1, 2, 3, `3`.
  L5 row "+3": 0369 crossed out, `0`. L6 `6 + 3 = 9`, label "climb 9".
- **sol1-down**: L0 a falling staircase, floor line at 0, last tile 0 with ✓. L1 row "−1", 3 to 9, `7`, tile 3210. L2 row "−2", 6 to 9, `4`; row "−3", 9630, `1`. L3 "−4" would start at 12, crossed out; `7 + 4 + 1 = 12`, label "fall 12".
  L4 `9 + 9 + 12 =`, result box EMPTY. L5 `30`, Answer "C 30", chime.
- **sol2**: L0 slots `a □ □ b`, only the ends lit. L1 three equal arrows from a to b, "gap = 3 steps". L2 1 □ □ 7, then 3 and 5 drop in. L3 first digit 1: last 1, 4, 7. L4 first digits 2, 4, 5, 7, 8 with "3" each. L5 first digits 3, 6, 9: last 0, 3, 6, 9, "4" each.
  L6 `6 × 3 = 18`, `3 × 4 = 12`, `18 + 12 = 30`. L7 nothing new.
- **traps**: cards in line order A, B, D, E (below). L3 stays on D: the leading 0s flash red.
- **variant** / **try2**: three empty digit slots.
- **variant-answer**: L0 slots `a □ b`, two arrows, "gap is even". L1 "odd … odd", "even … even". L2 `5 × 5 = 25`. L3 `4 × 5 = 20`, 0 crossed out as a first digit. L4 `25 + 20 =`, empty box. L5 `45`, chime.
- **recap**: L0 flat, climbing and falling staircases, then the two ends lit. L1 a license plate with 2468, then `<SignOff text="Catch you next time!" />`.

## Traps
- A 21: the nine step-zero numbers left out, 30 − 9. B 24: no natural slip; 9 + 12 + 6 is 27 already, so it is too few.
- D 33: 0123, 0246, 0369 let in, 30 + 3. E 36: four last digits for every first digit, 9 × 4.

## Not on screen before
- The table's counts: the line that says them. A number ending in 0: sol1-down L0. 30: sol1-down L5 (its chip is fine). 45: variant-answer L5.

## Thumb
Chip "AMC 8 Practice", hook **"Same Jump Every Time"**. Figure: the staircase of tiles 1 3 5 7. No count, no table.
