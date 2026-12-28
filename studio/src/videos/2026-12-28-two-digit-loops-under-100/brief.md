# Build brief: 2026-12-28-two-digit-loops-under-100

Question `amc_practice_amc10_number_theory_template:c1-872` (AMC 10, level 5). Answer **D = 8** (index 3). Variant (exactly 3 digits, n < 100) answer **4** (27, 37, 54, 74).
Parent: `2026-12-01-six-digit-repeat-block` (6-digit block, n <= 50, answer 9). `narration.json` (58 lines) and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, repeating blocks with `\overline{}`,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many positive integers \(n < 100\) does the decimal for \(\frac{1}{n}\) have a shortest repeating block of exactly \(2\) digits? (For example, \(\frac{1}{22} = 0.0\overline{45}\) counts.)"
Choices: A \(3\), B \(5\), C \(6\), D \(8\), E \(9\).

## What differs from the parent
- The parent's VARIANT is this question, so our variant is new (three digits). Don't copy the parent's variant cards.
- 99 = 9 x 11 replaces 999999. No factor tree of 1001, no "must fit evenly into 6" strip, no columns 7 / 13 / 21 / 39.
- New: why 2s and 5s only delay (5/110), why a block sits over 99 (100x - x), solution 2 (multiples of 11, no remainder clock).
- Limit is **n < 100** (parent: n <= 50). Correct choice is D in both, but the value is 8, not 9. **9 is trap E here.**

## Reused pieces
Parent's decimal tape (digit boxes ~64x80 px, bracket over the block with a length badge), core machine, divisor board, family columns.

## Not on screen too early
- 99 and its factors: not before sol1-nines L0. The cores 11, 33, 99 are not singled out before sol1-list L4.
- 8 as a count: not before sol1-back L4 (choice row aside). L2 shows only the badge "5", L3 the badges "2" and "1".
- sol2: no running tally of ticks; `9 - 1 = 8` appears on L6.
- 27, 37 not before variant-answer L1; 4 not before L5.

## Scenes
- **intro**: from frame 0 big `\dfrac{1}{88}` (x ~ 420, y ~ 400) and a digit tape from x ~ 640: `0 . 0 1 1 3 6 3 6 3 6 …`. L0: 0 1 1 in grey ("messy"), then each 36 pair lights green on the words. <= 8 s.
- **question**: full card + choices row by ~8 s. L0 card in. L1 marks "n < 100". L2 marks "shortest ... exactly 2 digits". L3 marks the example, bracket on 45. L4-L5 choices as read. L6 name line, no visual change.
- **asked**: L0 tape 0.333... L1 a grey crossed 2-wide bracket on "33", then a green 1-wide one on "3", "1 digit". L2 1/3 gets a red cross; goal row "shortest block of 1/n = 2 digits, n = 1 … 99".
- **sol1-strip**: L0 tape 0.090909…, bracket on 09. L1 "2 digits", "n = 11 ✓". L2 `\dfrac{1}{22} = \dfrac{1 \times 5}{22 \times 5} = \dfrac{5}{110}`.
  L3 tape 0.454545… (= 5/11) slides right one box to 0.0454545…, the new 0 grey, label "÷ 10"; bracket on 45, "still 2 digits". L4 rule card "2s and 5s: delay only". L5 core machine: 22 -> 11, 55 -> 11, 66 -> 33 one at a time, label "core".
  Don't write "= 8 numbers" or list all n here.
- **sol1-nines**: L0 `x = 0.\overline{\text{block}} = \dfrac{\text{block}}{99}`. L1 example tapes, decimal points lined up: `100x = 45.4545…` over `x = 0.4545…`. L2 the matching tails fade together (`\cancel` on both whole tails), `99x = 45`, so `x = \dfrac{45}{99}`.
  L3 `\dfrac{1}{\text{core}} = \dfrac{\text{block}}{99}`. L4 `\text{core} \times \text{block} = 99`, "core divides 99" green. L5 `\dfrac{1}{33} = \dfrac{3}{99} = 0.\overline{03}`.
- **sol1-list**: L0 `99 = 9 \times 11`. L1 six chips in one row, x = 360, 600, 840, 1080, 1320, 1560, y ~ 500: 1, 3, 9, 11, 33, 99. L2 strike 3 and 9, "1 digit" (`1/3 = 0.\overline{3}`, `1/9 = 0.\overline{1}`). L3 strike 1, "`1/2 = 0.5` stops". L4 the other three glow green, "3 cores".
- **sol1-back**: three columns, headers 11, 33, 99 in purple discs at x ~ 460, 960, 1460. L0 label "× 2s and 5s, under 100". L1 under 11: 11, 22, 44, 88, 55 in spoken order. L2 badge "5"; 110 faint and struck, "≥ 100".
  L3 under 33: 33, 66, badge "2" (132 struck); under 99: 99, badge "1" (198 struck). L4 `5 + 2 + 1 = 8`, answer badge "8, choice D".
- **sol2**: L0 `99 = 9 \times 11`, "divides 99 ✓, divides 9 ✗, so 11 is inside". L1 nine tiles `11 × 1` … `11 × 9` in a row, product below each (11 … 99). L2 side note `11 \times \text{(stripped)}` divides `11 \times 9`, so "stripped" divides 9; each multiplier gets an empty slot under it.
  L3 slots 1, 2, 4, 5, 8 fill with 1, green. L4 slots 3 and 6 fill with 3, slot 9 with 9, green. L5 slot 7 fills with 7, tile 77 turns red. L6 `9 - 1 = 8`. L7 chip "all cores share one prime? count its multiples".
- **traps**, one red card per choice: L0 E: 11, 22, …, 99, count 9. L1 77 struck, tape 0.012987 012987, bracket "6 digits". L2 A: cores 11, 33, 99, count 3, "22, 44, 55, 66, 88 forgotten". L3 B: 11, 22, 44, 55, 88, count 5, "missing 33, 66, 99". L4 C: 1, 3, 9, 11, 33, 99, count 6, "these are divisors of 99, not our list of n".
- **variant**: card "n < 100, shortest block of 1/n exactly 3 digits?". **try2** keeps it on screen.
- **variant-answer**: L0 "core divides 999". L1 `999 = 27 \times 37`. L2 chips 1, 3, 9, 27, 37 (111 faint, "≥ 100"). L3 strike 1, 3, 9; tapes `1/27 = 0.\overline{037}`, `1/37 = 0.\overline{027}`. L4 columns 27: 27, 54 (108 struck) and 37: 37, 74 (111 is not a doubling: don't show it; 148 struck). L5 `2 + 2 = 4`.
- **recap**: L0 "strip the 2s and 5s" (66 -> 33). L1 "block length = fewest 9s the core divides (core > 1)" with `33 \mid 99`, `33 \nmid 9`. L2 `<SignOff text="See you at the next one!" />`.

## Traps in one line each
A 3: cores only · B 5: only the core-11 family · C 6: all divisors of 99 · E 9: all multiples of 11, 77 included (block 012987).
B and C have no bank note: keep the "what you'd get if" wording. The bank's explanation is right.

## Thumb
Chip "AMC 10 Practice", hook **"Spot the Loop"** ("Loop" red). Figure: big `\dfrac{1}{88}` and the tape `0.0113636…` in plain grey boxes, no bracket or colour. No 99, no list of n, no count.
Title: "0.04545…: How Many 1/n Do This? | AMC 10 Repeating Decimals" (no shared words). It beat "How Many Fractions Loop Like This?" because the number itself shows the puzzle.

## As built
- Reveals are keyed to `words.json` (`wf` / `sq` throw when a phrase is missing). `asked`: the green 1-wide bracket comes first (the voice says "single digit three" before "three three also repeats").
- sol1-strip: one tape slides from 5/11 (0.4545…) to 1/22 (0.04545…) in place; chip "÷ 10". sol1-nines: the 100x / x / 99x steps stay on the left, the 1/core steps build on the right.
- sol1-list: 1/3, 1/9, 1/2 shown as plain "1/3 = 0.3̅" text. sol2: tiles "11×k", empty slots fill with the stripped multiplier. traps: E card (with the 1/77 tape) on top, A / B / C as one-line rows.
- variant-answer: 111, 108, 148 appear faint and struck ("≥ 100"), unspoken. Thumb: "Spot the Loop", 1/88 with grey digit boxes.
- After review: the core machine says "strip 2s, 5s" with the factoring below; sol2 and recap write "divides" in words; traps show "1/77 =" inline; try2 = card left, ring right.
