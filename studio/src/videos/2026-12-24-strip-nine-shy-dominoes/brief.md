# Brief: 2026-12-24-strip-nine-shy-dominoes
Question `amc_practice_amc8_counting_template:c1-825`. Answer **28, choice C (index 2)**. Variant answer **41**. NEAR `2026-12-22-upright-tile-walls`; the closest look is `2026-12-21-standing-dominoes-apart` (gap markers, width table).
Prompt (verbatim): "A \(1 \times 9\) strip is covered with \(1 \times 1\) squares and \(1 \times 2\) dominoes, with no gaps or overlaps. No two dominoes may touch end to end. In how many ways can this be done?"
Choices A-E: 21, 24, 28, 34, 55.
Lines are 0-based within each scene. Show each number when its line says it, not before.
Look: one row of 9 equal cells. Square S = green `#0cc281`, domino D = violet `#7b61ff` two cells wide, gap marker = amber dashed slot. Keep tile edges visible so pieces can be counted.

## Not on screen before
- Gap markers: before `sol1-gaps` 1. Case counts 1, 8, 15, 4: only as said in `sol1-cases`.
- 28 as a result and the green chip C: before `sol1-cases` 7 (a choice only before). In sol2, 28 only at line 8 (line 7 shows `19 + 9`).
- Variant: 41 before `variant-answer` 5.

## Scenes
- intro 0: empty 1x9 strip; two dominoes slide toward each other and bounce apart above it. No filled strip.
- question 0-4: strip + prompt card; 2 shows one S and one D as swatches; 3 a touching pair D D with a red cross; 4 the choice row.
- asked 0: two S swap, tag "same". 1: D S D with a check, the S highlighted.
- try1: pause card, countdown 5, strip + prompt + choices.
- sol1-gaps 0: headers "dominoes: 0, 1, 2, 3 ...". 1: a row of S pushed apart, amber gaps before, between, after. 2: S S S with 4 gaps numbered 1-4.
  3: one D drops into a gap; a second D into the same gap gets a red cross.
- sol1-cases 0: nine S, `1`. 1: 7 S, 8 gaps, D hops through all 8, `8`. 2: 5 S, 6 gaps, two lit. 3: `6 x 5 = 30`, `30 / 2 = 15`.
  4: 3 S, 4 gaps, the empty gap hops through 4 places, `4`. 5: 1 S, 2 gaps, four D waiting, red cross; "5 dominoes = 10 spaces" red cross.
  6: `1 + 8 + 15 + 4` with no total. 7: `= 28`, choice C green, chime at line end.
- sol2 0: table row "length 1 ... 9", counts empty. 1: a strip ending in S, S lifts off, "1 shorter". 2: a strip ending in S D, both lift off, "3 shorter".
  3: arrows from one back and three back. 4: 1, 2, 3 with their strips (S / SS, D / SSS, SD, DS). 5: 4, 6. 6: 9, 13. 7: 19, then `19 + 9`. 8: 28, check.
- traps: red cards, see below; 0-4.
- variant 0-1, try2: empty 1x10 strip, swatches, "no touching". No working.
- variant-answer 0: `1`; 8 S, 9 gaps, `9`. 1: 6 S, 7 gaps, `7 x 6 / 2 = 21`. 2: 4 S, 5 gaps, two marked empty, `5 x 4 / 2 = 10`.
  3: 2 S, 3 gaps, four D, red cross. 4: `1 + 9 + 21 + 10`. 5: `41`, green, chime.
- recap 0: S row, D dropping into separate gaps. 1: SignOff "Have a great day!".

## Traps
- E 55 (0): every covering of 9, rule ignored (bank note). - D 34 (1): every covering of a strip 8 long.
- B 24 (2-3): misses the 4 ways with three dominoes, 28 - 4. Show D S D S D S = 9 spaces.
- A 21 (4): no natural slip, so show it fails: 8 + 15 = 23 is already bigger.

## Thumb
Chip "AMC 8 Practice". Hook "Keep Them Apart!" ("Apart!" red). Figure: empty 1x9 strip with two violet dominoes hovering, a spark between them. No complete covering, no count.
