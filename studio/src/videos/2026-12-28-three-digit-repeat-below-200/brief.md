# Build brief: 2026-12-28-three-digit-repeat-below-200

Question `amc_practice_amc10_number_theory_template:c2-012` (AMC 10, level 5). Answer **C = 9** (index 2). Variant (n < 1000, block of exactly 4 digits) answer **8**.
Parent: `2026-12-01-six-digit-repeat-block` (same scene ids, decimal tape, core discs, divisor board, columns, clock ring, trap cards).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`, `\overline{}`.
Badge "AMC 10-style · Level 5". Both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many positive integers \(n<200\) does the decimal for \(\frac1n\) have a repeating block of exactly \(3\) digits? (The block is the shortest string of digits that repeats forever. A decimal that ends has no repeating block.)"
Choices: A \(3\), B \(7\), C \(9\), D \(11\), E \(13\).

## What differs from the parent
- 3 nines, not 6: only ONE shorter length (1 digit) to cross out, so 6 divisors on the board, 3 cores, 3 columns (not 4). Limit is `n < 200` (strict), not `n <= 50`.
- New lines: why a 2 disappears (sol1-strip L4), why the nines rule works (sol1-nines L0-L1), a one-step clock for 9 (sol2 L6).
- Traps D and E are both "past the limit" stories. Variant is a 4-digit block below 1000 (parent: 2 digits up to 100).
- Leftovers to grep for: 142857, 076923, 999999, 1001, 7/13/21/39 as cores, 49, "≤ 50", "six/6 digits", choice "D" as the answer, "TIE", "Guess First".

## Not on screen too early
- The question scenes show only the hook's 27 and 37. 111 not before sol1-list L0; no list or running count of answers before sol1-back.
- 9 as a TOTAL (sum, badge, tick on C) not before sol1-back L5: the column badges stay 4, 4, 1. 9 as a divisor chip is fine.
- Variant: 101 not before variant-answer L0, 303 and 909 not before L2, 8 not before L5.

## Scenes
- **intro** (from frame 0): `1/27` (x ~ 560) and `1/37` (x ~ 1360), y ~ 330, 120 px; under each a digit tape (boxes ~64x80, digits 56 px) with grey "?" boxes. L0 fills 0.037037… then 0.027027…, a bracket over one block as each is spoken.
- **question**: prompt card and choices up by frame 240. L1 marks "n < 200", L2 marks "exactly 3 digits", L3-L4 light the choices as read, L5 = name line, nothing moves.
- **asked**: L0 tape 1/3 = 0.333…. L1 a 3-wide grey bracket, crossed, then a 1-wide green bracket "shortest block: 1 digit". L2 goal row "n = 1 to 199, shortest block = 3 digits". Question card and choices stay.
- **try1**: pause card.
- **sol1-strip**: L0 tape 0.(027). L1 bracket "3 digits", tick on n = 37. L2 `1/74 = 1/37 ÷ 2`. L3 tape 0.0(135), first 0 grey "delay", bracket on 135 "3 digits". L4 `10 × 1/74 = 10/74 = 5/37`, small tape 5/37 = 0.(135) with "×10 only slides the point". L5 rule card "2s and 5s: delay only". L6 core machine 74 -> 37, 185 -> 37 labelled "core".
- **sol1-nines**: with x = 0.(027). L0 `1000x = 27.\overline{027}`. L1 minus `x = 0.\overline{027}` -> `999x = 27` (tag "the block, 027"). L2 `1/core = block/999`. L3 `core × block = 999`, then "core divides 999" in green. L4 `999 = 27 × 37` as a tree. L5 27 -> 3, 3, 3; tag "prime" on 37.
- **sol1-list**: L0 chips 1, 3, 9, 27, 37, 111 in one row (x 260 to 1660, step 280, y ~ 430) as spoken; `3 × 37 = 111` with the last. Small print "next: 333, too big".
  L1 a bar of 3 boxes. L2 a 2-box piece leaves one box over (red); three 1-box pieces fit (green), "1 digit -> 9"; then red strikes on 1, 3, 9 (small note under 1: "1/1 = 1 just ends"). L3 27, 37, 111 glow green, each with its tape block: 037, 027, 009.
- **sol1-back**: three columns, headers in purple discs at x ~ 460, 960, 1460. L0 header "n < 200". L1 multiplier row ×1 ×2 ×4 ×5; `8 × 27 = 216` struck, "past 200". L2 27, 54, 108, 135, badge 4. L3 37, 74, 148, 185, badge 4. L4 111, badge 1; 222 struck. L5 `4 + 4 + 1 = 9`, badge "9, choice C".
- **sol2**: ring with ONLY the remainders 1, 10, 26 (centre 560, 450; radius ~ 200; equal thirds), long division digits at the right. L0 title. L1 `1 ÷ 37`, dot on 1.
  L2 `10 = 0 × 37 + 10` (digit 0), `100 = 2 × 37 + 26` (digit 2), `260 = 7 × 37 + 1` (digit 7), one arrow each. L3 loop closes, "3 steps = block of 3". L4 row 27: 1 → 10 → 19 → 1. L5 row 111: 1 → 10 → 100 → 1. L6 row 9: 1 → 1, "1 step", red strike on 9. L7 tags "clock: check one core", "nines test: find them all".
- **traps**, one card per choice: L0 A = 3: 27, 37, 111, tag "forgot the 2s and 5s". L1 B = 7: the nine numbers with 135 and 185 faded, `9 − 2 = 7`. L2 D = 11: number line 180 to 300 with the limit at 200, 216 and 222 to its right, `9 + 2 = 11`. L3 "3-digit blocks, but past 200". L4 E = 13: same line, 270 and 296 join, `9 + 4 = 13`. Strike the extra numbers, never a true equation.
- **variant** card "n < 1000, shortest block exactly 4 digits". **try2** pause card with it.
- **variant-answer**: L0 `9999 = 99 × 101`. L1 "1 or 2 digits -> divides 99"; chips 1, 3, 9, 11, 33, 99 struck. L2 "prime" on 101; `101 × 1, × 3, × 9` = 101, 303, 909; small print `101 × 11 = 1111`, too big. L3 column 101: 101, 202, 404, 505, 808. L4 columns 303: 303, 606 and 909: 909. L5 `5 + 2 + 1 = 8`.
- **recap**: L0 "strip the 2s and 5s". L1 "block length = fewest 9s the core divides", example 37: not 9, not 99, yes 999. L2 `<SignOff text="Happy solving!" />`.

## Traps in one line each
A 3: cores only · B 7: drops 135 and 185 · D 11: lets in 216 and 222 · E 13: goes to 300, so 270 and 296 come in too. (D and E are ours, worded "what you'd get"; the bank only explains A and B.)

## Thumb
Chip "AMC 10 Practice", hook **"Three Digits, Forever"** ("Forever" red). Figure: big `\dfrac{1}{37}` over a tape 0 . 0 2 7 0 2 7 0 2 7 … with one block bracketed. No 999, no list, no count, no choices.
Title "How Many 1/n Repeat Like 1/37? | AMC 10 Repeating Decimals": names the puzzle's own object, and shares no word with the hook.

## As built (differences from the plan)
- intro ends by swapping the two tapes for the question card and faded choices (visible by frame 240); question scene starts with the card already up.
- asked: 1/3 tape on top, question card, a one-line goal row ("n = 1, 2, ..., 199 ..."), choices; sol1-strip uses a 74 -> 185 core machine; sol1-nines shows x = 0.(027) subtraction and a 999 tree (27 -> 3, 3, 3; 37 prime).
- sol1-list: chips 1, 3, 9, 27, 37, 111 plus box bars (3 boxes, 2-box piece with a box over, three 1-box pieces); sol1-back has 3 columns with "past 200" chips instead of a struck true equation.
- traps: A and B cards on top, one number-line card for D (216, 222) and E (270, 296) with the limit at 200.
- after review: asked highlights n < 200 and the block words in the question card (no goal row); sol1-back has x1 x2 x4 x5 as row labels at the left and the three core discs from L0; sol2 L0 shows the three cores; variant-answer has one row per core (101 x 1, x 3, x 9) with its multiples; recap example in words.
