# Build brief: 2026-12-28-cube-minus-itself-thousand

Question `amc_practice_amc10_mixed_template:c4-069` (AMC 10, level 4). Answer **C = 15** (index 2). Variant (n³ − 4n divisible by 200, 1 ≤ n ≤ 200) answer **12**.
Parent: `2026-12-28-cube-minus-square-thousand`. `narration.json` and `verify.py` are the contract. App-only repeat: build scenes + Thumb, no full render.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many integers \(n\) with \(1 \le n \le 1000\) is \(n^3 - n\) divisible by \(1000\)?"
Choices: A \(6\), B \(12\), C \(15\), D \(24\), E \(30\).

## What differs from the parent
- Same two gates **8 | 125**, but the expression is `n^3 - n = (n-1)n(n+1)`: three numbers in a row, **no square** ("squaring doubles the factors" is gone). Variable n, range 1 to 1000.
- Pass lists: gate 8 `0 1 3 5 7` (five), gate 125 `0 1 124` (three). The big gate now comes first.
- Solution 1 lists 24 numbers around the multiples of 125 and splits them odd / even (12 + 3). No grid of multiples of 25.
- Answer is choice C, not E. New hook (499), traps, variant, sign-off. No x, 999 as range end, 18, 9, 4, 25/50/75/100 chips or 400 from the parent may stay.

## Recurring figure: the gate machine
Expression card on top (centre 960, y 190, `(n-1)\,n\,(n+1)`), two rounded gate boxes 260x180 at centres x = 620 and x = 1300, y = 440: "8" (outline `#0cc281`)
and "125" (outline `#7b61ff`), the word AND between them at x = 960. Under each gate at y = 640 a row of pass chips (100 wide, 12 gap):
gate 8 `0 1 3 5 7` (548 wide: x 346 to 894); gate 125 `0 1 124` (324 wide: x 1138 to 1462).
Pass `#21c45d`, fail and trap `#ef4343`. Label chips "remainder ÷ 8", "remainder ÷ 125"; never write "mod" or "≡".

## Not on screen too early
- `n(n^2-1)` not before sol1-factor L0, `(n-1)n(n+1)` not before L2. Gates not before sol1-split.
- Gate chips not before sol2-multiply (8 on L0, 125 on L1); in Solution 1 use words ("n odd", "multiple of 8", "125 and its neighbors").
- 24 (outside the choice row) not before sol1-count L2; 12 not before L3. The sum on L5 reads `12 + 3 = ?`.
- 15 (outside the choice row) or a tick on C not before the end of sol1-answer L0. No running counter.
- 499 is an example in the intro only; other winners are not marked before sol1-count L3.
- Variant chips not before variant-answer L2 / L4, 12 not before the end of L5, and never in try2.

## Scenes
- **intro**: frame 0 a big tile `499`. L0 `499^3 - 499`. L1 `= 124{,}251{,}000`, the last three zeros in primary, tag "124,251 × 1000", then "how many others?".
- **question**: L0-L1 the full question card builds. L2 the five choices. L3 holds.
- **asked**: L0 `1^3 - 1 = 0 = 0 \times 1000` with a tick. L1 a strip 1, 2, 3, …, 1000 (none coloured) shrinks away.
- **try1**: question card + countdown.
- **sol1-factor**: L0 `n^3 - n`, then `n(n^2-1)`. L1 `n^2-1` morphs: `n(n-1)(n+1)`. L2 n slides to the middle: `(n-1)\,n\,(n+1)`, boxed, three steps labelled "three in a row".
  L3 two rows: `4^3 - 4 = 64 - 4 = 60` and `3 \times 4 \times 5 = 60`, tick.
- **sol1-split**: L0 `1000 = 8 \times 125`, under it `2 \times 2 \times 2` and `5 \times 5 \times 5`. L1 the gate machine appears; small note "no shared prime, so passing both is enough".
- **sol1-big** (gate 125 zoomed, boxes `n-1`, `n`, `n+1` side by side, three empty slots "5 5 5"):
  - L0 the slots. L1 a number line 0 to 10, ticks at 0, 5, 10 marked, bracket "5 apart"; a window covering three neighboring numbers slides over it and never covers two marks (step by whole numbers).
  - L2 one box fills all three slots, "multiple of 125". L3 a mark 125k on a line with its neighbors: three green spots "one below", "125k", "one above".
- **sol1-eight** (gate 8, same boxes, three slots "2 2 2"):
  - L0 case card "n odd": `n-1` and `n+1` get "even" badges. L1 example row `4, 5, 6` (n = 5); 4 tagged "multiple of 4".
  - L2 4 = 2·2 fills two slots, 6 = 2·3 fills one, tick, "every odd n passes".
  - L3 case card "n even": `n-1`, `n+1` go grey, "odd". L4 `n` alone has to fill all three slots: "n is a multiple of 8".
- **sol1-count**: 8 columns (x centres 190 + 220k, k = 0 to 7, so 190 to 1730; cells 170x90) by 3 rows (y 200, 310, 420): "one below", "125k", "one above".
  - L0 the middle row fills: 125, 250, 375, 500, 625, 750, 875, 1000, tag "8 multiples".
  - L1 row above: 124, 249, 374, 499, 624, 749, 874, 999; row below: 126, 251, 376, 501, 626, 751, 876, 1001; 1001 struck out in red and faded.
  - L2 a tile `1` ("right after 0") flies into the struck cell's place, tag `8 \times 3 = 24` (the 1 replaces 1001).
  - L3 the 12 odd cells turn green: 1, 125, 249, 251, 375, 499, 501, 625, 749, 751, 875, 999. "12 odd".
  - L4 the 12 even cells show a small remainder ÷ 8: 124→4, 126→6, 250→2, 374→6, 376→0, 500→4, 624→0, 626→2, 750→6, 874→2, 876→4, 1000→0. The three zeros turn green, the rest grey.
  - L5 `12 + 3 = ?` below the grid (y ~ 640).
- **sol1-answer**: `12 + 3 = 15`, chip "15 · C", choice C green, chime at the end of L0.
- **sol2-prints**: L0 the gate machine with empty chip rows. L1 example fingerprint card `376 → (0, 1)` with labels ÷8, ÷125. L2 two cards, same fingerprint → "difference = multiple of 1000", both between 1 and 1000, red cross.
  L3 `8 \times 125 = 1000` fingerprints ↔ 1000 numbers.
- **sol2-multiply**: L0 chips `0` then `1 3 5 7`, count 5. L1 chips `0 1 124`, count 3, 124 tagged "one below". L2 one chip lifted from each gate and joined, `(0, 1) → 376`. L3 `5 \times 3 = 15`, tick. L4 card "quick gates? multiply".
- **traps** (four cards, red outline):
  - L0 card B `4 \times 3 = 12`, gate 8 has 1 3 5 7, chip 0 a dashed slot. L1 `376 = 47 \times 8`, tick.
  - L2 card A `2 \times 3 = 6`, gate 8 has only 1 and 7; 0, 3, 5 dashed. L3 `125 ÷ 8 → remainder 5`; `124 = 4 \times 31`, `126 = 2 \times 63`, the twos lit, tick.
  - L4 card D `8 \times 3 = 24`, gate 8 has 0 to 7, the wrong ones 2, 4, 6 red. L5 `250 = 2 \times 125`, neighbors 249 and 251 "odd", red cross.
  - L6 card E `30`: a bar 1 to 1000 with `15`, a second bar 1001 to 2000 with `15`, the second struck out.
- **variant**: L0 `n^3 - 4n`, the 4 flashes. L1 "1 ≤ n ≤ 200, divisible by 200". **try2**: that card + countdown.
- **variant-answer** (runs top to bottom): L0 `n^3 - 4n = n(n^2 - 4) = (n-2)\,n\,(n+2)`, `200 = 8 \times 25`, gates 8 | 25. L1 "n odd: odd × odd × odd" red cross; "n even: 2 · 2 · 2" tick.
  L2 chips `0 2 4 6`, count 4. L3 brackets 2, 2 and 4 between `n-2`, `n`, `n+2`, "can't share a 5". L4 chips `0 2 23`, count 3. L5 `4 \times 3 = 12` on "twelve", chime.
- **recap**: L0 three cards "Factor", "Split into gates", "3 in a row: only one can hold a 5". L1 `<SignOff start={at('recap', 1, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 6: only remainders 1 and 7 at gate 8 (2 × 3) · B 12: only odd remainders at gate 8 (4 × 3) · D 24: every remainder passes gate 8 (8 × 3) · E 30: counts to 2000 (our story, the bank has none).

## Thumb
Chip "AMC 10 Practice", hook **"Spot the Echo!"** ("Echo!" red). Figure: `499^3 = 124{,}251{,}499`, both 499s in primary.
No factored form, no gates, no 15. Shares no key word with the title.

## As built (differs from the plan above)
- sol1-count grid: cells 150x80, column centres x = 400 + 190k (left margin holds the row labels "one below" / "125k" / "one above"), rows at y 190 / 330 / 470; remainders sit under the even cells; tags and `12 + 3 = ?` at y ~ 700.
- sol1-factor: rows stacked on the left (n^3-n, n(n^2-1), n(n-1)(n+1), boxed (n-1) n (n+1)), the n = 4 check on the right.
- traps: cards B and A fade at L4, cards D and E take their places. variant-answer: gates 8 and 25 centred at x = 620 / 1430.
- review: intro L1 is only "It's a multiple of one thousand!" ("how many others?" stays on screen); "125k" is written "multiple (of 125)"; trap cards are 336 high and forgotten remainders are red dashed slots; 125 = 15 x 8 + 5.
