# Build brief: 2026-12-28-divisor-sums-of-4320

Question `amc_practice_amc10_number_theory_template:c1-129` (AMC 10, level 4). Answer **C = 12** (index 2). Variant (divisors of 3600) answer **20**.
Parent: `2026-12-14-divisor-sums-1296`. Reuse its divisor grid, green / grey row bands, sum panel and 108 bracket grid.
`narration.json` (55 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each
reveal line (sol1-count L3, variant-answer L3). `caption_digits` is on. The bank has no figure; nothing here is a length or an area.

Prompt (verbatim): "For how many positive divisors \(d\) of \(2^5 \cdot 3^3 \cdot 5\) is the sum of the positive divisors of \(d\) odd?"
Choices: A \(6\), B \(8\), C \(12\), D \(16\), E \(24\).

## What differs from the parent
- The number is `2^5 · 3^3 · 5 = 4320`, not 1296. THREE primes, so rows are the odd divisors (with and without a 5), not only powers of 3.
- Grid is 6 columns x 8 rows (48 cells), not 5 x 5. Two green rows (1 and 9), not three. 3^4 = 81 does not exist here.
- New: the 5 pairs up the terms (d with 5d); a third bracket `1 + 5 = 6`. Row example is 9 -> 18 (sum 39, odd), not 27 -> 54.
- All traps and the variant are new (parent's traps 9, 15, 16, 25 and its variant 2000 are gone). 16 is a choice in both, with a DIFFERENT story here.

## Shared visual: the divisor grid
Cells 130x66, gap 8, all the same size, 48 px digits. Column headers `1 2 4 8 16 32` (caption "powers of 2", primary green) 70 px above the grid.
Row labels in the 150 px left of the grid (secondary purple), in this order: `3^0, 3^1, 3^2, 3^3, 3^0·5, 3^1·5, 3^2·5, 3^3·5`; a small gap or a
"with a 5" tag may separate rows 4 and 5. Full-stage position: top-left (560, 200), so it ends at (1380, 784).
With a right panel: top-left (200, 200), ends at x = 1020; panel x 1080 to 1860. Do not scale it down (digits would fall under 48 px).
```
        1     2     4     8    16    32
 1      1     2     4     8    16    32
 3      3     6    12    24    48    96
 9      9    18    36    72   144   288
27     27    54   108   216   432   864
 5      5    10    20    40    80   160
15     15    30    60   120   240   480
45     45    90   180   360   720  1440
135   135   270   540  1080  2160  4320
```
Odd = green tint, even = grey. Red only for traps. No sigma symbol, no "mod".

## Not on screen too early
- Before sol1-grid: only the number tile, blank "?" divisor chips, the prompt card, the choice row and the `1 + 2 + 4 = 7` example. No grid, no 48.
- 4320 not before asked L0 (the tile shows `2^5 · 3^3 · 5`).
- Green bands: rows 1 and 9 not before sol1-odd L7. sol1-count L2 shows `2 × 6 = ?`; 12 and the tick on C only at L3.
  Cell 12 (row "3", column "4") is an ordinary cell: never highlight it.
- `3600 = 2^4 × 3^2 × 5^2` not before variant-answer L0; L2 shows `5 × 2 × 2 = ?`; 20 only at L3. The variant card has no choices.

## Scenes
- **intro** L0: big tile `2^5 · 3^3 · 5`, five blank "?" divisor chips fanned out, each with an "odd or even?" bubble. On screen from frame 0.
- **question**: L0 full prompt card and choice row in (must be up by ~8 s). L1 highlight the number. L2 highlight "positive divisors d", then
  "sum of the positive divisors of d", then "odd". L3 each choice pulses as it's read.
- **asked**: L0 `2^5 · 3^3 · 5 = 4320`. L1 chip `4` drops out of the tile. L2 `1 + 2 + 4 = 7`, tag "odd: counts".
- **try1**: countdown 5, prompt card and choices visible.
- **sol1-grid** (grid full-stage): L0 prime tiles `2 2 2 2 2`, `3 3 3`, `5`. L1 column headers with exponents 0 to 5, "6 choices".
  L2 row labels and first column (1, 3, 9, 27, then 5, 15, 45, 135). L3 `4 × 2 = 8` rows, cells fill, `6 × 8 = 48` divisors.
- **sol1-odd** (grid left, panel right): L0 first column outlined as the spine. L1 rows `1`, `1 + 3 = 4`. L2 `1 + 3 + 9 = 13`, `27: 40`.
  L3 `1 + 5 = 6`, `15: 24`. L4 `45: 78`, `135: 240`; the four rows with a 5 get "even" tags. Keep all 8 sums in one panel table
  (1, 4, 13, 40, 6, 24, 78, 240).
  L5 rule card "odd number of odd terms = odd sum" with three dots 1, 3, 9 beside it. L6 the terms of 45 as pairs `1–5`, `3–15`, `9–45`.
  L7 rows 1 and 9 turn green, the other six grey. L8 arrow `× 2` from 9 to 18; new divisors 2, 6, 18 as grey "even" pills.
  L9 `18: 1 + 2 + 3 + 6 + 9 + 18 = 39`, tag "odd, like 13"; the whole 9 row pulses green.
- **sol1-count** (grid full-stage): L0 rows 1 and 9 green, the rest at 30%. L1 brace over the columns "6 choices". L2 `2 × 6 = ?`. L3 `= 12`, tick on C.
- **sol2**: L0 tag `108 = 2^2 × 3^3`, "one of our divisors", grid 3 columns x 4 rows, cells 130x90. L1 headers 1, 2, 4 and 1, 3, 9, 27 as read.
  L2 `(1 + 2 + 4) × (1 + 3 + 9 + 27)`. L3 `7 × 40 = 280`, 40 and 280 tagged even. L4 card `odd × odd = odd`, `even × anything = even`.
  L5 `1 + 2 + 4 + …`: 1 green, the rest grey, "always odd". L6 `1 + 3 + 9 + …`: all green. L7 chips "power of 3: 0 or 2" (1 and 3 crossed).
  L8 third bracket `(1 + 5) = 6`, grey "even", crossed out. L9 `6 × 2 × 1 = 12`, labelled twos, threes, five. L10 card "several primes: one bracket each".
- **traps** (grid left without a scale change; choice row at the top of the right panel, sums under it):
  L0 E red, rows 1, 9, 5, 45 outlined, `6 × 2 × 2 = 24`. L1 `5: 1 + 5 = 6`, "even". L2 A red, only row 1 outlined (6 cells).
  L3 the six square cells 1, 4, 16, 9, 36, 144 outlined, `3 × 2 = 6`. L4 `2: 1 + 2 = 3`, "not a square, odd sum".
  L5 B red, first column outlined (8 cells), `3: 1 + 3 = 4`, "even". L6 D red, first two columns outlined, `8 × 2 = 16`.
  L7 cell 3 glows red; card "odd SUM, not odd divisor".
- **variant** L0: card "For how many positive divisors \(d\) of \(3600\) is the sum of the positive divisors of \(d\) odd?" **try2**: same card, countdown 5.
- **variant-answer**: L0 `3600 = 2^4 × 3^2 × 5^2`. L1 chips "power of 3: 0 or 2", "power of 5: 0 or 2" (1 crossed), "2 choices" each.
  L2 "power of 2: 0 to 4", `5 × 2 × 2 = ?`. L3 `= 20`.
- **recap**: L0 rule card "odd sum = an odd number of odd terms". L1 "every odd prime: even power · twos: anything".
  L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again!" />`.

## Traps in one line each
A 6: only the powers of 2 (row 9 forgotten), or only the squares (3 × 2) · B 8: the odd divisors themselves (4 × 2) ·
D 16: those 8 and their doubles (8 × 2) · E 24: the 5 left in (6 × 2 × 2). A and E's stories are from the bank's notes; B and D are ours ("what you'd get if").

## Thumb
Chip "AMC 10 Practice", hook **"Add Them Up!"** ("Up!" red; shares no word with the title). Figure: the intro tile `2^5 · 3^3 · 5` with "?" divisor
chips fanned out. No grid, no 48, no choices, no answer.

## As built
(After review: sol1-grid shows the number tile in L0 and 2^0 to 2^5 under the headers in L1; sol2 L8 has a red "no fives" pill instead of a strike, the 108 grid stays through L8, and L9's
`6 × 2 × 1 = 12` stays above L10's card; trap lines stack two at a time in the right panel; the sum 39 sits on its own row.)
Grid cells 130x66, gap 8; full-stage at (560,200), left at (200,200), odd cells tinted green. sol1-odd: the sums table sits in the right panel (rows aligned with the grid rows), hides for the L5/L6 rule and pairs cards, returns at L7 ("in this column"), then L8/L9 show `9 -> 18`. sol1-count has a vertical choice column at x 1440 and the 12 badge at (1720, 770). traps: choice row at the top of the right panel. Thumb: tile `2^5 · 3^3 · 5`, five "?" chips with "odd?" pills, hook "Add Them Up!".
