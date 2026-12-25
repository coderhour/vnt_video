# Build brief: 2026-12-24-digits-sum-11-by-11
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-132`. Answer **8** (choice B, index 1). Variant (digit sum 15) answer **30**.
Parent (reuse its scenes): `2026-11-30-eleven-digit-sum-13` (AMC 10-style, six digits, sum 13, answer 271). Change every "AMC 10" to "AMC 8".
Prompt (verbatim): "How many four-digit multiples of \(11\) have digits that add up to \(11\)?"
Choices: A 7, B 8, C 9, D 10, E 16. Lines below are 1-based within the scene.

## Global rules
- The strip has **four** tiles (the parent's variant strip, centers x = 690, 870, 1050, 1230), badges `sum = 11` and `× of 11`.
- Remove everything about 13, 12 and 1, six places, 66, 73, 198, 271, the dots and dividers, and the "more / fewer than 200" buttons.
- Colours: odd places (1, 3) = `#0cc281`, even places (2, 4) = `#7b61ff`; traps `#ef4343`; correct `#21c45d`.
- Pre-pause: no odd/even colouring, no 11 / 0 split, no example that fits, no "÷ 11 test".
- 8 as the count (big 8, ✓ on B, "4 × 2 = 8", a numbered or complete list of the eight numbers) only from sol1-count L6. The digit 8 inside the pairs is fine at L3, without a pair counter.
- Variant answer 30, the 13 / 2 split, 18 and 12 only in variant-answer. No choices on the variant card.
- No figure and no lengths, so nothing can be measured.

## Scenes
- **intro** (1 line): four "?" tiles big, badges `sum = 11` and `× of 11` from frame 0; each badge pulses as said.
- **question**: strip slides up, prompt card on L1. L2 highlight "four-digit", "multiples of 11", "add up to 11". L3 chips A–E as read.
- **asked** (1 line): L1 tile 1 gets a struck 0, tag "not 0". Then rows `□ + □ + □ + □ = 11` and "multiple of 11" stay up (not spoken again).
- **try1**: parent pause card, Countdown 5.
- **sol1-rule**: L1 place numbers 1–4. L2 tiles 1, 3 green and 2, 4 purple, two sum boxes. L3 parent rule card `0, 11, 22, …`. L4 parent rows `10 = 11 − 1`, `100 = 99 + 1`.
  L5 (new) strip fills 4 7 1 9: `4 + 1 = 5` green, `7 + 9 = 16` purple, `16 − 5 = 11 ✓`.
- **sol1-split**: strip back to "?". L1 `odd + even = 11`. L2 "difference 0" struck. L3 "difference 22" struck, "difference = 11" green. L4 boxes `11` and `0`.
  L5 cards "Case 1: odd 11, even 0" and "Case 2: odd 0, even 11".
- **sol1-count** (new, replaces the parent's two tables): L1 tiles 2 and 4 become 0: `□ 0 □ 0`. L2 `□ + □ = 11`, digit row 0–9 with 0 and 1 greyed.
  L3 pairs `2+9 3+8 4+7 5+6`, then the swapped row `9+2 8+3 7+4 6+5`. L4 case 2 strip `0 □ 0 □`, tile 1 red, card struck. L5 `4 × 2 = ?`.
  L6 big **8**, ✓ on B, chime at line end; then the list 2090, 3080, 4070, 5060, 6050, 7040, 8030, 9020 may appear.
- **sol2** (new, replaces the parent's dots and dividers): L1 `5060` splits into `50 | 60` (front, back). L2 `100 = 99 + 1`, `number = 99 × front + front + back`.
  L3 `99 = 9 × 11` greys out, box round "front + back: multiple of 11". L4 two halves as `□ □ + □ □`, all four digits as ones: `□ + □ + □ + □ = 11`.
  L5 the tens digits (tiles 1, 3) turn green, tag "each ten = 1 + 9". L6 `front + back = 11 + 9 × (number of tens)`. L7 example `32 + 15 = 47`: digits `3 + 2 + 1 + 5 = 11`, tens `3 + 1 = 4`, `11 + 4 × 9 = 11 + 36 = 47 ✓`
  (3215 has digit sum 11; it only shows the counting and is NOT a multiple of 11: tag "example", no ✓ on 3215).
  L8 the 11 greys out, box round "9 × (number of tens): multiple of 11". L9 strip 9, 18, 27, 36, 45, 54, 63, 72, 81, 90, 99 (1 to 11 tens).
  L10 only 99 lit, `99 = 9 × 11 tens`. L11 `□ 0 □ 0` and the eight numbers. L12 pill "forgot the rule for 11? use 99".
- **traps** (red cards A, C, D, E):
  - L1 **A 7**: the list without 9020, then 9020 drops in, `9 + 2 = 11`.
  - L2 **C 9**: first digits 1…9; `1 0 10 0` with the "10" tile red.
  - L3 **D 10**: `1 + 10` and `10 + 1` added to the eight pairs, both struck (10 isn't a digit).
  - L4–L5 **E 16**: `8 × 2 = 16`; L5 strip `0 2 0 9` → `209`, tag "three digits".
- **variant**: four-tile strip, badges `sum = 15`, `× of 11`; card "How many four-digit multiples of 11 have digits that add up to 15?"
- **try2**: pause card over the variant card, Countdown 5.
- **variant-answer** (parent layout, new numbers): L1 boxes 13 and 2. L2 pairs `4+9 … 9+4`, 6. L3 `0+2 1+1 2+0`, 3; `6 × 3 = 18`. L4 odd places 2: `1+1`, `2+0`, with `0+2` struck; 2.
  L5 `2 × 6 = 12`. L6 `18 + 12 = ?`. L7 **30**, chime.
- **recap**: L1–L2 as in the parent. L3 SignOff text "Now go try the digit sum 15 puzzle again without me!".

## Traps in one line each
A leaves out first digit 9; C lets the first digit be 1 (needs a 10); D uses 10 as a digit at both ends; E doubles for case 2, whose numbers start with 0.

## Thumb
Chip "AMC 8 Practice", hook **"How Many Fit?"**. Figure: four "?" tiles, all one colour (the parent's odd/even colouring gives the method away), badges `= 11` and `× of 11`.
No 8, no choices, no zeros in the tiles.
Title: "Digit Sum 11 AND a Multiple of 11? | AMC 8 Number Theory".
