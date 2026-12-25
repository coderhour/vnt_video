# Build brief: 2026-12-24-seven-drop-an-end
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-658` (level 4). Answer **30** (choice D, index 3): largest = mean + 12, smallest = mean - 18. Variant (9 numbers, down 3, up 1): **32** (24 above, 8 below).
Nearest `2026-11-29-leaving-lifts-mean` is only the same topic (NEAR). Sibling `2026-12-24-friend-leaves-mean-age` asks for the COUNT with the gap given; keep our figure (level bars) different from its friends' row.
Prompt (verbatim): "A list has \(7\) numbers. Removing the largest number makes the mean go down by \(2\). Removing the smallest number instead makes the mean go up by \(3\). What is the largest number minus the smallest number?"
Choices A-E: 5, 15, 25, 30, 35.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y = 860 on 1920x1080.

## Core figure: seven bars and a dashed mean line
Seven vertical bars, sorted; largest = violet #7b61ff, smallest = amber, five middle = green. Dashed line "old mean". No values on the bars.
Before the pause it is OFF-scale ("NOT TO SCALE" tag): draw the largest and the smallest EQUALLY far from the mean line, and the moves "down 2" / "up 3" as same-size arrows, so nothing can be measured.

## Not on screen before
- Six stay: `sol1-largest` L3. 12: L4. 18: `sol1-smallest` L2. **30 / tick on D: `sol1-smallest` L5** (L4 shows `12 + 18 = ?`). "5 apart": `sol2` L5. Test list values: `sol2` L7.
- Variant: 8 stay at `variant-answer` L1, 4 at L2, 32 at L4 (L3 shows `8 x 4 = ?`).

## Scenes
- **intro**: the seven bars with "?" on each; scissors hover over the tallest, then the shortest.
- **question**: L1 card in. L2 bars get the badge "7 numbers". L3 violet bar lifts out, mean line dips, chip "down 2". L4 violet returns, amber lifts out, chip "up 3". L5 bracket from amber top to violet top, "?". L6 choice row pulses.
- **asked**: L1 uneven bars level out at the mean line (tag "fair share"). L2 violet comes back before amber leaves. **try1**: PauseCard, countdown 5.
- **sol1-largest**: L1 dashed line labelled "old mean" (no number). L2 bars level out. L3 violet leaves, six level bars drop by 2. L4 six "2" slices are cut off, `6 x 2 = 12`. L5 the six slices stack on top of violet's own share. L6 number line: violet dot 12 above the mean.
- **sol1-smallest**: L1 violet back, amber out, six bars rise by 3. L2 `6 x 3 = 18`. L3 the gap over amber's bar is 18 deep; number line: amber dot 18 below. L4 both arrows, `12 + 18 = ?`. L5 **30**, tick on D, chime at line end.
- **sol2**: L1 two rows of six tiles. L2 five green tiles line up in both. L3 amber tile in the top row, violet in the bottom one. L4 `difference of totals = largest - smallest`. L5 mean marks 2 below, 3 above: `2 + 3 = 5`. L6 `6 x 5 = 30`.
  L7 tiles 2, 21, 21, 21, 21, 22, 32 land one by one. L8 mean 20; cover 32: 18; cover 2: 23. L9 pill "Lists nearly the same? Compare totals".
- **traps** (red cards): L1 A: 5 = gap of the means. L2 E: `7 x 5 = 35`, one tile leaves. L3-L4 C: `5 x 5 = 25`, the missing end tile glows. L5 B: `3 x 5 = 15`, only three of six tiles lit.
- **variant** / **try2**: nine bars, chips "down 3", "up 1", same-size arrows. Countdown 5.
- **variant-answer**: L1 `9 - 1 = 8`. L2 `3 + 1 = 4`. L3 `8 x 4 = ?`. L4 **32**, chime at line end.
- **recap**: L1 bars share the change. L2 distance arrow from the mean line to the missing bar. L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next list!" />`.

## Traps, one line each
A 5 = 2 + 3 | B 15 = 3 x 5 (no natural slip, shown as too few numbers) | C 25 = 5 x 5, middle numbers only | E 35 = 7 x 5.

## Thumb
Chip "AMC 8 Practice", hook **"Top or Bottom?"** (last word red). Seven bars with "?" on them, scissors at the tallest and the shortest. No 12, 18, 30, no "six stay".
