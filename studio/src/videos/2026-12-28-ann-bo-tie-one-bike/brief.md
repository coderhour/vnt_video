# Build brief: 2026-12-28-ann-bo-tie-one-bike

Question `amc_practice_amc10_algebra_template:c1-105` (AMC 10, level 4, no bank figure). Answer **C = 168** (index 2; bike left at 6 km). Variant answer **220 minutes** (bike left at 12 km of 20).
Parent: `2026-11-19-share-one-bike` (Amy and Ben). Reuse its road figure, lanes, tokens and pause cards.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line.
TTS: no line opens with "Ann"; if `--check` hears "and" for "Ann", reword around it and report it.

Prompt (verbatim): "Ann and Bo must travel \(18\) km and share one bike. Both bike at \(15\) km/h. Ann walks at \(5\) km/h and Bo walks at \(3\) km/h. Ann bikes part of the way, leaves the bike by the road, and walks the rest; Bo walks until he reaches the bike and then bikes the rest. They leave together and arrive together. How many minutes does the trip take?"
Choices: A \(144\), B \(156\), C \(168\), D \(180\), E \(216\).

## What differs from the parent (check for leftovers)
- Names Ann / Bo (not Amy / Ben), 18 km (not 24), bike 15, walks 5 and 3 (not both 4). Times in MINUTES, not hours.
- The question says they arrive together. It is NOT "shortest time until both arrive": no "later arrival", no "best plan", no "as small as possible".
- The bike is not left halfway: halfway is only the test spot. "The two times add up to a constant" is false here (walking speeds differ), so the parent's solution 2 and its rows are gone.
- No averaged-speed trap, no bike-only trap. The variant is new (parent: 36 km, 4 / 6 / 12, 5 hours).

## Not on screen too early
- Before try1 ends: only 18 km, 15, 5, 3 km/h and the five choices. The bike sits at **70 %** of the road, unlabelled, no ticks, no thirds (the true spot is one third). Small grey "not to scale" tag on every off-scale road.
- 6 km not before sol1-fix L3. 168 (outside the choice row) and green C not before sol1-fix L7; L6 shows `24 + 144 = ?` and `120 + 48 = ?`.
- Before try2 ends: only 20 km, 12, 3, 4 km/h. The bike sits at **35 %**, unlabelled (true spot 60 %).
- Variant 12 km spot not before variant-answer L4 ("12 km/h" is the bike speed, a different 12: always write its unit); 220 not before L8 (L7 shows `60 + 160 = ?`, `180 + 40 = ?`).
- No live time readout while the bike moves: step it km by km.

## Figure (used everywhere)
Horizontal road, Start left, Finish right, length label under it. Two lanes above: Ann (green `#0cc281`, top) and Bo (violet `#7b61ff`, bottom), each split at the bike.
Bike legs solid and thick, walking legs dashed. Ann: bike then walk. Bo: walk then bike. Token letters "A" and "B" must not sit near the choice letters.
Main road to scale after the pause: x from 240 to 1680, 80 px per km: 9 km at x = 960, 6 km at x = 720. Variant after its pause: 72 px per km, 12 km at x = 1104, pieces of 4 km = 288 px.
Off-scale before the pauses: main bike at x = 1248 (70 %), variant bike at x = 744 (35 %).

## Scenes
- **intro**: L0 the road (off-scale), both tokens at Start, the bike at its spot, "?" over it; both tokens reach Finish at the same moment. No other text.
- **question**: full prompt card with the road by ~8 s. L0 names, `18 km`, one bike. L1 chips `bike 15 km/h`, `Ann walks 5 km/h`, `Bo walks 3 km/h`. L2 Ann rides, leaves the bike, walks on. L3 Bo walks, picks up the bike, rides; both reach Finish together. L4 choices light as read.
- **asked**: Short question card and the choices on top (full scene). L0 name line only. L1 the bike steps to a few unlabelled places, never stopping at one third; one token is first at Finish. L2 chips "same finish time" and "time = ? minutes".
- **try1**: pause card.
- **sol1-pace**: L0 table "minutes for 1 km", three empty rows. L1 `bike: 60 / 15 = 4`, `Ann walks: 60 / 5 = 12`. L2 `Bo walks: 60 / 3 = 20`. Keep the table small in a corner through sol1, sol2 and sol3.
- **sol1-try**: road to scale. L0 bike at 9 km, all four legs `9 km`. L1 `Ann: 9 x 4 = 36`, `9 x 12 = 108`, `36 + 108 = 144`. L2 `Bo: 9 x 20 = 180`, `9 x 4 = 36`, `180 + 36 = 216`. L3 `216 - 144 = 72 min late`, arrow pointing back to Start.
- **sol1-fix**: L0 bike steps from 9 to 8 km; that 1 km band lights; Ann in the band `4 -> 12`, `+8`. L1 Bo in the band `20 -> 4`, `-16`. L2 `8 + 16 = 24 per km`, `72 / 24 = 3 km`. L3 bike steps 8, 7, 6; `9 - 3 = 6 km`. L4 `Ann: 6 x 4 = 24`, `12 x 12 = 144`. L5 `Bo: 6 x 20 = 120`, `12 x 4 = 48`. L6 the two sums with `?`. L7 both `= 168`, C green, chime.
- **sol2**: L0 lanes cleared to "first part" and "second part" with the bike unlabelled at x = 960 (not to scale, tag it so). L1 first part `20 - 4 = 16 min gained per km` (Ann). L2 second part `12 - 4 = 8 min won back per km` (Bo). L3 `16 = 2 x 8`, bars 1 block and 2 blocks. L4 road cut in three, `18 / 3 = 6 km`, each piece 6 km, bike at 6. L5 `24 + 144 = 168`. L6 chip "who gains, and by how much?".
- **sol3**: road to scale, bike at 6 km but labelled `x`, right side `18 - x`. L0 labels. L1 `Ann: 4x + 12(18 - x)`. L2 `Bo: 20x + 4(18 - x)`. L3 the in-between row `4x + 216 - 12x = 20x + 72 - 4x`, then `216 - 8x = 72 + 16x`. L4 `144 = 24x`, `x = 6`, "168 min" beside it.
- **traps** (red card per choice, mini road): L0 `12 x 12 = 144`, Ann's walk lit, her 6 km ride greyed with `+ 24` missing. L1 bike at 7.5 km: `7.5 x 4 + 10.5 x 12 = 30 + 126 = 156`. L2 same road, Bo `7.5 x 20 + 10.5 x 4 = 150 + 42 = 192`, "not together". L3 `(144 + 216) / 2 = 180`, tag "halfway times". L4 per km moved back: Bo `-16`, Ann `+8`. L5 `18 x 12 = 216`, no bike icon.
- **variant**: new off-scale road. L0 `20 km`, `bike 12 km/h`. L1 `Ann walks 3 km/h`, `Bo walks 4 km/h`, "arrive together", `? minutes`. **try2**: pause card.
- **variant-answer**: L0 table `60 / 12 = 5`, `60 / 3 = 20`, `60 / 4 = 15`. L1 first part `15 - 5 = 10`. L2 second part `20 - 5 = 15`. L3 `10 x 3 = 15 x 2`, 3 blocks and 2 blocks. L4 road to scale cut in five, `20 / 5 = 4 km`, `3 x 4 = 12 km`. L5 `Ann: 12 x 5 = 60`, `8 x 20 = 160`. L6 `Bo: 12 x 15 = 180`, `8 x 5 = 40`. L7 sums with `?`. L8 both `= 220`, badge "220 minutes", chime.
- **recap**: L0 main road at 6 km: "gains" on the first part (Ann), "catches up" on the second (Bo). L1 "Ann's time = Bo's time". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 144: Ann's 12 km walk without her ride · B 156: Ann's time with the bike at 7.5 km (Bo 192) · D 180: average of the halfway times 144 and 216 · E 216: Ann walks all 18 km.
144 turns up three times with different meanings (Ann's halfway total, Ann's 12 km walk, 216 - 72 in sol3) and 216 twice: always label them.

## Thumb
Chip "AMC 10 Practice", hook **"Who Rides Farther?"** ("Farther?" red). Figure: the road with the bike at Start between the tokens Ann and Bo, a "?" over the middle of the road, `18 km`. No drop spot (at 70 % it would show Ann riding farther; really Bo does), no spot label, no times, no choices.

## As built
Minutes-per-km strip ("min per km: bike 4 / Ann walks 12 / Bo walks 20") sits above the lanes in sol1-try..sol3; sol1-pace has the big three-row table. Question card is the full prompt (48 px, 5 lines); pause cards use a one-sentence card plus chips. Traps use the lanes at 6 / 7.5 / 9 km. Variant strip shows 5 / 20 / 15. Thumb: bike at Start between A and B.
