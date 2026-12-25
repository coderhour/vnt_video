# 2026-12-25-laser-through-the-box: builder brief

question_id: `amc_practice_amc10_mixed_template:c1-972` (AMC 10, level 4)
Prompt: A \(6\) by \(10\) by \(15\) box is built from unit cubes. A straight segment joins one corner of the box to the opposite corner. Through the inside of how many unit cubes does it pass?
Choices: A 16, B 19, C 22 (correct), D 25, E 31
Core trick: one new cube per wall crossed; walls crossed at the same moment (gcd of each pair) bring only one cube (inclusion-exclusion).
Variant: 4 by 6 by 9 box → **14**.
Related, not a duplicate: `2026-11-19-diagonal-30-by-18` (AMC 8, flat grid, one gcd). Here there are three pairs, and the add-back of the triple point.

Hook pattern: surprise (assigned). 6 × 10 × 15 = 900 cubes; even the largest choice, 31, leaves 869 missed, so "more than 850" is true and rules out no choice.
App-first (`"mp4": "pending"`): build the Composition + Thumb, check stills, do NOT render video.mp4. Replace CHAPTERS in meta.json with the tts.py chapter lines.
Line numbers are 1-based within each scene.

## Figure 1: the box (one projection for the whole video)
l along the 15 side (0..15), d depth along the 10 side (0..10), h up the 6 side (0..6):
`X = 180 + 44·(l + 0.5·d)`, `Y = 640 − 44·(h + 0.3·d)`.

| corner (l, d, h) | pixels |
|---|---|
| (0,0,0) START, front bottom left | 180, 640 |
| (15,0,0) | 840, 640 |
| (0,0,6) | 180, 376 |
| (15,0,6) | 840, 376 |
| (0,10,0) hidden | 400, 508 |
| (15,10,0) | 1060, 508 |
| (0,10,6) | 400, 244 |
| (15,10,6) FINISH, back top right | 1060, 244 |

- Visible faces: front, top, right, very light and translucent, with a thin pale unit grid. The three edges at the hidden corner are dashed. Unit cubes are true cubes: 15 × 6 on the front, 15 × 10 on top, 10 × 6 on the right.
- Laser = straight line START → FINISH, green `#0cc281`, 6 px, drawn THROUGH the solid, with dots r 9 at both ends. In projection it stays more than 25 px from every other box corner (checked in verify.py); don't change the projection. It will seem to cross lines of the face grids: that is only the projection, so mute the grid (≤ 25 % opacity) whenever the laser is on, and never put a dot on such a crossing.
- Side labels ≥ 48 px: 15 under the front bottom edge, 6 left of the front left edge, 10 beside the bottom right slanted edge.
- Beam position at fraction t of the trip = (l, d, h) = (15t, 10t, 6t).

## Colours
- Walls across the 6 side orange `#f59e0b`, across the 10 side blue `#3b82f6`, across the 15 side purple `#7b61ff`. Same colours for the matching numbers, ticks and sheets everywhere (variant: 4 orange, 6 blue, 9 purple). Laser green, match rings dark `#333`, traps `#ef4343`.

## Figure 2: the trip track (sol1-match; same style for the variant)
The beam laid flat: a horizontal green line from X = 330 (START) to X = 1770 (FINISH), so position `X = 330 + 1440·t`. Three tick rows with left labels "6 side", "10 side", "15 side" at Y = 400, 490, 580; ticks 56 px tall, 6 px wide.
- orange at k/6 (5 ticks): 570 810 1050 1290 1530
- blue at k/10 (9 ticks): 474 618 762 906 1050 1194 1338 1482 1626
- purple at k/15 (14 ticks): 426 522 618 714 810 906 1002 1098 1194 1290 1386 1482 1578 1674
- Matches: orange + blue at 1050 (1/2); blue + purple at 618, 906, 1194, 1482 (1/5 … 4/5); orange + purple at 810, 1290 (1/3, 2/3). Each match is a ring around exactly those two ticks, with a thin link when a row lies between them (orange + purple).
- Never put ticks at START or FINISH in this figure.
- Fraction labels (`\dfrac`, ≥ 48 px digits) go under the track at Y ≈ 690. Running sum at Y ≈ 800.

## Global rules
- 22 and the highlight on C never before `sol1-match` line 7 (outside the choice row); chime at the END of that line. No total count next to the track before that.
- 29 not before `sol1-walls` line 6; 7 (extra walls) not before `sol1-match` line 6.
- The clock (30) not before `sol2-clock`. The add-back rule not before `shortcut` line 5.
- Variant: no choices, no tick track, no 14 before `variant-answer` (14 only at the end of line 5).
- Never highlight the actual cubes the beam cuts as a countable set before the answer.
- On-screen maths ≥ 48 px, `\dfrac`, stage above Y ≈ 860, rows end before X = 1880. Each equation row stays when the next arrives.

## Scenes
**intro**: frame 0 shows Figure 1 with the grid, no laser. L1: small tag `6 × 10 × 15 = 900`, then the laser shoots START → FINISH. L2: tag "misses more than 850" beside the box; the grid dims, the beam stays.

**question**: the full prompt card at the top (all of it from L1), Figure 1 below left, choice row A–E. L1: side labels 6, 10, 15 pulse on their words. L2: laser draws. L3: "through the inside" gets the highlight sweep.

**asked**: L1 name only. L2: a pulse of light runs along the laser. L3, L4: right side (X ≥ 1150), two small close-ups of a unit square seen face-on, one per line: left one with the beam through its inside, green tick "counts"; right one with the beam touching only its corner point, red cross "doesn't count". In the close-ups the beam must continue outside the square.

**try1**: Countdown 5, prompt, box and choices visible.

**sol1-walls**: Figure 1 left, sum on the right from X ≥ 1150.
- L1: the START cube (0..1 in each direction) glows, `1`.
- L2: one purple sheet at l = 1 (parallelogram through the box) flashes, tag "wall".
- L3: six layers across the 6 side tint alternately, then five orange sheets at h = 1..5; `+ 5`.
- L4: nine blue sheets at d = 1..9, `+ 9`, then fourteen purple at l = 1..14, `+ 14`. Show one colour at a time (the earlier ones fade), or it becomes a tangle.
- L5: a light point travels the beam from START to FINISH; tag "every wall, once".
- L6: `1 + 5 + 9 + 14 = 29`, then a "?" beside it.

**sol1-double**: flat close-up looking along the 15 side at the halfway point: a big plus sign made of one orange wall (horizontal, h = 3) and one blue wall (vertical, d = 5), four cubes seen as squares of 220 px around it. The beam goes through the centre with slope 6 up per 10 across, from the lower-left square to the upper-right one.
- L1: beam draws to the centre, which flashes. L2: both walls pulse, "2 walls", then only the upper-right square lights, "1 new cube"; the other two squares get a grey "only touched". L3: the close-up shrinks away and the empty track line draws, START and FINISH labelled, a point running along it.

**sol1-match**: Figure 2.
- L1: orange ticks land with `\dfrac16 … \dfrac56` (label only the first and last), then blue ticks with `\dfrac1{10} … \dfrac9{10}`.
- L2: "2 divides 6 and 10"; ring at 1050, label `\dfrac12 = \dfrac36 = \dfrac5{10}`, tally "1".
- L3: purple ticks land; "5 divides 10 and 15"; rings at the fifths, labels `\dfrac15 \dfrac25 \dfrac35 \dfrac45`, tally "4".
- L4: "3 divides 6 and 15"; rings at the thirds, `\dfrac13 \dfrac23`, tally "2".
- L5: all seven rings pulse left to right (618 810 906 1050 1194 1290 1482), tag "never all three".
- L6: `1 + 4 + 2 = 7`. L7: `29 − 7 = 22`, answer badge "C 22", chime at END.

**sol2-clock**: Figure 1 small at the left, a big clock/stopwatch "30 s" on the right.
- L1: stopwatch runs 0 → 30 as the light point travels. L2: `30 = 6 × 5 = 10 × 3 = 15 × 2`.
- L3: `30 ÷ 6 = 5`, orange "walls at 5, 10, 15, …". L4: `30 ÷ 10 = 3`, blue "3, 6, 9, …", then `30 ÷ 15 = 2`, purple "2, 4, 6, …". L5: tag "each cube ↔ the moment the beam leaves it"; the point stops at FINISH, "30".

**sol2-count**: number grid 1–30, 3 rows of 10, cells 130 × 110 px, left edge X = 310, top Y = 250, digits 52 px.
- L1: each cell gets short colour bars at its bottom: purple for multiples of 2, blue of 3, orange of 5; 30 gets all three plus a "finish" flag.
- L2: the cells without a bar go pale red. L3: they pop on their words: 1 7 | 11 13 17 19 | 23 29; "8 numbers".
- L4: `30 − 8 = 22`, light chime at END. L5: small chip "30 = smallest number that 6, 10 and 15 all divide".

**shortcut**: the track again, now WITH a finish post at X = 1770 (all three colours).
- L1: finish post lands, tag "finish = an exit too". L2: `6 + 10 + 15 = 31`.
- L3: `31 − 2 − 5 − 3 = 21`; under each number its pair: "6 & 10", "10 & 15", "6 & 15" in their colours.
- L4: finish post: `+ + +` then `− − −`, it fades out. L5: it comes back, `21 + 1 = 22`.

**traps**: one card per choice, red cross, each with its sum. A small green "C 22" chip stays.
- E: `6 + 10 + 15 = 31`, "matches never taken off". D: `29 − 4 = 25`, "the matches at 1/2 and thirds are still in".
- B (L3, L4): `29 − 2 − 5 − 3 = 19`; on L4 the finish post with "not in the 29". A: `6 + 10 = 16`, the 15 side greyed out.

**variant**: a new box, same oblique directions, 9 along l, 6 depth, 4 up, scale 62: `X = 180 + 62·(l + 0.5·d)`, `Y = 700 − 62·(h + 0.3·d)`; START (180,700), FINISH (924,340). Labels 9 (bottom), 4 (left), 6 (slanted right edge). L2: beam draws; text "4 by 6 by 9 box. How many unit cubes does the beam pass through?"

**try2**: Countdown 5, variant box and text visible.

**variant-answer**: L1 `1 + 3 + 5 + 8 = 17`. Then a track like Figure 2 (same X formula): orange k/4: 690 1050 1410; blue k/6: 570 810 1050 1290 1530; purple k/9: 490 650 810 970 1130 1290 1450 1610. L2 ring at 1050 (orange + blue), `− 1`. L3 rings at 810 and 1290 (blue + purple), `− 2`. L4 orange and purple rows pulse, no rings; "4 & 9: no match". L5 `17 − 3 = 14`, chime at END.

**recap**: L1 the plus-sign close-up small: "1 wall → 1 new cube", "2 walls together → still 1". L2 rule row: "add the sides − biggest number that divides each pair", under it `31 − 2 − 5 − 3 = 21`. L3 the row grows "+ biggest number that divides all three", `21 + 1 = 22`. L4 `<SignOff start={at(scene, 3, 0.1)} text="See you at the next one!" />` (`at` is 0-based).

## Thumb
Chip "AMC 10 Practice". Hook: **"Corner to Corner"** (last "Corner" in red). Figure: Figure 1 big, with the unit grid and the green laser running through and sticking out a little past both ends. No numbers, no ticks, no walls, no choices.

Title + hook pairs considered:
1. **One Diagonal, 900 Cubes: How Many Does It Cut? | AMC 10 Math + "Corner to Corner"**: chosen; two numbers with a big gap make a guess irresistible, and "diagonal" and "cubes" are the search words.
2. One Laser, 900 Cubes: How Many Get Hit? | AMC 10 Geometry + "Straight Through": runner-up; livelier, but nobody searches "laser".
3. 6 by 10 by 15 Box: How Many Cubes in a Line? | AMC 10 + "One Shot"
4. Can You Count the Cubes on This Diagonal? | AMC 10 Geometry + "900 Inside"
5. The Two-Walls Trap in a Box of Cubes | AMC 10 Counting + "Count Every Hit"
Query test: "diagonal through unit cubes", "box diagonal cubes gcd AMC 10", "how many cubes does a diagonal pass through": words are in the title and the first lines of the description.
