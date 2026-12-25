# Build brief: 2026-12-24-thirty-or-six-joins
AMC 8-style, `amc_practice_amc8_mixed_template:c1-179` (level 4). Answer **12** (choice C, index 2); the old list has 5 numbers. Variant (40 raises by 2, 5 lowers by 3): **26** (6 numbers).
Nearest `2026-11-29-leaving-lifts-mean` gives the mean and asks for a removed number (NEAR). Its level-bar look can be reused; our signature figure is the number line with parts.
Prompt (verbatim): "Adding the number \(30\) to a list raises its mean by \(3\). Adding the number \(6\) to the same list instead lowers its mean by \(1\). What is the mean of the original list?"
Choices A-E: 10, 11, 12, 13, 18.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y = 860 on 1920x1080.

## Core figure: a vertical level + a number line
Newcomer 30 = violet #7b61ff, newcomer 6 = amber, old list = green level bars that fade into "..." with a "?" count (never five countable bars before `sol2` L3).
Number line from 6 to 30 appears only in `sol1-parts`. Before the pause show no number line; a see-saw or level line with the mean marked "?" at mid-height, "NOT TO SCALE", 30 and 6 drawn equally far from it.

## Not on screen before
- "3 for each", "1 for each": `sol1-shares` L4, L6. Parts: `sol1-parts` L1-L2. 24, 4 parts: L3. Part = 6: L4. **12 / tick on C: `sol1-parts` L6** (L5 shows `6 + 6 = ?`). Counts 6 and 5: `sol2` L3. 15 and 11 as new means: `sol2` L7.
- Variant: parts at `variant-answer` L1, 7 at L2, `5 + 21 = ?` at L3, 26 at L4.

## Scenes
- **intro**: a level line "mean ?"; tile 30 tugs it up, tile 6 tugs it down.
- **question**: L1 card in. L2 a closed box "secret list". L3 tile 30 drops in, chip "mean up 3". L4 30 leaves, tile 6 drops in, chip "mean down 1". L5 "old mean = ?" glows. L6 choice row pulses.
- **asked**: L1 uneven bars level out, tag "fair share". L2 30 and 6 on two separate copies of the list, "or" between them. **try1**: PauseCard, countdown 5.
- **sol1-shares**: L1 green bars level at "old mean", fading into "...". L2 bar 30 joins, every bar incl. its own rises to "+3". L3 the top of bar 30 splits into slices of 3 that fly to each bar. L4 `30 is above by 3 x (new size)`. L5 bar 6 joins, all drop by 1. L6 `6 is below by 1 x (new size)`.
- **sol1-parts**: L1 a bracket "new size = 1 part". L2 number line 6 --1 part-- mean ? --3 parts-- 30 (to scale from here on). L3 `30 - 6 = 24`, `1 + 3 = 4 parts`. L4 `24 / 4 = 6`. L5 `6 + 6 = ?`. L6 **12**, tick on C, chime at line end.
- **sol2**: L1 two rows, same green tiles, one ends in 30, one in 6. L2 `30 - 6 = 24`, `3 + 1 = 4`. L3 `4 x 6 = 24`: 6 numbers, `6 - 1 = 5` old. L4 `5 x 3 = 15`. L5 `30 - 15 = 15`, then `15 - 3 = 12` (two rows). L6 `5 x 12 = 60`. L7 `90 / 6 = 15`, `66 / 6 = 11`. L8 pill "Need the count? Compare totals".
- **traps** (red cards): L1 B: 11 = after 6 joins. L2 E: `30 - 12 = 18`. L3 rule "gap of 30 = 3 x gap of 6". L4 A: gaps 20 and 4. L5 D: gaps 17 and 7, `3 x 7 = 21`.
- **variant** / **try2**: closed box, tiles 40 "up 2" and 5 "down 3". Countdown 5.
- **variant-answer**: L1 number line 5 --3 parts-- ? --2 parts-- 40. L2 `35 / 5 = 7`. L3 `3 x 7 = 21`, `5 + 21 = ?`. L4 **26**, chime at line end. L5 `40 - 14 = 26`.
- **recap**: L1 slices shared by all bars. L2 number line with both gaps. L3 `<SignOff start={at(scene, 2, 0.1)} text="Until next time!" />`.

## Traps, one line each
A 10 = no natural slip, gaps 20 and 4 | B 11 = mean after 6 joins | D 13 = no natural slip, gaps 17 and 7 | E 18 = 30 - 12.

## Thumb
Chip "AMC 8 Practice", hook **"Who Pulls Harder?"** (last word red). A level line with tile 30 tugging up and tile 6 tugging down, "?" on the line. No number line parts, no 12.
