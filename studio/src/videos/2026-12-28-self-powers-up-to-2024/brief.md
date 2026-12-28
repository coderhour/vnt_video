# Build brief: 2026-12-28-self-powers-up-to-2024

Question `amc_practice_amc10_number_theory_template:c4-012` (level 4). Answer **B = 2** (index 1). Variant (stop at 65^65) answer **5**.
Parent: `2026-11-17-units-digit-self-powers` (AMC 8, 1^1 to 12^12, answer 4 = choice C). Reuse from its `parts.tsx`: power tiles, last-digit slots, spotlight, cycle loops, strike rows.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.
Captions with powers are overridden in `narration.json` `captions`: keep them.

Prompt (verbatim): "What is the units digit of \(1^1+2^2+3^3+\cdots+2024^{2024}\)?"
Choices: A \(0\), B \(2\), C \(4\), D \(6\), E \(8\).

## What differs from the parent
- The sum has 2024 terms, so the new idea is the **block of twenty**: 101 blocks (ends in 4) + 4 leftovers (ends in 8).
- Solution 1 shows why the block is 20 long, fills 20 slots (not 12), then counts blocks. Solution 2 is new: pairs ten apart. The parent's "knock off fours" is now a tool inside solution 1.
- Choices, letters, all trap stories and the variant are new. Parent leftovers that must NOT appear: 54, 29, 25, "12 terms", `6?` intro chip, star on 9^9, "13 digits", choice 7, the 13^13 to 18^18 variant card.

## Figure: the 20-tile block
Two rows of ten: x centers `195 + 170*i` (i = 0..9), tiles 140 x 100. Row 1 (`1^1 .. 10^10`) tile y 170, slot y 265. Row 2 (`11^11 .. 20^20`) tile y 385, slot y 480.
Slots 64 x 64. So n and n + 10 are in one column: solution 2 needs this, don't change it to one row or 4 x 5.
Slots row 1: `1 4 7 6 5 6 3 6 9 0`. Row 2: `1 6 3 6 5 6 7 4 9 0`. Work area for loops and shrinking powers: y 560-850.

## Figure: the block bar (sol1-add, traps, variant-answer)
A bar x 160-1760, h 110, y 300: a few equal blocks labelled `20`, a `...` break, one last block, then a short separate leftover piece in amber.
Always show the break: 101 blocks can't be drawn to scale. Main sum: brace `101 blocks`, leftover = 4 cells `2021 2022 2023 2024`.
Variant (to scale, no break): three blocks of 20 and 5 cells: 24 px per term, x 180-660-1140-1620, leftovers to 1740.

## Not on screen too early
- `block of 20` / 20: not before sol1-period L3. The row totals 47: not before sol1-add L0; 94 not before L1.
- `101`: not before sol1-add L2. The answer 2 or a tick on B: not before sol1-add L5.
- Column pairs: not before sol2 L0. Pair sums only on the line that says them; 44 not before sol2 L4.
- Variant: blocks and leftovers not before variant-answer L0; 5 not before L3 (L0's "5 powers left over" is a count, label it `5 powers`). Nothing but the card on try2.

## Scenes
- **intro**: from frame 0 the big sum `1^1 + 2^2 + 3^3 + ... + 2024^{2024}`; a long ribbon of grey blurred cells below, tag `more than 6,000 digits`; on "very last one" the last cell gets a ring and `?`.
- **question**: L0 full question card + choice row up at the start. L1 sweep `1^1 + 2^2 + 3^3`. L2 sweep `2024^{2024}`. L3 sweep "units digit", choices light as read.
- **asked**: L0 blank place-value boxes, last one ringed, `ones place`. L1 `2024^{2024}` with a brace `6,692 digits` over a blank strip (no digits printed). L2 goal card.
- **sol1-idea**: L0 rule card. L1 `27 + 16 = 43`, `7 + 6 = 13`, last digits spotlit. L2 `16 x 16 = 256`, `6 x 6 = 36`.
- **sol1-period**: L0 `1, 11, 21` last digits spotlit, tag `bottom number: every 10`. L1 loop `3, 9, 7, 1`, one lap = 4. L2 rule card `power + 4 -> same last digit`.
  L3 two rulers on one axis 0-20, hops of 10 (2 hops) and of 4 (5 hops), both land on 20 (green); 10 is NOT on the fours ruler. L4 `2^2` and `22^{22}`, both slots 4, tag `repeats every 20`.
- **sol1-terms**: block figure with empty slots; each line fills its own slots, later tiles dim.
  L0 `1`, `4`, `27` -> 1 4 7. L1 loop `4, 6`, slot 6. L2 slots 5 and 6. L3 rule `take away 4s`, `stop at power 1 to 4`, power 0 crossed.
  L4 `7^7 -> 7^3 = 343`, `8^8 -> 8^4 = 4,096`. L5 `9^9 -> 9`, `10^{10} -> 10^2 = 100`, `11^{11} -> 11^3 = 1,331`. L6 `12^{12} -> 12^4`, `ends like 2^4 = 16`.
  L7 `13^{13} -> 13^1`, slot 3. L8 `even power -> 6`, slots 6 5 6. L9 `17^{17} -> 17^1`, slot 7; `18^{18}`, `ends like 8^2 = 64`, slot 4. L10 loop `9, 1`, `odd -> 9`, slots 9 and 0.
- **sol1-add**: L0 row totals `47` and `47` at the right of each row (slide the block left or scale 0.92 to make room). L1 `47 + 47 = 94`, 4 spotlit.
  L2 block bar, `101 blocks -> 2020`, `4 powers left`. L3 `101 x 4 = 404`, tag `blocks end in 4`. L4 leftover cells get `1 4 7 6`, `= 18`, tag `leftovers end in 8`. L5 `4 + 8 = 12`, 2 ringed green, B green.
- **sol2**: block figure, filled. L0 column outlines join n and n + 10. L1 column 2: `4 + 6 = 10`. L2 columns 3, 5, 7, 8 -> `10` each, column 10 -> `0`; dim them.
  L3 columns 1, 4, 6, 9 -> `2, 12, 12, 18`. L4 `2 + 12 + 12 + 18 = 44`, 4 spotlit; then `4 + 8 = 12`, 2 green. L5 card "Making tens = fewer slips".
- **traps**: choice row at the top, wrong chip gets a cross when its story starts. L0 C: bar with leftovers greyed. L1 E: bar with blocks greyed; tag `blocks end in 4, not 0`.
  L2 D: slots of 9^9 and 19^19 show a red 1. L3 loop `9, 1` with `odd -> 9`, `even -> 1`; wrong total `78` struck. L4 `8 + 8 = 16`, whole row struck.
  L5 A: last cell `2024^{2024}` with a red 4. L6 loop `4, 6`, `even -> 6`; wrong rows `1 + 4 + 7 + 4 = 16` and `4 + 6 = 10`, struck as whole rows.
- **variant**: card "What is the units digit of \(1^1 + 2^2 + \cdots + 65^{65}\)?" **try2**: card stays.
- **variant-answer**: L0 variant bar, `3 blocks -> 60`, `5 powers`. L1 `3 x 4 = 12`, 2 spotlit. L2 leftover cells 61-65 get `1 4 7 6 5`, `= 23`, 3 spotlit. L3 `2 + 3 = 5` green. L4 wrong row `4 + 3 = 7` struck, tag `1 block, not 3`.
- **recap**: L0 bar "full blocks + short leftover". L1 the two rulers meeting at 20. L2 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 0: 2024^2024 read as ending in 4 (`4 + 6 = 10`) · C 4: stops at 2020, no leftovers · D 6: 9^9 and 19^19 read as 1 in every block (`78`, `8 + 8 = 16`) · E 8: leftovers only.

## Thumb
Chip "AMC 10 Practice", hook **"Ends in What?"** ("What?" red). Figure: the sum `1^1 + 2^2 + ... + 2024^{2024}` big, then `= ` a ribbon of blank cells with the last one ringed `?`.
No block of 20, no loops, no digits in the cells, no choice row.

## As built
Sol1-add slides the block left 85 px for the row totals; bar y 330; the leftover cells are four amber cells (2021-2024) with a slot row under them. Sol1-period L2 shows `1 step / 2 steps / 4 steps` chips + rule card. Traps L0-L1 grey the leftovers / the blocks of the same bar. Variant bar is to scale (24 px per term); the five leftovers are zoomed into a row of tiles 61..65 below.

After review: `asked` has only L0 (the 6,692-digit and goal lines were cut to stay under 7:00). Trap arithmetic is true, so it is never struck: only the wrong claim ("ends in 6", "ends in 0", "units digit 7") is.
Block tiles sit at y 184 / 399, slots at 279 / 494. Row totals are "sum / 47" columns.
