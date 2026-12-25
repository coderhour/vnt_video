# Build brief: 2026-12-24-fifteen-apart-lcm-180

Question `amc_practice_amc8_number_theory_template:c1-419` (level 4). Answer **C = 105** (index 2), from 45 and 60. Variant answer **80**, from 30 and 50.
NEAR `2026-12-21-ten-apart-lcm-gcf` (two lockers with a "10 apart" arc, rectangle trick): keep this one apart, no lockers, no rectangle.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y = 860, maths >= 48 px.
Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). SFX: chime at the END of both reveal lines, soft tick on both pauses.
Colours: g green `#0cc281`, x and y purple `#7b61ff`, wrong `#ef4343`, right `#21c45d`. Show each number when it is spoken, never before.

Prompt (verbatim): "Two positive integers differ by \(15\), and their least common multiple is \(180\). What is their sum?"
Choices: A 75, B 90, C 105, D 165, E 195.

Look: a board of factor tiles; a "+15" hop arc jumps from tile to tile.

## Not on screen too early
- No factor list, no GCF and no pair before the pause. 45 and 60 as the winning pair not before sol1-check L4; 105 as a result, or a tick on C, not before sol1-check L5.
- Variant: the pair 30, 50 marked green not before variant-answer L4; 80 not before L5; "GCF 10" not before L6.

## Scenes
- **intro**: two "?" tiles, an arc labelled "15 apart". Same size tiles, no number line, no 0, no ticks (15 must not work as a ruler).
- **question**: L0 full prompt card + choices row. L1 highlight "differ by 15". L2 highlight "least common multiple is 180", then "sum". L3 chips pulse one by one.
- **asked**: L0 chip "LCM = smallest positive number both go into". L1 two clue chips `15 apart`, `LCM 180`, goal pill "sum = ?".
- **try1**: pause card.
- **sol1-list**: L0 empty board titled "factors of 180". L1 tiles 1, 2, 3, 4, 5, 6, 9, 10, 12, 15, 18, 20 (row 1). L2 tiles 30, 36, 45, 60, 90, 180 (row 2). L3 the "+15" arc hops over the board. L4 five arcs land: 3→18, 5→20, 15→30, 30→45, 45→60; the pairs drop into a table.
- **sol1-check**: table column "LCM". L0 18. L1 20, 30. L2 90; those four rows get a red cross. L3 row 45, 60: multiples 60, 120 with 45 crossed. L4 180, green. L5 `45 + 60 = 105`, C ticked.
- **sol2**: L0 chip "GCF = g". L1 tiles `g · x`, `g · y`, note "x < y". L2 `g · (y − x) = 15`, chips g = 1, 3, 5, 15. L3 `g · x · y = 180`. L4 `gap = 15 ÷ g`, `xy = 180 ÷ g`. L5 row g 15 | gap 1 | xy 12 | 3 · 4 ✓ → 45, 60.
  L6 no numbers: a pair of bars slides apart, the gap widens. L7 row g 5 | gap 3 | xy 36 | 6·6 gap 0, 4·9 gap 5 ✗. L8 row g 3 | gap 5 | xy 60 | 6·10 gap 4, 5·12 gap 7 ✗. L9 row g 1 | gap 15 | xy 180 | 9·20 gap 11, 6·30 gap 24 ✗. L10 table stays.
- **traps** (red cards): L0 A `30 + 45 = 75`, LCM 90. L1 B `sum = 2 · small + 15`, "odd". L2 D `180 − 15 = 165`. L3 E `180 + 15 = 195`.
- **variant**: card "20 apart, LCM 150. Sum?". **try2**: pause.
- **variant-answer**: L0 tiles 1, 2, 3, 5, 6, 10. L1 tiles 15, 25, 30, 50, 75, 150. L2 arcs 5→25, 10→30, 30→50. L3 LCMs 25 and 30, crosses. L4 30, 50, LCM 150. L5 `80` big. L6 `GCF 10`, "10 goes into 20".
- **recap**: L0 two pills "both go into the LCM", "the GCF goes into the difference". L1 `<SignOff start={at(scene, 1, 0.5)} text="Catch you next time!" />`.

## Traps in one line each
A 75 the pair 30, 45 has LCM 90 | B 90 even, but the sum must be odd (no natural slip) | D 165 LCM minus GCF (bank note) | E 195 LCM plus GCF (bank note).

## Thumb
Chip "AMC 8 Practice", hook **"Find the Pair"**. Figure: two "?" tiles, arc "15 apart", chip "LCM 180". No factors, no sum.
