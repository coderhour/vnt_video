# Build brief: 2026-12-28-lose-seventeen-digit-sum

Question `amc_practice_amc10_mock_test_template:c1-411` (AMC 10, level 4). Answer **D = 90** (index 3). Variant (drop of 26, n from 1 to 50,000) answer **45**.
Parent: `2026-11-16-digit-sum-drop-8` (drop of 8, 1 to 1000; its answer is also 90, but there it is choice C). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. No figure in the bank.

Prompt (verbatim): "Let \(S(n)\) be the sum of the digits of \(n\). How many positive integers \(n \le 10000\) satisfy \(S(n + 1) = S(n) - 17\)?"
Choices: A \(72\), B \(81\), C \(89\), D \(90\), E \(99\).

## What differs from the parent
- Target is a drop of **17**, not 8. So 29 -> 30 (-8) is now a step on the way, NOT a hit, and 99 -> 100 (-17) is the hit.
- Rule: ends in two 9s, not three (parent: one 9, not two). Blocks are thousands, not hundreds; range ends at 10000.
- Choices, letters, all trap stories, variant and sign-off are new. `sol1-explore` is identical; `sol1-more` L0-L3 are identical, L4 and L5 are new.
- Leftovers to delete when copying Composition.tsx: `CHOICES`, `QText`, "goes DOWN by 8", the "one 9 / two 9s" rule card, `Slot`'s `100r + 10t + 9`, row labels, "tens digit", 109/189, 1001, the 100 / 89 / 81 trap cards, the habit pill, the drop-17 variant, "Watch out for the nines!", the Thumb.

## Not on screen too early
- Before sol1-explore: no hint about trailing nines in words, and never 99 -> 100 (99 is the case trap C forgets).
- The rule (two 9s, not three): not before sol1-more L4. 90 as a count: not before sol1-count L6; tick on D only at sol1-count L8.
  No running total next to the grid (it would pass 72 and 81); show only the "9" at each row's end.
- Variant: 50 not before variant-sol L2, 5 not before L3, 45 not before the end of L4.

## Scenes
Odometer as in the parent: boxes 130x150, gap 16, centred at x = 900, rows y = 200 (n) and y = 470 (n + 1), sum pills x = 1210, drop chip x = 1590.

**intro**: frame 0 shows `5 9 9` -> `6 0 0` with `S = 23` and `S = 6`. L0 on "DOWN by seventeen": red chip `-17` pops.

**question**: L0 card fades in. L1 `S(n) = sum of the digits of n`. L2 the full prompt is up (by ~8 s), mark `n <= 10000`. L3 mark `S(n + 1) = S(n) - 17`. L4 choices A to E, no highlight.

**asked**: L0 empty `? ? ?` odometer, labels n and n + 1, pills S(n) and S(n+1). L1 goal `S(n+1) = S(n) - 17`, "goes DOWN by 17".

**try1**: question card, choices, countdown.

**sol1-explore**: as the parent's scene, line for line.
- L1 `23 -> 24`, S 5 -> 6, green `+1`. L2 "usual", then `29 -> 30`. L3 S 11 -> 3, `-8`. L4 the 9 turns red, `-9` under it. L5 carry chip travels to the tens box, `-9 + 1 = -8`.

**sol1-more**: history list on the left as in the parent (`23 -> 24: +1`, `29 -> 30: -8`, then each new case when its line ends).
- L0 `99 -> 100`. L1 S 18 -> 1, chip `-17`. L2 `-9 - 9 + 1 = -17` and `18 - 1 = 17`. L3 `999 -> 1000`, S 27 -> 1, chip `-26`.
- L4 `[any digits] 9 9` with `-9` under each end 9, `+1` under the digit just left of them, a grey "same" over the digits further left. Use `4 5 9 9 -> 4 6 0 0` (S 27 -> 10, drop 17; pills not needed).
- L5 rule card (the one strong motion): `... 9 9` green check "two 9s", `... 9 9 9` red cross "three 9s"; "ends in 99, but not in 999".

**sol1-count**: grid of 10 rows (blocks of a thousand) x 10 slots (hundreds digit 0 to 9); slot (r, h) holds `1000r + 100h + 99`.
- Geometry: slot x = 310 + 140h, width 130, height 58; row y = 140 + 70r (last row ends y = 828); row labels right-aligned in x 20 to 300; row-end "9" at x = 1722. The parent's 118 px pitch is too narrow for four digits at 48 px. No thousands commas in slots.
- L0 label `1-999`. L1 99, 199, ..., 899 fill green one by one. L2 the first slot flashes `0 99` (the 0 grey), under the row "hundreds digit 0 to 8 = 9 numbers"; clear this note before L4.
- L3 slot 999 red, crossed, "three 9s". L4 row `1000-1999`: 1099 to 1899 green, 1999 red. L5 rows up to `9000-9999` fill, each with one red slot (2999, ..., 9999).
- L6 `10 x 9 = 90`. L7 grid out; odometer `10000 -> 10001` (five boxes), S 1 -> 2, green `+1`, "out". L8 answer 90, D green.

**sol2**: two equation rows, as in the parent.
- L1 `ends in 99: 99, 199, ...`. L2 `10000 / 100 = 100`. L3 red "ends in 999: drop of 26 or more". L4 `999, 1999, ..., 9999`. L5 `1 per block x 10 blocks = 10`. L6 `100 - 10 = 90`, check. L7 chip "best for huge ranges, like 1 to 1,000,000" (no count for a million).

**traps**: one red card per choice, one at a time.
- L0 E `100 - 1 = 99`, "removed only 999". L1 `1999 -> 2000: -26` in red, then "all 10 must go".
- L2 C `90 - 1 = 89`, "forgot 99".
- L3 B 81, "only four-digit numbers". L4 `9 x 9 = 81`, labels "thousands 1 to 9", "hundreds 0 to 8". L5 missing chips 99, 199, ..., 899 fade in green (nine chips).
- L6 A 72, "four-digit only, and no 0 in the hundreds place". L7 `9 x 8 = 72`, labels "thousands 1 to 9", "hundreds 1 to 8". L8 `1099 -> 1100`, S 19 -> 2, `-17`, green check.

**variant**: L0 card "n from 1 to 50,000". L1 `S(n + 1) = S(n) - 26`, "How many n?". **try2**: the card and the countdown.

**variant-sol**: L0 `... 9 9 9 -> ... 0 0 0`, `-9 - 9 - 9 + 1 = -26`. L1 "ends in 999, but not in 9999".
- L2 `999, 1999, ..., 49999`, `50,000 / 1000 = 50`. L3 five red crossed chips 9999, 19999, 29999, 39999, 49999. L4 `50 - 5 = 45`, answer card, chime.

**recap**: L0 `3 9 9 -> 4 0 0` rolls over. L1 "each 9 at the end: -9, the carry: +1 -> count the nines at the end". L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 72: four-digit numbers only, and hundreds digit 0 skipped (9 x 8) · B 81: four-digit numbers only (9 x 9) · C 89: 99 forgotten · E 99: only 999 removed from the 100 numbers ending in 99.
A and E have no bank note, so they stay worded as "what you'd get if".

## Thumb
Chip "AMC 10 Practice", hook **"The Big Drop"** ("Drop" red). Figure: `? ? ? ?` with an arrow to `? ? ? ?`, pills `S(n)` and `S(n+1)`, a red down arrow with `-17`.
No 99, no nines, no 90, no choices. Title: "Add 1, Lose 17: How Many n Do It? | AMC 10 Digit Sum" (shares no word with the hook).

## As built
- Count scene: no brace; at L6 the grid fades and `10 x 9 = 90` shows big (the right margin has no room). L7 odometer is centred at x = 700 (five boxes).
- sol1-more L3 reworded shorter (caption was 3 lines): "Nine hundred ninety-nine plus one is one thousand. Twenty-seven to one: down by twenty-six."
- Traps: cards at left (E 99, C 89, B 81, A 72 in spoken order), detail panel on the right.
- After review: choices show with the question card; `10 x 9 = 90` stays under the 10000 odometer; sol2 is two columns; variant-sol L0 has the +1 arrow and -9 labels.
