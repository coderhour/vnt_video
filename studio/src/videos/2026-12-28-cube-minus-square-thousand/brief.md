# Build brief: 2026-12-28-cube-minus-square-thousand

Question `amc_practice_amc10_number_theory_template:c4-058` (AMC 10, level 4). Answer **E = 18** (index 4). Variant (x³ + x² divisible by 400, 0 ≤ x ≤ 399) answer **30**.
Parent: `2026-12-21-three-gates-360`. `narration.json` and `verify.py` are the contract. App-only repeat: build scenes + Thumb, no full render.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many integers \(x\) with \(0\le x\le999\) is \(x^3-x^2\) divisible by \(1000\)?"
Choices: A \(4\), B \(6\), C \(9\), D \(12\), E \(18\).

## What differs from the parent
- **Two** gates, **8 | 125**, not three (no 9, no 5 gate). The expression is `x^3 - x^2 = x^2(x-1)`: variable x, range 0 to 999, and 0 counts.
- The square now changes BOTH gates (a square doubles the prime count). Solution 1 lists the big gate's 40 + 8 numbers; there are no last digits and no blocks of 90.
- New hook (376), traps, variant and sign-off. Nothing with n, 360, 32, 24, 19 or 11 from the parent may stay.

## Recurring figure: the gate machine
Expression card on top (centre 960, y 190, `x^2(x-1)`), two rounded gate boxes 260x180 at centres x = 620 and x = 1300, y = 440: "8" (outline `#0cc281`)
and "125" (outline `#7b61ff`), the word AND between them at x = 960. Under each gate at y = 640 a row of pass chips (chip 100 wide, 12 gap):
gate 8 `0 1 4`; gate 125 `0 1 25 50 75 100` (660 wide, so x 970 to 1630: clear of the gate 8 row at 458 to 782).
Pass `#21c45d`, fail and trap `#ef4343`. Label chips "remainder ÷ 8", "remainder ÷ 125"; never write "mod" or "≡".

## Not on screen too early
- `x^2(x-1)` not before sol1-factor L0. Gates 8 and 125 not before sol1-split.
- Gate 8 chips not before sol1-eight (1 on L2, 0 and 4 on L5). Gate 125 chips not before sol2-multiply L1; in sol1-big say "remainder 1" and "multiple of 25".
- 15 not before sol1-count L3. 18 (outside the choice row) or a tick on E not before the end of sol1-count L7. No running counter.
- 376 is shown in the intro only as an example; the winners 1, 376, 876 are not marked before sol1-count L6.
- Variant chips not before variant-answer L2 / L4, 30 not before the end of L5, and never in try2.

## Scenes
- **intro**: frame 0 a big tile `376`. L0 `376^3 - 376^2`. L1 `= 53{,}016{,}000`, the last three zeros in primary, tag "53,016 × 1000", then "how many others?".
- **question**: L0-L1 the full question card builds. L2 the five choices. L3 holds.
- **asked**: L0 highlight `0 ≤ x ≤ 999`; `0^3 - 0^2 = 0 = 0 \times 1000` with a tick. L1 a strip 0, 1, 2, …, 999 (none coloured) shrinks away.
- **try1**: question card + countdown.
- **sol1-factor**: L0 `x^3 - x^2`, both terms glow, x² slides out: `x^2(x-1)`, boxed. L1 two rows: `10^3 - 10^2 = 1000 - 100 = 900` and `10^2 \times 9 = 900`, tick.
- **sol1-split**: L0 `1000 = 8 \times 125`, under it `2 \times 2 \times 2` and `5 \times 5 \times 5`. L1 the gate machine appears; small note "no shared prime, so passing both is enough".
- **sol1-eight** (gate 8 zoomed, boxes `x` and `x-1` side by side):
  - L0 "even" badge hops once between the boxes. L1 three empty slots "2 2 2"; the odd box goes grey.
  - L2 case card "x odd": `x-1` fills all three slots, chip **1** (x = 9: 9 - 1 = 8 may sit beside it).
  - L3 case card "x even": x token copied twice for `x^2`, "twice as many 2s".
  - L4 `x` with 2·2 → `x^2` with 2·2·2·2, slots full, tick; then `x` with one 2 → `x^2` with 2·2, one slot empty, red.
  - L5 "x is a multiple of 4": chips **0** and **4** pop (4 gets its own beat, it is trap D's missing one); gate 8 shows `0 1 4`.
- **sol1-big** (gate 125, same layout with three slots "5 5 5"): L0 the slots, one "×5" badge that can't sit on both boxes. L1 `x-1` fills all three, "remainder 1".
  L2 `x^2` = two copies of x. L3 one 5 → two 5s, slot empty, red; two 5s → four 5s, tick, "x is a multiple of 25".
- **sol1-count**: left panel, grid of the multiples of 25, 8 columns x 5 rows, cells 120x72 with a small remainder ÷ 8 under each number
  (rows start 0, 200, 400, 600, 800; the column's remainder is 0 to 7, so the header row 0 1 2 3 4 5 6 7 says it once). x 90 to 1050, y 220 to 640.
  - L0 the 40 cells fill in, "40 numbers". L1 "+25 = 3 × 8 + 1", header remainders fill 0 to 7. L2 columns 0, 1, 4 turn green (first row 0, 25, 100). L3 `5 \times 3 = 15`.
  - L4 right panel (x 1180 to 1800), eight rows `1, 126, 251, 376, 501, 626, 751, 876`, tag "125k + 1", "8 numbers, none a multiple of 25". L5 remainders `1, 6, 3, 0, 5, 2, 7, 4` fill in.
  - L6 rows 1, 376, 876 turn green. L7 376 pulses (intro tile returns), then `15 + 3 = 18`.
- **sol1-answer**: chip "18 · E", choice E green, chime at the end of L0.
- **sol2-prints**: L0 the gate machine with empty chip rows. L1 example fingerprint card `376 → (0, 1)` with labels ÷8, ÷125. L2 two cards, same fingerprint → "difference = multiple of 1000", both between 0 and 999, red cross.
  L3 `8 \times 125 = 1000` fingerprints ↔ 1000 numbers.
- **sol2-multiply**: L0 chips `0 1 4`, count 3. L1 chips `0 25 50 75 100` then `1`, count 6. L2 one chip lifted from each gate and joined, `(0, 1) → 376`. L3 `3 \times 6 = 18`, tick. L4 card "quick gates? multiply".
- **traps** (four cards, red outline; the missed chips are red dashed slots):
  - L0 card D `2 \times 6 = 12`, chip 4 missing at gate 8. L1 `100 ÷ 8 → remainder 4`, `100^2 \times 99 = 990{,}000 = 990 \times 1000`, tick.
  - L2 card B `3 \times 2 = 6`, gate 125 has only 0 and 1. L3 `25^2 = 625 = 5 \times 125`, tick on "125 divides x²", cross on "125 divides x".
  - L4 card C `3 \times 3 = 9`, gate 125 has 0, 1, 25; slots 50, 75, 100 missing. L5 card A `2 \times 2 = 4`, both gates only 0 and 1.
- **variant**: L0 `x^3 + x^2`, the plus flashes. L1 "0 ≤ x ≤ 399, divisible by 400". **try2**: that card + countdown.
- **variant-answer**: L0 `x^2(x+1)`, `400 = 16 \times 25`, gates 16 | 25. L1 "16 = 2·2·2·2: two 2s in x are enough" beside "x a multiple of 4", and "x + 1 a multiple of 16".
  L2 chips `0 4 8 12` + `15`, count 5. L3 "25 = 5·5: one 5 in x is enough", "x + 1 a multiple of 25". L4 chips `0 5 10 15 20` + `24`, count 6. L5 `5 \times 6 = 30` on "thirty", chime.
- **recap**: L0 three cards "Factor", "Split into gates", "Square = twice the primes" (two 5s become four). L1 `<SignOff start={at('recap', 1, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 4: only remainders 0 and 1 at both gates (2 × 2) · B 6: asks 125 to divide x, not x² (3 × 2) · C 9: adds 25 but misses 50, 75, 100 (3 × 3; our story, the bank has none) · D 12: misses remainder 4 at gate 8 (2 × 6).

## Thumb
Chip "AMC 10 Practice", hook **"Who Else Does This?"** ("This?" red). Figure: `376^3 - 376^2` over `= 53{,}016{,}000`, the last three zeros in primary.
No factored form, no gates, no 18. Shares no key word with the title.

## As built
Scenes follow this brief. sol1-eight/sol1-big use token rows (x -> x^2) instead of the case cards; sol1-count grid rows are 64 px with the remainder header once; the traps are four stacked cards; Thumb as briefed.
After review: intro is two short lines (238 frames, hold -0.7); traps are two 200 px and two 128 px cards, forgotten chips dashed but not struck, trap B says "x a multiple of 125" in words;
variant-answer runs top to bottom (gate, factors, rule, chips, count); recap card 3 = "Squaring doubles each prime's count".
