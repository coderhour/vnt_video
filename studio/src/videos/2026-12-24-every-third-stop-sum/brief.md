# Build brief: 2026-12-24-every-third-stop-sum

Question `amc_practice_amc8_mock_test_template:c2-756` (level 4). Answer **B = 10455** (index 1): 41 terms, average 255. Variant answer **980**: 10 terms, average 98.
Parent: none (NEAR; the nearest videos by wording are different problems). Star visual: a number line of stops, every third one lit.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y = 860, maths >= 48 px.
Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). SFX: chime at the END of both reveal lines, soft tick on both pauses.
Show each number when it is spoken, never before.

Prompt (verbatim): "What is the sum of all terms of the sequence \(7, 11, 15, 19, \ldots\) that are less than \(500\) and are multiples of \(3\)?"
Choices: A 10200, B 10455, C 10710, D 10965, E 20910.

## Not on screen too early
- 10455, or a tick on B: not before sol1-sum L3 (L2 shows `41 . 255`, no result). Before the pause: no lit stops, no step 12, no 41.
- Variant answer 980 not before variant-answer L5 (L4 shows `10 . 98`). The 28 not before variant-answer L0.

## Scenes
- **intro**: a long ribbon of blank tiles runs past; a few get a "?" stamp. No numbers.
- **question**: L1 prompt card, tiles 7, 11, 15, 19, "...". L2 chips "less than 500" and "multiple of 3", then "sum = ?". L3 A and B. L4 C and D. L5 E.
- **asked**: L0 "+4" arcs between the tiles. L1 two gates: "under 500" and "divided by 3, nothing left over". Don't light a tile.
- **try1**: pause card.
- **sol1-find**: L0 stops 7 cross, 11 cross, 15 lit. L1 19 cross, 23 cross, 27 lit. L2 from a lit stop: +4 cross, +8 cross, +12 tick. L3 new row 15, 27, 39, arcs "+12".
- **sol1-count**: L0 `500 - 15 = 485`, then `40 . 12 = 480`. L1 `15 + 480 = 495` tick; 507 beyond a wall at 500, cross. L2 fence picture: 40 arcs, 41 stops.
- **sol1-sum**: L0 balance beam with first and last term, middle marked. L1 `15 + 495 = 510`, half is 255. L2 `41 . 255`. L3 `10455` big, B ticked.
- **sol2**: L0 rainbow arc 15 to 495, 510. L1 arc 27 to 483, 510. L2 arrows +12 and -12 on the two ends. L3 20 arcs, one stop alone in the middle. L4 `20 . 510 = 10200`, middle `510 / 2 = 255`. L5 `10200 + 255 = 10455`; tip card.
- **traps** (red cards): L0 A `40 . 255 = 10200`, 40 arcs lit, first stop missed. L1 C `42 . 255 = 10710`. L2 D `43 . 255 = 10965`. L3 E `41 . 510 = 20910`, "take half" missing.
- **variant**: tiles 8, 13, 18, 23, "+5"; chips "less than 200", "multiple of 4". **try2**: pause.
- **variant-answer**: L0 8 lit; 13, 18, 23 cross; 28 lit. L1 four +5 arcs, 20. L2 row 8, 28, ..., 188, `9` jumps; 208 beyond a wall at 200, cross. L3 `10` terms, `8 + 188 = 196`, half is 98. L4 `10 . 98`. L5 `980` big.
- **recap**: L0 two gates merge into one row with bigger steps. L1 "(jumps + 1) times the average". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep stepping!" />`.

## Traps in one line each
A 10200 forty terms | C 10710 forty-two terms | D 10965 forty-three terms | E 20910 no halving.

## Thumb
Chip "AMC 8 Practice", hook **"Which Ones Count?"**. Figure: tiles 7, 11, 15, 19 under a chip "less than 500", a "?" over each. No lit tile, no step, no sum.
