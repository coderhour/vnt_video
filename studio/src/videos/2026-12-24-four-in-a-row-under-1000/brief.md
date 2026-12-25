# Build brief: 2026-12-24-four-in-a-row-under-1000
Question `amc_practice_amc8_counting_template:c1-048`. Answer **248 (B, index 1)**. Variant (six in a row, under 500) answer **80**.
Parent: 2026-12-21-three-or-four-runs (NEAR; its ladder pieces can be borrowed, but the picture here is a sliding window).
Prompt (verbatim): How many whole numbers less than \(1000\) can be written as the sum of four consecutive positive integers?
Choices: A \(247\) · B \(248\) · C \(249\) · D \(250\) · E \(332\)

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene. Stage above y = 860, numbers >= 48 px, badge "AMC 8-style".
- Purple #7b61ff = in focus / unknown, green #0cc281 = found, red #ef4343 = trap or fails, #21c45d = correct choice. One `=` per row, no decimals.
- Question card with the A-E choice row on screen from the question scene through try1 (Countdown 5 s). try2 keeps the variant question, no choices.
- Reveal lines: the value and the choice chip appear on that line only (one strong beat + chime). Last recap line = SignOff card.
- No figure in the bank; nothing is drawn to scale before the pause.

## Main visual
A number strip with a window of 4 tiles ("the run") that slides right one tile at a time; a readout "total" under it, and later a totals list 10, 14, 18, …

## Scenes
- **intro**: four blank tiles joined by "+", a "?" total, and a tag "< 1000". No numbers on the tiles.
- **question**: prompt card; choices on L4. **asked**: L1 tiles 4 5 6 7, chip "positive: 1 or more"; L2 line "total < 1000", 1000 struck.
- **sol1-slide**: L1 window on 1 2 3 4, total 10. L2 ghost tile 0 struck red. L3 window slides to 2 3 4 5, a "+1" on each tile. L4 the four +1 merge to "+4"; list 10, 14, 18, …. L5 the list climbs, no repeats. L6 lines join each total to its starting tile (1 to 10, 2 to 14, 3 to 18).
- **sol1-top**: L1 1000 / 4 = 250. L2 four "?" tiles near a 250 mark. L3 window 249-252, total 1002, red. L4 window slides down one: total 998, green; its first tile stays "?" (it is the answer). L5 bar "starts: 1, 2, 3, …, ?". L6 reveal 248, chip B. L7 tiles 248 249 250 251.
- **sol2**: totals on a line with +4 hops. L2 10 = 8 + 2, tag "2 more than a multiple of 4". L3 last mark 998. L4 998 - 10 = 988. L5 988 / 4 = 247 steps. L6 247 + 1 = 248, the first dot lights up. L7 chip "first, last, step".
- **traps**: A 247: the last start greyed out (L1), hops against dots (L2). C 249: window 0 1 2 3, the 0 red. D 250: 1000 / 4 card (L4), window starting at 250 with "> 1000" (L5). E 332: a window of three tiles, "3, not 4".
- **variant / try2**: card with the variant question, six blank tiles.
- **variant-answer**: L1 window 1-6, total 21. L2 six +1 merge to +6. L3 21 = 18 + 3. L4 495. L5 495 - 21 = 474, 474 / 6 = 79 steps. L6 "79 + 1 = ?". L7 reveal 80.
- **recap**: sliding window with "+4" each slide; sign-off.

## Not on screen
248 as a starting tile or count before sol1-top L6; 998 before sol1-top L4; 10 / 14 / 18 before sol1-slide; 80 before variant-answer L7.

## Traps
A steps, not totals. C allows 0. D 1000 / 4. E runs of three.

## Thumb
Chip "AMC 8 Practice", hook "How Many Sums?" (last word red). Four blank tiles with "+" between them and "< 1000". No 10, no 250, no answer.
