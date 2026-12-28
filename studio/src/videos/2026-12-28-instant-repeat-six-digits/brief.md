# Build brief: 2026-12-28-instant-repeat-six-digits

Question `amc_practice_amc10_number_theory_template:c1-886` (level 5). Answer **B = 53** (index 1). Variant (exactly 4 digits) answer **6**.
Parent: `2026-12-01-six-digit-repeat-block` (n ≤ 50, answer 9). Reuse its decimal tape, nines rows, factor tree, divisor chips and trap cards.
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860,
maths >= 48 px, `\overline{}` for repeating blocks, badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many positive integers \(n\) does the decimal for \(\frac{1}{n}\) repeat forever from right after the decimal point with a shortest repeating block of exactly \(6\) digits?"
Choices: A \(50\), B \(53\), C \(54\), D \(63\), E \(64\).

## What differs from the parent (leftovers to delete)
- No limit on n: no "up to 50", no 1-50 list, no "goal row 1 ... 50".
- The repeat must start right after the point, so n has no factor 2 or 5: no "core", no core machine, no 1/14, no "put the 2s and 5s back" columns.
- ALL 64 divisors are counted, not listed; 99 is a divisor here and gets crossed out too (the parent stopped at 50).
- Solution 2 (primes inside) replaces the remainder clock. Choices, traps, variant, title and Thumb are new.

## Maths in one place
- 999999 = 999 x 1001 = (27 x 37) x (7 x 11 x 13); divisors 4 x 2 x 2 x 2 x 2 = 64.
- Divisors of 99: 1, 3, 9, 11, 33, 99 (6). Of 999: 1, 3, 9, 27, 37, 111, 333, 999 (8). Both lists: 1, 3, 9. Crossed out 6 + 8 - 3 = 11. 64 - 11 = 53.
- Solution 2: 16 divisors have no 7 and no 13, 48 do. Of the 16: 8 have no 11 (divide 999); 11, 33, 99 divide 99; 297, 407, 1221, 3663, 10989 count. 48 + 5 = 53.
- Variant: 9999 = 99 x 101, 6 x 2 = 12 divisors, minus the 6 of 99 = 6: 101, 303, 909, 1111, 3333, 9999.
- Tapes: 1/7 = 0.(142857), 1/1001 = 0.(000999), 1/3 = 0.(3), 1/6 = 0.1(6).

## Not on screen too early
- 999999 not before sol1-nines L4 (L2 shows "six 9s" as six tiles). The factor tree not before sol1-count.
- 64 not before sol1-count L5, 11 (the count) not before sol1-answer L1, 53 or a tick on B not before sol1-answer L2. No counter may run through 50, 53 or 54.
- 16 and 48 not before sol2 L3. 12 not before variant-answer L1; the variant's 6 and its six survivors not before L4.

## Scenes
- **intro**: from frame 0 two rows: `1/7` with a tape, `1/1001` with a tape, digits as grey "?" boxes. The tapes fill on the words: 142857 | 142857, then 000999 | 000999, a bracket "6 digits" over each block.
- **question**: full card and choices up by frame 240. L1-L3 highlight "positive integers n", "from right after the decimal point", "shortest ... exactly 6 digits". L4-L5 light the choices as read.
- **asked**: the card and choices stay in a compact strip on top.
  L0 tape 0.333... L1 a 2-wide grey bracket over "33", crossed, then a 1-wide green one, "shortest block: 1 digit".
  L2 tape 0.1666..., the 1 boxed amber "delay", bracket over one 6, red cross on `n = 6`. L3 number line n = 1, 2, 3, ... running off the right edge.
- **try1**: pause card.
- **sol1-nines**: L0-L1 tape 1/7, bracket "6 digits", "n = 7 ✓". L2 `\dfrac{1}{n} = \dfrac{\text{block}}{\text{six 9s}}`.
  L3 two rows for 1/7, points aligned: `142857.142857...` (a million copies) minus `0.142857...` (one copy) leaves `142857`.
  L4 `n \times \text{block} = 999999`. L5 "n divides 999999" green, arrow turning both ways. L6 `1001 \times 999 = 999999`, so 1/1001 = 0.(000999), the three zeros amber "zeros in front".
- **sol1-count**: L0 `999999 = 999 \times 1001`. L1 999 splits into 27 and 37. L2 1001 splits into 7, 11, 13 (tree: root top centre, leaves in a row y ~ 560).
  L3 leaf 27 opens a dial `none, 3, 3x3, 3x3x3`. L4 "4 choices" under 27, then in/out switches with "2" under 7, 11, 13 and 37. L5 `4 \times 2 \times 2 \times 2 \times 2 = 64`.
- **sol1-shorter**: L0 six boxes, then split 1+1+1+1+1+1, 2+2+2, 3+3. L1 a ruler: marks at 4 and at 6, the gap 2 bracketed ("repeats after 4 and after 6 -> repeats after 2").
  L2 three labels "1 digit -> 9", "2 digits -> 99", "3 digits -> 999". L3 left list 1, 3, 9, 11, 33, 99 on the words, "6". L4 1, 3, 9 ringed "divisors of 9".
  L5 right list 1, 3, 9, 27, then "x 37" drops the second row 37, 111, 333, 999, "8".
- **sol1-answer**: both lists stay. L0 1, 3, 9 glow in both (or meet in the overlap of two ovals: left only 11, 33, 99; both 1, 3, 9; right only 27, 37, 111, 333, 999). L1 `6 + 8 - 3 = 11`, all 11 struck red. L2 `64 - 11 = 53`, B green, chime.
- **sol2**: L0 the five leaves again as switches. L1 `7 \nmid 9, 99, 999` and `13 \nmid 9, 99, 999`. L2 switches 7 and 13 green, "7 or 13 inside -> 6 digits".
  L3 switches 7 and 13 off: `4 \times 2 \times 2 = 16` with labels "3s", "11", "37"; then `64 - 16 = 48` green.
  L4 bin "no 11": "divides 999", red cross. L5 bin "11, but no 27 or 37": 11, 33, 99, "divides 99", red cross. L6 bin "11 x": 27, 37, 111, 333, 999 as chips, green (products 297, 407, 1221, 3663, 10989 small under them, >= 48 px or leave out). L7 `48 + 5 = 53`.
  L8 two tags: "nines test: count fast", "primes inside: see why".
- **traps** (one card each, order E, D, C, A): L0 E `64`, chip 3 with 1/3 = 0.333..., "1 digit". L1 D `64 - 1 = 63`, chip 1 thrown out, the ten others (3, 9, 11, 27, 33, 37, 99, 111, 333, 999) still there in red.
  L2 C `64 - 10 = 54`, chip 1 left over. L3 `1/1 = 1`, no tape. L4 A `64 - 6 - 8 = 50`, chips 1, 3, 9 each struck twice.
  The sums are true: strike the idea or the choice chip, never the equation.
- **variant**: card "shortest block exactly 4 digits, starting right after the decimal point: how many n?". **try2**: pause card with it.
- **variant-answer**: L0 `9999 = 99 \times 101`. L1 `6 \times 2 = 12`: top row 1, 3, 9, 11, 33, 99, bottom row (x 101) 101, 303, 909, 1111, 3333, 9999. L2 four boxes split 1+1+1+1 and 2+2 (3 doesn't fit).
  L3 the top row struck. L4 bottom row green, `12 - 6 = 6`. Label the two 6s ("crossed out", "left"): the kid must see they are different sixes.
- **recap**: L0 `7 \mid 999999`, `7 \nmid 9, 99, 999`, "fewest 9s = block length". L1 the 64-chip count shrinking to the survivors, shown as `64 - 11 = 53`. L2 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 50: subtracts 6 and 8, so 1, 3, 9 go twice · C 54: crosses out ten, keeps n = 1 · D 63: only n = 1 thrown out (bank note) · E 64: every divisor (bank note).

## Thumb
Chip "AMC 10 Practice", hook **"Spot Them All"** ("All" red). Figure: big `\dfrac{1}{n} = 0.` followed by a tape of six grey "?" boxes, a bracket over them, then the same six boxes fainter. No 999999, no numbers from the choices.
Title beat "No Limit on n: Can You Still Count?" because it names the decimal and the block.

## As built
Scenes follow the plan above. Differences: sol1-nines L3 shows the million-copies subtraction as three aligned rows; sol2 bins sit under the switch row; traps are a 2x2 grid (E, D, C, A); variant-answer adds a 3+1 "3 does not fit" box.
