# Build brief: 2026-12-28-two-n-twice-the-zeros

Question `amc_practice_amc10_mock_test_template:c1-540` (level 5). Answer **B = 26** (index 1). Variant (triple, n from 1 to 200) answer **15**.
Parent (TWIN, same question, other choices): `2026-11-07-factorial-zeros-double`. Reuse its division rows, dot groups, number grid and base-five boxes.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px
(grid cell labels are the one exception), badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of each reveal line (reveal L0, variant-answer L6). The bank has no figure; nothing here is a length or an area.

Prompt (verbatim): "For how many integers \(n\) with \(1 \le n \le 100\) does \((2n)!\) end in exactly twice as many zeros as \(n!\)?"
Choices: A \(24\), B \(26\), C \(30\), D \(36\), E \(60\).

## What differs from the parent
- Choices were 20, 24, 26, 30, 50 (answer C). Now 24, 26, 30, 36, 60 and the answer is **B**. Update `CHOICES`, the reveal badge and every trap card letter.
- Trap stories: 24 and 30 keep their story with new letters (A, C). 36 and 60 are new. The parent's 20 (multiples of five) and 50 (half the time) are gone.
- Variant goes to **200**, not 100: a fourth base-five digit, answer 15, not 7.
- One-line intro (no "8!" there; it moved to `asked` L1), countdowns of 5 s, level 5, new Thumb (the parent's "Think it's 24?" must not come back).

## Not on screen too early
- Before the pause: no factor 5, no remainders, no grid.
- 26 as a count, a tick on B, any survivor total or `8 + 9 + 9`: not before reveal L0. Cell label "26" in the grid is fine.
- `double` L5: write "13 + 13 spills", never `2 x 13 = 26`.
- Row counts 8, 9, 9 only on count L5. No running counter.
- Variant: 16 not before variant-answer L5, 15 and the list of numbers not before L6. Only the question on the variant and try2 cards.

## Notation
`(2n)!` and `(3n)!` ALWAYS with brackets. Floors as `\left\lfloor \dfrac{n}{5} \right\rfloor` with a "rounded down" tag the first time.
Fives / rule one green, twenty-fives / rule two purple, spill or crossed out red, survivors success green.

## Figure: number grid (count)
0 to 99 in 4 rows of 25, plus a lone cell 100 on its own line below. Cell 62 px, 18 px gap after every 5 columns: width 25 x 62 + 4 x 18 = 1622, x 150 to 1772.
Row tops y = 230, 320, 410, 500; cell 100 at y = 590. Number n: row = floor(n / 25), col = n % 25, x = 150 + 62 col + 18 floor(col / 5).
Cell 0 is drawn greyed out from the start (n starts at 1). Labels 34 px. Row counts sit right of the grid, x ~ 1830.
Survivors: 1 2 5 6 7 10 11 12 | 25 26 27 30 31 32 35 36 37 | 50 51 52 55 56 57 60 61 62.

## Scenes
- **intro**: L0 rows `10! = 3628800` (2 zeros glow) and `20! = 2432902008176640000` (4 zeros glow), then "x2". From frame 0.
- **question**: question card and choice row both up from the START. L1 `n! = 1 x 2 x 3 x ... x n`. L2 marks `1 <= n <= 100`. L3 marks "exactly twice as many zeros". L4 chips pulse in turn.
- **asked**: L0 two bins "works" / "doesn't"; chip 10 with `2 -> 4` drops into "works". L1 `8! = 40320` (1 zero), `16! = 20922789888000` (3 zeros), `3 > 2 x 1`, chip 8 into "doesn't". L2 "count the works bin, n = 1 to 100".
- **try1**: prompt card and choice row, countdown.
- **fives**: L0 `10 = 2 x 5`. L1 for 20!, a long bar of 2s and a short bar of 5s, no numbers. L2 `floor(n/5)`, one green dot on each of 5, 10, 15, ... L3 `+ floor(n/25)`, a second purple dot on 25 and 50.
  L4 second row for `(2n)!`: `floor(2n/5) + floor(2n/25) + floor(2n/125)`, `2n <= 200`, last term new. Both rows stay on top, small, through `double`.
- **double**: L0 arrows between matching terms, "x2?". L1 8 dots = one group of 5 + 3 left; doubled, 16 dots = 3 groups + 1; `2` struck, `3` red. L2 `3 + 3 = 6`: five of the six leftovers snap into a new red group.
  L3 `7 = 1 x 5 + 2`, `14 = 2 x 5 + 4`, "no spill". L4 remainders 0 1 2 green, 3 4 red. L5 rule two: remainder strip 0 to 24, 0-12 purple, 13-24 red, "13 + 13 spills".
  L6 `>=` between terms: each `(2n)!` term is at least twice its partner, tag "one spill = too many". L7 an empty slot above `floor(2n/125)`: `floor(n/125) = 0`, `2 x 0 = 0`. L8 `2n < 125`, `n <= 62`.
- **count**: L0 grid builds row by row. L1 columns with remainder 3 and 4 fade red. L2 columns 13 to 24 fade red, divider between columns 12 and 13. L3 red cut after 62; row 4 and cell 100 crossed out (row 3 loses nothing new: its survivors end at 62).
  L4 cells 1 and 2 pulse; `2! = 2`, `4! = 24`, `0 = 2 x 0`. L5 survivors green, row counts 8, 9, 9.
- **reveal**: L0 `8 + 9 + 9 = 26` big, badge "B · 26", chime. The strong motion beat.
- **base5**: boxes 25s | 5s | 1s. L0 empty boxes. L1 `37 = 25 + 2 x 5 + 2`, boxes 1 2 2. L2 ones box `<= 2`. L3 fives box `<= 2`; `3 x 5 = 15 > 12` red. L4 `62 = 222` base five; all boxes show 0, 1, 2. L5 `3 x 3 x 3 = 27`.
  L6 `000` struck, `27 - 1 = 26`. L7 pill "doubling + fives: base five, no carries".
- **traps**: one red card per wrong choice in the order A, C, D, E (below). A on L0, C on L1-L2, D on L3-L4, E on L5.
- **variant**: L0 "n -> 3n, n up to 200". L1 full card: "For how many integers n with 1 <= n <= 200 does (3n)! end in exactly three times as many zeros as n!?" No choices. **try2**: same card, countdown.
- **variant-answer**: L0 `3r < 5`, remainders 0 1 green. L1 `3 x 8 = 24 < 25`, `3 x 9 = 27` red. L2 `3 x 41 = 123 < 125`, `3 x 42 = 126` red. L3 `3 x 200 = 600 < 625`.
  L4 four boxes 125s | 25s | 5s | 1s, each 0, 1. L5 `2 x 2 x 2 x 2 = 16`, `1111` base five `= 125 + 25 + 5 + 1 = 156 <= 200`.
  L6 `16 - 1 = 15`, chime, chips 1 5 6 25 26 30 31 | 125 126 130 131 150 151 155 156.
- **recap**: L0 `zeros = floor(n/5) + floor(n/25) + ...`. L1 remainder bar, left half green, "less than half: no spill". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Traps
- A 24: `26 - 2`, skips 1 and 2. They count: `0 = 2 x 0`.
- C 30: last digit 0, 1 or 2 in base ten, `10 + 10 + 10`. But 7 works (`7! -> 1`, `14! -> 2`): remainder by 5 is what matters. "last digit" here always means base ten.
- D 36: rules one and two on 1 to 100, no rule three: `8 + 9 + 9 + 9 + 1` (the last 1 is n = 100). But 80 gives `(2 x 80)! = 160!`, and `floor(160/125) = 1` is the extra five.
- E 60: rule one only, 20 blocks of five x 3. But 15 has remainder 15 by 25, more than 12.
The bank explains D and E; A and C are "what you'd get if" stories.

## Voice
37 or so lines are the parent's word for word, so they reuse its clips. The parent has no `caption_digits`, so this one has none either.

## Thumb
Chip "AMC 10 Practice", hook **"Does It Match?"** ("Match?" red). Figure: two big rows, `n! = ...00` and `(2n)! = ...0000 ?`, end zeros glowing.
No base five, no remainders, no choice values. The title shares no key word with the hook.

## Built as (differences from the plan above)
- `double` L7 shows `floor(n/125) = 0` and `2 x 0 = 0` as two centred rows (no empty slot above the term); L8 shows `floor(2n/125) = 0 <=> 2n < 125` and `n <= 62`.
- `double` L5 remainder strip 0 to 24 (0-12 purple, 13-24 red), texts `12 + 12 < 25` and `13 + 13 >= 25 spills`.
- `count` shows no zero row count (only 8, 9, 9); grid x starts at 150. `fives` L1 bars carry no numbers. `traps` cards switch text on the second line of C, D and E (7 works, 80 -> 160, 15 mod 25 = 15 > 12).
- Pause cards are compact question cards (3 rows) plus choices plus the countdown. Thumb figure: `n! = ...00` over `(2n)! = ...0000 ?`.
- Review: `mod` notation became "remainder by 5 / 25"; no red vertical in the `count` cut (the purple divider covers all four rows); no summary pill in `traps`; `fives` L0 opens with `10! = 3628800`.
