# Build brief: 2026-12-28-multiples-of-37-digit-sum-9

Question `amc_practice_amc10_number_theory_template:c2-067` (level 5). Answer **D = 64** (index 3). Variant (same, digit sum 6) answer **27**.
Parent: `2026-12-15-multiples-of-999`. Reuse its digit strip, column grid, carry animation and layout.
`narration.json` (57 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, KaTeX rows >= 56 px, one equation per row. Badge "AMC 10-style · Level 5". Both pauses `Countdown seconds={5}` with the question
card visible. Chime at the END of each reveal line (sol1-answer L1, variant-answer L5). The bank has no figure. No "mod", no "≡".

Prompt (verbatim): "How many positive integers less than \(1{,}000{,}000\) are divisible by \(37\) and have digits that add up to \(9\)?"
Choices: A \(48\), B \(56\), C \(63\), D \(64\), E \(72\).

## What differs from the parent
- SIX digit spots in TWO blocks (left green `#0cc281`, right amber `#f59e0b`), not nine in three. No middle block, no violet.
- 37 is not a divisor of the form 99…9: a new first step, 9 x 37 = 333, then blocks for 333.
- No-carry reason is new: 9 - 9 = 0 is impossible for a positive block sum. The parent's "digit sum never below 27" is NOT used.
- Columns hold TWO digits adding to 3 (4 ways), not three digits adding to 9 (55 ways). No staircase chart, no dots and bars.
- Solution 2 (build the left block), all traps and the variant are new.
- Leftovers to hunt for in copied code: 999 as the divisor, 10⁹, 27 as the target, 55, 1998, 2997, 234/315/450, "Clementine".

## Not on screen too early
- 333: not before sol1-nine L2 (so not in the intro, question or asked, not even as a padding example).
- "No carries" not before sol1-carries L4. "Block sum = 333" not before sol1-sum L2.
- 4 ways not before sol1-count L2. 64 (except the plain choice chip) or a tick on D not before sol1-answer L1; L0 shows `4 x 4 x 4 = ?`.
- 111 not before variant-answer L0, 222 not before L3, 27 as a count not before L5 (L4 shows `3 x 3 x 3 = ?`). The 27 in sol1-sum L2 is a digit sum: label it so.

## Figures (coordinates are px, y down)
- **Digit strip**: 6 tiles 130 wide, 150 high, gap 12 inside a block, 60 between blocks. Total 888 wide: left block x = 516, 658, 800; right block x = 990, 1132, 1274 (tile left edges), centred on 960.
- **Column grid**: left block as the top row, right block as the bottom row, three columns with centres x = 760, 960, 1160; rows y = 300 and 440, rule at y = 525, sum row y = 600. Hundreds, tens, ones from left to right. A plus sign at x = 620, y = 440.
- Nothing is to scale; no figure implies a length.

## Scenes
- **intro**: frame 0: empty 6-slot strip, chips "divisible by 37", "digit sum 9" and "under 1,000,000". Tiles shimmer, no readable example number.
- **question**: L0 strip moves up (scale 0.6). L1 prompt card, "less than 1,000,000" marked. L2 "divisible by 37" and "digits add up to 9" marked. L3 choices A 48, B 56, C 63. L4 D 64, E 72.
- **asked**: strip fills with `000 037`, leading zeros grey ("short ones get zeros in front"). It shows padding only: add the small tag "37: digit sum 10, not a match".
- **try1**: pause card with prompt and choices.
- **sol1-nine**: L0 "digit sum 9 -> multiple of 9". L1 add "multiple of 37"; row `9 = 3 x 3`, `37` tagged prime. L2 `9 x 37 = 333`, boxed.
- **sol1-blocks**: L0 strip splits, tags "left" and "right". L1 `1000 = 999 + 1`, then `999 = 3 x 333`. L2 "1000 -> remainder 1 (÷ 333)". L3 `left x 1000 + right`, the "x 1000" fades to "x 1", row "same remainder as left + right". L4 card "left + right = a multiple of 333".
- **sol1-carries**: L0 empty column grid, digits slide down to the sum row; a "carry" label waits. L1 side example `8 + 6 = 14`: tag "digit sum 14" on 8 and 6, "digit sum 5" on the result. L2 ten in the ones column becomes a 1 hopping left, red badge "-9". L3 strip tag "digits add to 9", then `9 - 9 = 0` in red. L4 "block sum > 0" crosses out the 0; green card "no carries".
- **sol1-sum**: L0 sum row of three slots, tag "digit sum 9". L1 chips 333, 666, 999. L2 tags 9, 18, 27 under them; 666 and 999 grey out, 333 glows; `left + right = 333`.
- **sol1-count**: L0 grid: top row 1 2 0, bottom row 2 1 3, "3" under each column. L1 blocks 120 and 213 slide into the strip: `120,213`. L2 one column alone, pairs 0+3, 1+2, 2+1, 3+0 (top digit first), counter to 4.
- **sol1-answer**: L0 a "4" tag over each column, `4 x 4 x 4 = ?`. L1 `= 64`, D green with a tick.
- **sol2**: L0 column grid (left block on top, lit; right block below, empty), because L3 says "the digit above it". L1 `left + right = 333`, right block tagged "forced". L2 left 1 0 2 then right 2 3 1. L3 "3 - 1 = 2", "3 - 0 = 3", "3 - 2 = 1" under the columns, tag "all six digits: 9". L4 left 1 4 0 then right 1 9 3, tag "digit sum 18" red. L5 a small borrow mark on 140's tens column (3 - 4), badge "each borrow: +9". L6 a dial 0-3 on each left tile, `4 x 4 x 4 = 64`. L7 tip card "want the actual numbers? build them".
- **traps**: L0 card A 48, strip with all six tiles filled. L1 `3 x 4 x 4 = 48`; then `010 | 323` -> 10,323 with `10 + 323 = 333` and a green tick. L2 card C 63: strip `000 | 333`, `64 - 1 = 63`, green tick on 333. L3 `303 | 030`, digits 0 and 3 only. L4 column pairs 0 over 3 and 3 over 0, `2 x 2 x 2 = 8`. L5 card B 56: `64 - 8 = 56`. L6 card E 72: `64 + 8 = 72`.
- **variant**: card "How many positive integers less than 1,000,000 are divisible by 37 and have digits that add up to 6?" (L0 first part, L1 "add up to 6" marked). No choices. **try2**: same card.
- **variant-answer**: L0 "digit sum 6 -> multiple of 3", `3 x 37 = 111`. L1 `999 = 9 x 111`, "left + right = a multiple of 111". L2 `6 - 9` crossed in red, "no carries". L3 `left + right = 222`. L4 pairs 0+2, 1+1, 2+0; `3 x 3 x 3 = ?`. L5 `= 27`.
- **recap**: L0 strip splits into two blocks, "1000 -> remainder 1", "add the blocks". L1 "each carry: -9". L2 "digit sum 9 or less -> no carries -> count each column". L3 `<SignOff start={at(scene, 3, 0.1)} text="Your turn again!" />`.

## Traps in one line each
A 48: six-digit numbers only, `3 x 4 x 4` · B 56: leaves out the 8 numbers made only of 0s and 3s · C 63: leaves out 333 (three digits) · E 72: counts those 8 twice.
A and C are the bank's notes. B and E have no bank note: keep the "what you'd get if" wording.

## Thumb
Chip "AMC 10 Practice", hook **"Find Every One"** ("One" red). Figure: the empty 6-slot strip in the two block colours with chips "÷ 37" and "digits add to 9". No 333, no count, no choices.

## Title + thumb pairs
1. Digit Sum 9, Multiple of 37: How Many? | AMC 10 Divisibility / "Find Every One" (picked: both conditions up front, in search words)
2. Can You Count These Multiples of 37? | AMC 10 Number Theory / "Digits Make 9" (runner-up: the title hides the digit condition)
3. Two Rules, One Million Numbers | AMC 10 Number Theory / "Who Passes?"
4. The Block Trick for Multiples of 37 | AMC 10 Divisibility / "Cut It Up"
5. Under a Million, Digits Add to 9 | AMC 10 Number Theory / "And 37 Fits?"

## As built (differences from the plan above)
- sol2 L3 shows `3 - 1`, `3 - 0`, `3 - 2` under the columns (the results are already the right-row digits; the full `= 2` did not fit 200 px columns).
- sol1-answer shows an empty 2-row grid with a "4" over each column (no digits); sol1-count L2 lists the four pairs with a "4 ways" chip.
- sol1-carries L2 is a tens/ones pair (10 -> 0, a 1 hops left, tens 4 -> 5, red "-9"); the strip example in sol1-blocks and the recap is 472 | 351, not a solution.
- Review: the intro line is shorter (7.6 s scene) so the card and choices are up by frame 240; try1 has the choices and a ? strip on the left, the countdown on the right.
- Review: strips that stand for "our number" (sol1-blocks L4, sol1-carries L3-L4) show ? tiles, because 472351 and 204111 are not solutions.
