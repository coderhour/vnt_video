# Build brief: 2026-12-28-gcd-plus-lcm-2026-pairs

Question `amc_practice_amc10_mixed_template:c4-077` (level 4). Answer **C = 7** (index 2). Variant (GCD + LCM = 62, m <= n) answer **6**.
Parent: `2026-12-21-gcf-plus-lcm-fifty` (GCF + LCM = 50, a < b). Reuse its whiteboard, g-ladder table and prime-block tiles.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "How many pairs of positive integers \((m, n)\) with \(m \le n\) satisfy \(\gcd(m, n) + \operatorname{lcm}(m, n) = 2026\)?"
Choices: A \(4\), B \(6\), C \(7\), D \(8\), E \(14\).

## What differs from the parent (check every one)
- The numbers are m and n with **m <= n: equal numbers ARE allowed**. (1013, 1013) counts. The parent's struck "a = b" row must not come back.
- Write **GCD** (not GCF) everywhere. No name tag: the parent's "Lydia's clue" is gone.
- Row is `g(1 + xy) = 2026`; g is 1, 2, 1013 or 2026. Partners: `m = g·x`, `n = g·y`, x <= y, no shared factor bigger than 1.
- Solution 2 counts block deals and halves them. Trap stories and variant are new.

## Not on screen too early
- Before sol1-setup: no `g·x`, no factor of 2026, no solution pair, no 1013.
- Pair counts per g (2, 4, 1) only on sol1-answer L0, except "2 pairs" for g = 1 on sol1-table L5. 7 or a tick on C not before sol1-answer L1 (L0 ends `2 + 4 + 1 = ?`).
- Variant: no 31, no pairs before variant-answer; 6 not before L6 (L5 ends `1 + 4 + 1 = ?`). Variant and try2 cards show only "GCD + LCM = 62, m <= n. How many pairs?".

## Coordinates (px; nothing is to scale, there is no geometric figure)
- Whiteboard: x 410-1510, y 180-680; after question L0 it shrinks to the top right, x 1370-1860, y 60-290.
- g-ladder table: x 80-1330, header y 90, columns g (x 80-260), xy (260-460), factor pairs (460-960), pairs (m, n) (960-1330).
  Rows: g = 1 y 130-390 (8 factor pairs, 2 columns of 4, 48 px), g = 2 y 400-630 (6 pairs, 2 columns of 3; the 4 results in 2 columns of 2),
  g = 1013 y 640-735, g = 2026 y 745-840. The right panel x 1370-1860, y 320-840 is for the count chips and the total.
  If "(1013, 1013)" or the results don't fit at 48 px, widen the last column into the right panel, never shrink below 48.

## Scenes
- **intro**: whiteboard from frame 0, "GCD + LCM = 2026", two face-down cards "?" and "?". Nothing else.
- **question**: L0 full prompt card and the choice row appear together. L1 marks "m <= n". L2 marks the gcd, the lcm and 2026. L3 choices pulse as read.
- **asked**: L0 two definition chips (GCD, LCM). L1 cards 6 and 9, `GCD 3`, `LCM 18`, `3 + 18 = 21`, grey "too small". L2 chip `m <= n`, "each pair once", "equal is OK".
- **try1**: pause card.
- **sol1-setup**: L0 `m = g·x`, `n = g·y`. L1 chip "x and y share no factor bigger than 1". L2 `LCM = g·x·y`, then `g + g·xy = 2026`. L3 `g(1 + xy) = 2026`. L4 `2026 = 2 × 1013`. L5 "1013 is prime", tag "no prime up to 31 divides it".
- **sol1-table**: L0 g column 1, 2, 1013, 2026 (pending). L1 row 1: xy = 2025. L2 `1·2025` tick, `25·81` tick (fives | threes in two colours).
  L3 `3·675` struck (share 3), `5·405` struck (share 5). L4 `9·225`, `15·135`, `27·75`, `45·45` struck (share 3).
  L5 pairs cell (1, 2025), (25, 81), tag "2 pairs". L6 row 2: xy = 1012; `1·1012`, `2·506`, `4·253`. L7 `11·92`, `22·46`, `23·44`.
  L8 `2·506` and `22·46` struck (share 2). L9 a "×2" tag travels from the four left to (2, 2024), (8, 506), (22, 184), (46, 88), each as it is said.
  L10 row 1013: xy = 1, (1013, 1013) with a green tick "equal is OK". L11 row 2026: xy = 0, row struck.
- **sol1-answer**: table stays. L0 count chips 2, 4, 1 and `2 + 4 + 1 = ?`. L1 `= 7` big green. L2 C chip green.
- **sol2**: L0 "GCD goes into LCM" then "GCD goes into 2026". L1 two columns GCD | LCM: `1 | 2025`, `2 | 2024`. L2 `1013 | 1013`; `2026 | 0` struck.
  L3 third column LCM / GCD: 2025, 1012, 1. L4 block tiles `[81][25]` and `[4][11][23]`. L5 a tile slides whole onto card x or y; one ghost "2" on each card, crossed.
  L6 all 8 deals of 4, 11, 23 as a small x | y list, mirror deals joined: `2 × 2 × 2 = 8`, `8 / 2 = 4`. x here may be the bigger one; the halving fixes the order.
  L7 `2 × 2 = 4`, `4 / 2 = 2`; for 1: x = 1, y = 1, 1 pair (NOT halved: its mirror is itself); `2 + 4 + 1 = 7`. L8 chip "long factor list? use blocks".
- **traps**: L0-L1 card B: (1013, 1013) missing, `7 - 1 = 6`; then it slides back in, "equal is OK". L2 card D: (45, 45) let in, `45 × 45 = 2025`, `7 + 1 = 8`.
  L3 `GCD 45`, `LCM 45`, `45 + 45 = 90`. L4 card A: factors 1, 2, 1013, 2026, one "pair?" tag each. L5 the g = 2 row with its 4 pairs. L6 card E: `2 × 7 = 14`, crossed.
- **variant** / **try2**: fresh whiteboard "GCD + LCM = 62", `m <= n`, pause.
- **variant-answer**: small ladder. L0 `62 = 2 × 31`, g = 1, 2, 31, 62. L1 xy = 61, (1, 61). L2 xy = 30, blocks `[2][3][5]`, `8 / 2 = 4`.
  L3 (2, 60), (4, 30), (6, 20), (10, 12). L4 (31, 31) tick; g = 62 row xy = 0 struck. L5 `1 + 4 + 1 = ?`. L6 `= 6`.
- **recap**: L0 card `m = g·x, n = g·y` -> "g goes into the total". L1 `<SignOff start={at(scene, 1, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
B 6: leaves out (1013, 1013) (bank note) · D 8: lets in (45, 45), whose sum is 90 · A 4: one pair per factor of 2026 · E 14: 7 doubled for both orders.
Only B is the bank's story; the others stay worded "what you'd get if". Counting both orders correctly gives 13, not 14, since (1013, 1013) has one order: never write "14 ordered pairs".

## Thumb
Chip "AMC 10 Practice", hook **"Who Fits the Clue?"** ("Clue?" red). Figure: the whiteboard "GCD + LCM = 2026" with two "?" cards. No pairs, no 1013, no choices.
