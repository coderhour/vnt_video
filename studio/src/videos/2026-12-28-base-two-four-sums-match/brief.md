# Build brief: 2026-12-28-base-two-four-sums-match

Question `amc_practice_amc10_number_theory_template:c1-842` (AMC 10, level 4). Answer **C = 32** (index 2). Variant (n from 1 to 300) answer **23**.
Parent: `2026-12-22-base-four-vs-binary-ones` (reuse its `boxes.tsx` / `parts.tsx` ideas: base-4 boxes, bit boxes, switches; copy, never edit the parent).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many integers \(n\) with \(1 \le n \le 1024\) is the sum of the base-2 digits of \(n\) equal to the sum of its base-4 digits?"
Choices: A \(16\), B \(31\), C \(32\), D \(33\), E \(64\).

## What differs from the parent
- The sums must be EQUAL (gap 0), not 3 apart: no choosing of spots, no `10 x 8 x 4`, no 320.
- The range INCLUDES 1024 (parent: n < 1024), and zero matches but is out of range. Both ends are the traps: new scene `sol1-end`.
- 932 is now a NON-example (8 is not 5): red cross, never a green tick. New traps, variant (top end 300 is not a power of 4) and sign-off.

## Global rules
- Base-4 digits = purple `#7b61ff` boxes, chip "base 4". Bits = smaller green `#0cc281` boxes, chip "binary".
- 932 in both bases: `[3][2][2][1][0]` exactly above `11 | 10 | 10 | 01 | 00` (each digit over its 2 bits). Spots 9 … 0, left to right.
- Digits 2 and 3 in amber, 0 and 1 grey.

## Not on screen too early
- "Only 0 and 1" not before sol1-gap L5. No matching example number before that (it would show the pattern).
- 32 appears first on sol1-count L1 as "32 patterns": plain grey, no tick, no choice row in view. "C" and green only on sol1-end L4.
- 1024 in base 4 (`1 0 0 0 0 0`) not before sol1-end L2.
- 23 not before variant-sol L5 (L4 shows `15` and `8` as separate cards).

## Scenes
- **intro** (figure from frame 0): two kid cards. "Maya · base 4" `[3][2][2][1][0]`, "sum = ?". "Leo · binary" `1110100100`, "sum = ?". L1 a chip between them "Maya = Leo?".
- **question**: L0 full prompt card, `1 <= n <= 1024` marked and the "<= 1024" underlined. L1 "sum of base-2 digits = sum of base-4 digits" marked. L2 choice row as read. L3 name line.
- **asked**: L0 `932 = [3][2][2][1][0]`, `3 + 2 + 2 + 1 + 0 = 8`. L1 the ten bits, the five 1s light up, "5 ones". L2 `1 + 1 + 1 + 1 + 1 = 5`, chip "binary digit sum = number of 1s", then `8 ≠ 5`, red cross on 932, goal pill "count n where the two sums are equal".
- **try1**: pause card, question and choices visible.
- **sol1-pairs**: L0 `4 = 2 x 2`. L1 the bits of 932, brackets group pairs from the RIGHT. L2 key table in voice order `11 -> 3`, `10 -> 2`, `01 -> 1`, `00 -> 0`. L3 each pair becomes the digit above it, `[3][2][2][1][0]`.
- **sol1-gap**: table `digit | pair | ones in pair | gap`. L0 header. L1 rows `0 | 00 | 0 | 0` and `1 | 01 | 1 | 0`. L2 row `2 | 10 | 1 | 1`. L3 row `3 | 11 | 2 | 1`.
  L4 the gap column glows "0 or 1, never negative". L5 rows 2 and 3 fade with a cross, banner "match = every base-4 digit is 0 or 1".
- **sol1-count**: L0 `1024 = 2^10`, "n < 1024: at most 10 bits = 5 pairs = 5 base-4 digits", five empty slots. L1 "0 or 1" in each slot, `2 x 2 x 2 x 2 x 2 = 2^5 = 32 patterns`.
  L2 slots show `0 0 0 0 0` = the number 0, crossed. L3 `32 - 1 = 31`, a number line from 1 to 1024 with "31 found" over 1–1023 and a "?" on 1024.
- **sol1-end**: L0 zoom on the end tick 1024, `n <= 1024`. L1 place-value headers over five slots `256 | 64 | 16 | 4 | 1`. L2 a sixth slot slides in on the left, header 1024; `[1][0][0][0][0][0]`, "sum 1".
  L3 below it binary `1 0000000000` (eleven boxes), "sum 1", green tick. L4 `31 + 1 = 32`, C green.
- **sol2**: ten switches labelled 9 … 0, showing 932 (on: 9, 8, 7, 5, 2), pairs faintly bracketed. L0 switches. L1 spot numbers count in from the right.
  L2 even spots green, "+1". L3 odd spots purple, "+2". L4 tally cards "Leo: +1 per switch", "Maya: +1 (even) or +2 (odd)". L5 odd switches go off and lock, banner "match = odd spots all off".
- **sol2-count**: L0 even spots 8, 6, 4, 2, 0 flip, odd ones stay locked, `2^5 = 32`. L1 all off = 0, crossed, `32 - 1 = 31`. L2 an eleventh switch, spot 10, slides in on the left, on, all others off = 1024.
  L3 `31 + 1 = 32`, "same answer". L4 tip card "one base a power of the other (4 = 2^2)? Think in switches."
- **traps**: L0 card B `31`: "1024 left out". L1 card D `31 + 1 + 1 = 33`: "0 kept". L2 card A `2^4 = 16`: "only 4 digits". L3 `256 = [1][0][0][0][0]`, tick. L4 card E, six slots all "0 or 1", `2^6 = 64`.
  L5 the first slot is 1 (worth 1024), so the other five must be 0.
- **variant**: card "For how many integers n with 1 <= n <= 300 is the base-2 digit sum equal to the base-4 digit sum?" **try2**: pause card with it.
- **variant-sol**: L0 "every base-4 digit is 0 or 1". L1 four slots, `2^4 = 16`, `16 - 1 = 15`. L2 five slots with headers `256 | 64 | 16 | 4 | 1`, first digit 1, `300 - 256 = 44`.
  L3 `64 > 44`, second digit 0. L4 last three slots "0 or 1", `2 x 2 x 2 = 8`; biggest `[1][0][1][1][1] = 256 + 16 + 4 + 1 = 277 <= 300`. L5 `15 + 8 = 23`.
- **recap**: L0 `[3] <-> 11`. L1 "match = every base-4 digit is 0 or 1", number line with both ends circled. L2 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 16: only four base-4 digits (`2^4`) · B 31: 1024 left out · D 33: zero kept and 1024 added · E 64: a sixth digit free with no limit (`2^6`).

## Thumb
Chip "AMC 10 Practice", hook **"Do They Match?"** ("Match?" red). Figure: 27 as `[1][2][3]` (purple, "base 4") over `01 | 10 | 11` (green, "binary"), "sum ?" beside each row.
27 is a non-example (6 and 4), so nothing is given away. No answer, no choices.
Title pairs considered: "How Often Do Base 2 and Base 4 Tie?" + "Equal Sums?"; "Two Bases, One Digit Sum: How Many?" + "Do They Match?". The chosen title names both bases, which is what people search for.

## As built
Scenes follow the plan; every reveal is keyed to `words.json` (`wf`/`sq`). Changes: sol1-count L3 number line shows "31 found" and a "?" ring on 1024; trap card segments each carry a struck choice chip; the 256 trap segment has no chip; asked L2 chip reads "sum = number of 1s". The question card and choices come up at frame 226, at the end of the intro; choices light up as read.
