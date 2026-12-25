# Build brief: 2026-12-24-seven-run-eight-run

Question `amc_practice_amc8_number_theory_template:c1-916` (level 4). Answer **C = 2** (index 2): 140 and 196. Variant answer **4**: 105, 135, 165, 195.
NEAR (nearest by wording `2026-11-29-three-prime-products` is unrelated). Closest in topic: `2026-12-21-three-or-four-runs` (three / four in a row, "or"); no lines borrowed.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y = 860, maths >= 48 px.
Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). SFX: chime at the END of both reveal lines, soft tick on both pauses.
Colours: seven-runs green `#0cc281`, eight-runs purple `#7b61ff`, wrong `#ef4343`, right `#21c45d`. Show each number when it is spoken, never before.

Prompt (verbatim): "How many numbers between \(100\) and \(200\) are both the sum of seven consecutive integers and the sum of eight consecutive integers?"
Choices: A 0, B 1, C 2, D 3, E 4.

Look: rows of number tiles (a green row of 7, a purple row of 8) that both feed one "total" box.

## Not on screen too early
- Before the pause: blank tiles only, except 5, 6, 7 in asked L0. No totals, no multiples of 7, no "+8".
- 140 and 196 may appear in their lists (sol1-seven L3–L4, sol1-eight L2–L3) but NOT highlighted before sol1-eight L4; no "2" as a result, or tick on C, before sol1-eight L5.
- Variant: no list before variant-answer L4; the count 4 not before L6.

## Scenes
- **intro**: a row of 7 blank green tiles and a row of 8 blank purple tiles, both arrows into one "?" box.
- **question**: L0 full prompt card + choices row. L1 highlight "between 100 and 200". L2 highlight "seven consecutive integers", then "both … and", then "eight consecutive integers". L3 chips pulse one by one.
- **asked**: L0 tiles 5, 6, 7 with "in a row" bracket. L1 two test chips "7 in a row ✓" and "8 in a row ✓", both needed.
- **try1**: pause card.
- **sol1-seven**: L0 seven tiles, middle one glows (label m). L1 the pair beside it `m − 1`, `m + 1` levels out to m, m; then the next two pairs. L2 `sum = 7 × middle`. L3 green list 105, 112, 119, 126, 133, 140, 147. L4 154, 161, 168, 175, 182, 189, 196.
- **sol1-eight**: L0 purple tiles 9 to 16, total `100` (not counted: grey, not a multiple of 7). L1 each tile ticks up by 1, total badge "+8". L2 purple list 108, 116, 124, 132, 140, 148. L3 156, 164, 172, 180, 188, 196. L4 lines join 140–140 and 196–196. L5 `2` big, C ticked.
- **sol2**: L0 eight blank tiles, four nested arcs. L1 "4 pairs, same total"; middle arc: "two neighbors: odd". L2 `eight in a row = 4 × odd`, `seven in a row = 7 × middle`. L3 the 7 slides into the odd number: `4 × 7 × odd = 28 × odd`. L4 the odd number splits into two neighbors, the other six tiles fill in around them. L5 rows `28 × 3 = 84` struck, `28 × 5 = 140` tick. L6 `28 × 7 = 196` tick, `28 × 9 = 252` struck. L7 rows stay.
- **traps** (red cards): L0 A "none?". L1 green row 17 to 23 and purple row 14 to 21, both into 140. L2 B "stopped at 140", 196 blinks. L3 D 84 outside the 100 line. L4 E tiles 112, 140, 168, 196. L5 `112 = 28 × 4`, `168 = 28 × 6`, "even", both struck.
- **variant**: card "Between 100 and 200: sum of 5 in a row AND sum of 6 in a row. How many?". **try2**: pause.
- **variant-answer**: L0 `5 × middle`. L1 three nested arcs, `3 × odd`. L2 `15 × odd`. L3 `15 × 5 = 75` struck. L4 `15 × 7 = 105`, `15 × 9 = 135`, `15 × 11 = 165`, `15 × 13 = 195`. L5 `15 × 15 = 225` struck. L6 `4` big.
- **recap**: L0 two cards "odd count: a middle number", "even count: pairs with an odd total". L1 `<SignOff start={at(scene, 1, 0.5)} text="Bye for now!" />`.

## Traps in one line each (the bank has no notes)
A 0 thinks nothing can do both | B 1 stops at 140 | D 3 lets in 84 | E 4 counts all multiples of 28, also 112 and 168.

## Thumb
Chip "AMC 8 Practice", hook **"Same Total?"**. Figure: the green row of 7 and purple row of 8 blank tiles into one "?" box. No totals, no count.
