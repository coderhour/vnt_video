# Build brief: 2026-12-28-digit-sums-by-five-twice

Question `amc_practice_amc10_number_theory_template:c4-102` (level 5). Answer **C = 18** (index 2). Variant answer **6**.
Parent (TWIN): `2026-12-01-digit-sums-eight-twice` (multiples of 8, n < 10000, exactly one 9). Reuse its digit tiles, digit-sum badges, drop table and pair tables.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many positive integers \(n<1{,}000{,}000\) are the digit sums of \(n\) and of \(n+1\) both multiples of \(5\)?"
Choices: A \(0\), B \(9\), C \(18\), D \(20\), E \(36\).

## What differs from the parent
- Divisor 5, not 8. Limit 1,000,000: SIX tiles, not four. n ends in exactly FOUR nines (drop 35), so the free digits are a and b; there is no digit c.
- The 39 -> 40 drop of 8 FAILS here (it was the perfect drop in the parent): red X, no "24 -> 16" example.
- No S(m) notation: the prompt says "digit sum", so do the badges ("digit sum 12").
- No "two digits make t" tool card. Solution 2 chooses b first (9 x 2), with no bonus count.
- Traps and variant are all new (variant: multiples of 13, n < 100,000, three nines, FIVE tiles).

## Not on screen too early
- Four nines or a drop of 35: not before carry-more L1. The green ring on that row: L2. Tiles `a b 9 9 9 9`: not before form L0.
- 4, 9, 14 as sums of a + b: not before form L4. 18 or a tick on C: not before the end of sol1 L6 (show `5 + 9 + 4 = ?` until then).
- 36 in form L2 is a digit sum, plain style: don't link it to choice E until traps L6.
- Variant: 26 is not ringed and three nines are not shown before variant-sol L0; 12 not before L2; 6 not before the end of L4.

## Scenes
- **intro**: frame 0, rows "n" and "n + 1", six blank tiles each (no digits), badges "digit sum ?" and chips "multiple of 5?". L1 pill "Guess first!" + `n < 1,000,000`.
- **question**: full question card up from L0-L1. L1 marks `n < 1,000,000`, L2 marks "both multiples of 5". L3 the five choices.
- **asked**: L0 a small sample `4 0 7 -> 4 + 0 + 7 = 11` (labelled "example of a digit sum") and marks "digit sum of n". L1 marks "digit sum of n + 1".
- **try1**: pause card, question + choices visible.
- **carry**: L1 `23 -> 24`, badges 5 -> 6, "+1". L2 chip "usually +1". L3 number line 0 to 15 with 5, 10, 15 marked, neighbours 10 and 11, red X. L4 `39 -> 40`, badges 12 -> 4.
  L5 the 9 tile flips to 0 ("-9"), the 3 to 4 ("+1"), `-9 + 1 = -8`. L6 the number line again: hops of 5 between 0, 5, 10, 15; a drop of 8 from 15 lands on 7, red X.
  12 and 4 are not multiples of 5: 39 only shows the drop.
- **carry-more**: table "nines at the end | change". L0 `99 -> 100` tiles beside it, rows 0: +1, 1: -8, 2: -17. L1 rows 3: -26, 4: -35. L2 green ring on row 4, `35 = 7 x 5`. L3 rows 5: -44, 6: -53, red X
  on every row but 4. L4 caption "exactly four 9s at the end".
- **form**: L0 tiles `a b 9 9 9 9`; under it `49,999 = 0 4 9 9 9 9` with the 0 greyed. L1 red tag "b ≠ 9" on tile b. L2 `9 + 9 + 9 + 9 = 36`, `a + b + 36 = multiple of 5`.
  L3 `36 = 35 + 1`, `a + b = (multiple of 5) - 1`. L4 `9 + 8 = 17 at most`, chips 4, 9, 14 (19 crossed, too big).
- **sol1**: three rows of pair chips, a on top, b below. L1 (0,4) (1,3) (2,2) (3,1) (4,0) -> 5. L2 (0,9) (1,8) ... (9,0), ten chips. L3 (0,9) crossed red -> 9.
  L4 (5,9) (6,8) (7,7) (8,6) (9,5), (5,9) crossed on "b can't be nine". L5 -> 4. L6 `5 + 9 + 4 = ?`, then 18, C green.
- **sol2**: L0 b tiles 0-8 "9 ways", 9 crossed. L1 a tiles 0-9. L2 remainders under them 0 1 2 3 4 0 1 2 3 4, the two halves in matching colours. L3 one remainder lights up its two tiles (e.g. 0 and 5).
  L4 `b = 2`: a = 2 and 7 light up; `2 + 2 = 4`, `7 + 2 = 9`; tiles 229,999 (digit sum 40 -> 5) and 729,999 (45 -> 10). L5 `9 x 2 = 18`. L6 chip "long list of sums? choose digits in order".
- **traps** (red cards): L0 A `always +1?`, then a tile 9 rolling to 0. L1 D: tag "b = 9 allowed?", `18 + 2 = 20`. L2 `599,999`, digit sum 50. L3 `600,000`, digit sum 6, `50 - 44 = 6`, red X.
  L4 `99,999 -> 100,000`, digit sums 45 -> 1, red X. L5 B: only the "sum 9" row of sol1 lit, the rows for 4 and 14 grey. L6 E `9 + 9 + 9 + 9 = 36`.
- **variant**: card "n < 100,000. For how many n are the digit sums of n and n + 1 both multiples of 13?" **try2**: Countdown 5.
- **variant-sol**: L0 the drop table (rows 0-5: +1, -8, -17, -26, -35, -44), row 3 ringed, `26 = 2 x 13`. L1 tiles `a b 9 9 9`, tag "b ≠ 9". L2 `27 = 26 + 1`, `a + b = 13 - 1 = 12`; 25 crossed ("17 at most").
  L3 pair chips (3,9) crossed, (4,8) (5,7) (6,6) (7,5) (8,4) (9,3). L4 count to 6. Check chip: `48,999`, digit sum 39 -> `49,000`, digit sum 13.
- **recap**: L0 rule card "+1, unless nines roll over". L1 "each 9 at the end: -9, carry: +1". L2 `<SignOff text="Keep exploring!" />`.

## Traps in one line each
A 0: digit sum always +1 · B 9: only the pairs with a + b = 9 · D 20: b = 9 let in (99,999 and 599,999) · E 36: digit sum of the four nines.

## Thumb
Chip "AMC 10 Practice", hook **"Below a Million?"** ("Million?" red). Figure: two rows of six blank tiles, "n" and "n + 1", each with a badge "÷ 5 ?". No nines, no table, no 18.

## As built (differs from the plan above)
- intro: the question card + choices fade in at frame 190 (below the figure) and stay in the same place in `question`, so both are up by frame 240; "Guess first!" pill sits top centre.
- carry: the 39 -> 40 bottom row shows 4 0 from "forty" (no false 49); no `S(n+1) = S(n) - 8` line. Number-line hops of 5 draw on "move by fives".
- form: no crossed 19 chip. variant-sol: no crossed 25. sol1: pair chips are `(a, b)` in one row per sum (label `a + b = 4/9/14`); the L6 cards show 5, 9, 4 then `5 + 9 + 4 = 18`, answer C.
- sol2: remainders colour-matched per remainder (5 colours); traps B shows the three sums as cards with only 9 lit. Recap uses 3599 -> 3600.
- After review: choices + figure also on asked / try1; "b ≠ 9" sits right of the tiles; carry L6 the red drop leaves before the green hops; sol2 L4 shows `a must leave 4 - 2 = 2`, L6 chip "long list of sums? pick b first";
  variant-sol notes "(next is 26 - 1 = 25: too big)"; thumb badges read "digit sum ÷ 5 ?".
