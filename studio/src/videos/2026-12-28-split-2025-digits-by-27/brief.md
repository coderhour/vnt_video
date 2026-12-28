# Build brief: 2026-12-28-split-2025-digits-by-27

Question `amc_practice_amc10_mixed_template:c2-048` (level 5). Answer **C = 984** (index 2). Variant (324, n from 1 to 323) answer **120**.
Parent: `2026-11-30-split-2025-digit-tie`. Same column board, carry hops, "-9" chip, badges and intro (its brief has the full look; the layout is repeated below).
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning; keep the `captions` map in sync if a line is reworded.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, rows end before x ~ 1880,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each answer line. The bank has no figure.

Prompt (verbatim): "Let \(S(m)\) be the sum of the digits of \(m\). For how many integers \(n\) with \(1\le n\le2024\) is \(S(n)+S(2025-n)\) divisible by \(27\)?"
Choices: A \(694\), B \(840\), C \(984\), D \(1104\), E \(1624\).

## What differs from the parent
- Condition: digit TOTAL divisible by 27, not a tie. So exactly TWO carries (parent: one or three). No "tie", "odd", "even total" or "18 each" anywhere.
- Cases: ones+tens (impossible), tens+hundreds (840), ones+hundreds (144). Each case is a plain product of ways; no target table, no "digit sum tops up".
- Solution 2 is the take-away count, not the nines check. New choices, traps and variant (324, not 225).
- Verbatim from the parent (voice clips reused): intro, try1, sol1-carry, sol1-two L0-L1, sol1-columns, try2, recap L0.

## Figure: column-addition board
- 4 columns `Th H T O` (grey labels y ~ 170), centres x = 760, 900, 1040, 1180. Tiles 120x130. n row y ~ 250, partner row y ~ 400, "+" at x ~ 640, rule y ~ 480,
  answer row `2 0 2 5` y ~ 560. Leading zeros are faint tiles. A carry out of a column lands above the NEXT column to the left (y ~ 190), purple `#7b61ff`.
- Pair badges under the columns (y ~ 670) = n's digit + partner's digit WITHOUT the carry; ones on the right, animate right to left ("from the ones up").
  When a column receives a carry, show it: badge `9`, small purple `+1 -> 10`. Ways chips under the badges (y ~ 770), side notes at x 1320 to 1860.
- Say "digit sum" / "digit total" on screen; S( ) only on the question card.

| pattern | badges Th H T O | ways Th H T O | product |
|---|---|---|---|
| none | 2, 0, 2, 5 | 3, 1, 3, 6 | 54 |
| ones | 2, 0, 1, 15 | 3, 1, 2, 4 | 24 |
| hundreds | 1, 10, 2, 5 | 2, 9, 3, 6 | 324 |
| tens + hundreds | 1, 9, 12, 5 | 2, 10, 7, 6 | 840 |
| ones + hundreds | 1, 10, 1, 15 | 2, 9, 2, 4 | 144 |
| all three | 1, 9, 11, 15 | 2, 10, 8, 4 | 640 |

The voice reads products from the ones up; write them in that spoken order: `6 x 7 x 10 x 2`, `4 x 2 x 9 x 2`, etc.

## Not on screen too early
- Before sol1-carry: no carries, no purple, no "-9". Hook totals stay "?"; 9 not before sol1-carry L0, 36 not before L1.
- "Exactly two carries" not before sol1-two L3. 840 as a count not before sol1-case2 L5, 144 not before sol1-case3 L3 (as a choice chip 840 is fine).
- 984 as a result and the tick on C not before sol1-answer L0. In sol2 show `2026 - 54 - 24 - 324 - 640` with `= ?` until L7.
- 120, and the ways 5, 8, 3, not before variant-answer L2 / L3. "Two carries" not on the variant or try2 card.

## Scenes
- **intro** (chapter, frame 0): two mini boards, `1000 + 1025` (centre x ~ 560) and `999 + 1026` (centre x ~ 1360), both `= 2025`, each with a "digits add to ?" chip. L0 both 2025 rows pulse. L1 the "?" wiggle, "Guess!" pill.
- **question**: L0 boards shrink to the corner. Full question card up by L1 (about 8 s), highlight `1 <= n <= 2024`. L2 highlight `S(n) + S(2025 - n)`. L3 "divisible by 27". L4 choice chips light as read.
- **asked**: L0 board with rows "n" and "partner = 2025 - n"; chip "digit total = a multiple of 27". L1 board `0030 + 1995 = 2025`, chips `3 + 0 = 3`, `1 + 9 + 9 + 5 = 24`, `3 + 24 = 27` green. Do not mark the carries.
- **try1**: countdown, question card and choices.
- **sol1-carry**: L0 `1000 + 1025`, chip total 9. L1 `0999 + 1026`, chip total 36. L2 ones column `9 + 6 = 15`, 5 drops, purple 1 hops to the tens. L3 red "-9" chip: `10 -> 1`; banner "Every carry costs 9". L4 tens `9 + 2 + 1 = 12` and hundreds `9 + 0 + 1 = 10` carry too; `9 + 3 x 9 = 36`.
- **sol1-two**: L0 rule card `digit total = 9 + 9 x carries` (tag the first 9 as `2 + 0 + 2 + 5`). L1 thousands column "no carry out", ghost fifth tile crossed. L2 four rows: 0 -> 9, 1 -> 18, 2 -> 27, 3 -> 36. L3 row 27 green, the others grey; chip "exactly 2 carries".
- **sol1-columns**: board of `?` tiles over `2 0 2 5`. L1 ones "5 or 15", tens "2 or 12". L2 hundreds "0 or 10", thousands "2". Tag these "counting a carry in" so they aren't confused with the pair badges.
- **sol1-case1**: L0 three small cards: ones+tens, tens+hundreds, ones+hundreds; the first lights. L1 purple 1 lands above the hundreds, "0" crossed. L2 hundreds "10", a third carry hops out, red stamp "impossible".
- **sol1-case2**: L0 purple carries out of tens and hundreds. L1 badges 5, 12, 9, 1 (right to left). L2 ones: digits 0 to 5 lit on a 0-9 strip, "6 ways"; example `2 + 3 = 5` shows the partner is fixed. L3 tens: strip 3 to 9, "7 ways". L4 hundreds: `9 + 1 = 10`, strip 0 to 9, "10 ways". L5 thousands "2 ways", `6 x 7 x 10 x 2 = 840`.
- **sol1-case3**: L0 carries out of ones and hundreds, badges 15, 1, 10, 1. L1 ones strip 6 to 9 "4 ways", tens strip 0, 1 "2 ways" (`1 + 1 carried = 2`). L2 hundreds strip 1 to 9 "9 ways", thousands "2 ways". L3 `4 x 2 x 9 x 2 = 144`.
- **sol1-answer**: L0 `840 + 144 = 984`, C green, the one strong motion beat.
- **sol2** (chapter): a ledger. L0 header "all splits - the ones we don't want". L1 `n = 0 to 2025: 2026 splits`, the two ends `0 + 2025` and `2025 + 0` tagged "extra". L2 `6 x 3 x 1 x 3 = 54`, the two extras drop into this row. L3 `4 x 2 x 1 x 3 = 24`. L4 `6 x 3 x 9 x 2 = 324`. L5 "tens only" row crossed. L6 `4 x 8 x 10 x 2 = 640`. L7 `2026 - 54 - 24 - 324 - 640 = 984`. Show the badges of the pattern beside each row (table above).
- **traps** (red cards): L0 A: `9 + 9 x carries` with the first 9 struck out. L1 "0 or 3 carries: 54 + 640 = 694" (the 54 is sol2's row, extras included). L2 B: `840`, missing `+ 144` ghosted. L3 D: `2025` and `2205` with the swapped 0 and 2 marked. L4 E: `984 + 640 = 1624`, `36 / 27` crossed.
- **variant** (chapter): card "How many n with 1 <= n <= 323 make digit sum of n + digit sum of 324 - n divisible by 27?" **try2**: countdown, card visible.
- **variant-answer**: 3-column board `H T O`, answer row `3 2 4`. L0 `3 + 2 + 4 = 9`, `9 + 2 x 9 = 27`. L1 carries out of ones and tens; badges right to left 14, 11, 2 (the tens get the carry: 12). L2 strips: ones 5 to 9 "5 ways", tens 2 to 9 "8 ways", hundreds 0 to 2 "3 ways". L3 `5 x 8 x 3 = 120`.
- **recap** (chapter): L0 "every carry costs 9". L1 "digit total -> number of carries -> count pairs". L2 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 694: the starting 9 forgotten, 0 or 3 carries, `54 + 640` · B 840: case two only · D 1104: 2205 in place of 2025 · E 1624: every total of 27 or more, `984 + 640`.

## Thumb
Chip "AMC 10 Practice", hook **"Guess the Total!"** ("Total!" red). Figure: the board `999 + 1026` over `2025` with a big "digits: ?" chip. No carries, no 36, no 984.

## As built (differences from the plan above)
- Parent's layout reused (COLS4 740..1220, panel x 1330); every reveal keyed to `words.json` (`wf` / `sq`, throws if a phrase is missing).
- Pair badges carry a purple `+1` where a carry comes in (`9+1`, `1+1`, `11+1`); ways chips (green, number only) sit under the badges at y 772; the 0-9 strips and `N ways` are in the right panel.
- sol1-two L0 rule card shows `digit sum of n + digit sum of partner = 9 + 9 x carries` with "the first 9 is 2 + 0 + 2 + 5" below it.
- sol2: ledger rows with the pattern badges; the two extra ends (`0 + 2025`, `2025 + 0`) are chips on the `n = 0 to 2025` row (they do not drop into the first row); top line `2026 - 54 - 24 - 324 - 640 = ?` becomes `= 984` at L7.
- traps: A (struck 9 + `0 or 3 carries: 54 + 640 = 694 (with n = 0, 2025)`), B (`840 +` ghost 144), D (`2025 -> 2205`), E (`1624 = 984 + 640`, note "36 isn't a multiple of 27").
- Thumb: `0999 + 1026` over `2025` with a "digits: ?" chip, hook "Guess the Total!".
