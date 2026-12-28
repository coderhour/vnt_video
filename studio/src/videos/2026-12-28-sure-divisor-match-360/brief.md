# Build brief: 2026-12-28-sure-divisor-match-360

Question `amc_practice_amc10_counting_template:c1-630` (AMC 10, level 5). Answer **C = 7** (index 2). Variant (divisors of 60) answer **5**.
Parent: `2026-11-30-divisor-ladders-360` (same number, asks for the LARGEST set with no divisor pair, answer 6). Reuse its grid, layers and staircase code.
`narration.json` and `verify.py` are the contract. `caption_digits` is on. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the
question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "What is the fewest positive divisors of \(360\) you must choose to be sure that one chosen divisor divides another chosen divisor?"
Choices: A \(5\), B \(6\), C \(7\), D \(12\), E \(13\).

## What differs from the parent
- Asks for the fewest picks that GUARANTEE a match: longest dodge (6) + 1 = 7. The parent's answer 6 is now trap B; tick and green go on **C = 7**.
- New word on screen: "match" (one divides the other). The parent's "team" wording is gone; say "picks" and "dodge".
- Parent leftovers to remove: choices 4-8, badge "6 ✓", "at most 6 / 7 can't work", the "7 layers" and "no repeated prime" trap cards, the 840 variant,
  the "Possible / Not possible" buttons, the old sign-off.
- Traps, variant (60), intro and recap are new. sol1-grid is unchanged.

## Not on screen too early
- Staircase circles and "6 dodge": not before sol1-build. The intro and question show the grid without picks.
- Tick or green on C, and a result badge "7": not before sol1-build L7. sol1-bound may show "7 picks -> always a match", then "fewer?"; no tick there.
- Variant: columns not before variant-answer L1; badge "5" not before the end of L4 (show `4 + 1 = ?` until then).
- Never write "antichain", "Dilworth", "poset", "pigeonhole".

## Figure A: the doubling grid (360)
6 columns x 4 rows, cell 130 w x 110 h, box x 330-1110, y 190-630 (centred alone: x 570-1350). Row x1 at the BOTTOM ("doubles as it goes up").
- y 520-630 "x1": 1, 3, 5, 9, 15, 45 (bold, `#7b61ff`) · y 410-520 "x2": 2, 6, 10, 18, 30, 90
- y 300-410 "x4": 4, 12, 20, 36, 60, 180 · y 190-300 "x8": 8, 24, 40, 72, 120, 360
Row labels at x ~ 260. Right panel x 1180-1880. Equal cells, columns in increasing order.

## Figure B: the layers (360)
Centred rows of chips (~110x70, gap 16), "layer k" at x ~ 260, y = 150, 245, 340, 435, 530, 625, 720:
1 | 2, 3, 5 | 4, 6, 9, 10, 15 | 8, 12, 18, 20, 30, 45 | 24, 36, 40, 60, 90 | 72, 120, 180 | 360. Size tags 1, 3, 5, 6, 5, 3, 1 at the right.

## Figure C: the grid for 60
4 columns x 3 rows, cell 130x110, box x 330-850, y 250-580, x1 at the bottom: 1, 3, 5, 15 · 2, 6, 10, 30 · 4, 12, 20, 60. Panel x 950-1880.

## Scenes
- **intro**: L0 Figure A faint from frame 0; headline "Divisors of 360: when MUST one divide another?"; empty pick slots with "?" (more than 7, or an open row, so the slots don't give a count).
- **question**: L0 the card enters, full prompt. L1 "divisors of 360" marked. L2 "fewest" and "to be sure" marked. L3 choice chips A-E light as read.
- **asked**: L0 chips 8 and 45, `8 \times 45 = 360`. L1 chips 4 and 12, arrow 4 -> 12, tag "match". L2 "2 picks: lucky" next to "to be sure: plan for the unluckiest".
- **try1**: PauseCard, question and choices visible.
- **sol1-grid** (as parent): L1 `360 = 8 \times 45`, `8 = 2\times2\times2`, "45 is odd". L2 "divisor = odd divisor of 45 x some twos". L3 bottom row cell by cell. L4 rows x2, x4, x8 rise. L5 `6 \times 4 = 24`, "each once".
- **sol1-bound**: L0 column 3, 6, 12, 24 amber. L1 arrows up it, "smaller divides bigger". L2 tag "same column -> match" on two of its cells. L3 seven tokens into six column slots, the 7th doubles up and both flash. L4 "7 picks -> always a match" and "fewer?".
- **sol1-build**: L0 six empty slots, one per column. L1 arrow column 3 -> column 9 "3 divides 9". L2 rule card "smaller odd number -> MORE twos". L3 circle 8, 12, 20. L4 circle 18, 30, 45 (staircase).
  L5 12 = 2·2·3 (2 twos) vs 30 = 2·3·5 (1 two), "12 can't divide 30". L6 "6 picks: no match", then `6 + 1 = ?`. L7 `= 7`, tick on C, chime.
- **sol2**: L0-L1 `360 = 2\cdot2\cdot2\cdot3\cdot3\cdot5`, "6 prime factors". L2 12 = 2·2·3 inside 36 = 2·2·3·3. L3 12 (2·2·3) vs 18 (2·3·3), crossed both ways, "same count -> no match".
- **sol2-layers**: L1 layers 0-1. L2 layer 2. L3 layer 3. L4 layers 4-6 and the size tags, layer 3 glows. L5 layer 3 chips land in the staircase cells of a small Figure A, then `6 + 1 = 7`. L6 pills "layers: find the dodge fast" / "grid: nobody dodges longer".
- **traps** (red cards):
  - L0-L1 A 5: chips 8, 9, 5, 12; every other divisor greyed "would match"; `4 + 1 = 5`; next to it layer 2 (4, 6, 9, 10, 15) "5 picks, still no match"; stamp "stuck ≠ longest".
  - L2 B 6: the six staircase picks, "still no match", "+1 forgotten".
  - L3 D 12: Figure A, each column cut into (x1, x2) and (x4, x8), brackets, e.g. 1-2 and 4-8; `6 \times 2 = 12` pairs.
  - L4 E 13: `12 + 1 = 13`, "sure, but not the fewest". L5 the brackets merge into whole columns, `6 + 1 = 7`.
- **variant**: card "Fewest divisors of 60 to be sure one divides another?", no choices. **try2**: PauseCard with that card.
- **variant-answer**: L0 `60 = 4 \times 15`, "15 is odd". L1 Figure C, bottom row 1, 3, 5, 15, then the rows above. L2 `60 = 2\cdot2\cdot3\cdot5`, "4 prime factors", "middle: layer 2".
  L3 circle 4, 6, 10, 15 (one per column: 4 in column 1, 6 in 3, 10 in 5, 15 in 15), "no match". L4 `4 + 1 = ?`, then `5`, chime.
- **recap**: L1 "longest dodge + 1". L2 small Figure B with layer 3 glowing, small Figure A with its columns outlined. L3 `<SignOff text="See you at the next one!" />`.

## Traps in one line each
A 5: stuck at 8, 9, 5, 12, plus one · B 6: longest dodge, no plus one · D 12: twelve matching pairs · E 13: twelve pairs plus one (sure, not the fewest).

## Thumb
Chip "AMC 10 Practice", hook **"Sure Yet?"** ("Yet?" red); shares no word with the title "How Long Can You Dodge? Divisors of 360 | AMC 10 Counting".
Figure: divisor chips 4, 9, 10, 24 scattered (>= 56 px) with one red arrow 4 -> 24 and an open "+ ?" chip. No grid columns, no 7, no choice row.

## As built
Scenes follow the plan above. Layout notes: sol1-build chips A-E sit under the grid (x 330, y 730), Answer badge at (1650, 650); traps D/E/L share one Figure A (pairs rects -> whole columns), RedCard D/E at x 1200;
recap shows layers 2-4 (layer 3 glowing) left and the small grid with outlined columns right. Thumb: "Sure Yet?" with chips 4, 9, 10, 24, arrow 4 -> 24, "+ ?". After review: the six slots above the grid fill with the picks in sol1-build; layer note reads "layer number = how many prime factors"; trap D's `6 x 2 = 12 pairs` (y 350) stays through trap E; recap box "To be sure: longest dodge + 1" from frame 0.
