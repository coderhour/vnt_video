# Build brief: 2026-12-28-divisor-pairs-of-2025

Question `amc_practice_amc10_mock_test_template:c4-083` (level 4). Answer **C = 5/7** (index 2). Variant (divisors of 1000) answer **7/10**.
Parent: `2026-12-01-divisor-pairs-720` (720, 16/29). Same scenes and drawings, so start from its Composition.tsx.
`narration.json` (58 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each
reveal line. `caption_digits` is on, with `captions` overrides. The bank has no figure.

Prompt (verbatim on the card): "Two different positive divisors of \(2025=3^4\cdot5^2\) are chosen at random, with every pair equally likely.
What is the probability that one of the two chosen divisors divides the other?"
Choices (`\dfrac`): A 3/5, B 2/3, C 5/7, D 3/4, E 6/7.

## What differs from the parent
- Table is **5 columns x 3 rows** (parent 6 x 5), 15 divisors, 105 pairs, 75 yes, 30 no. Only TWO primes, 3 and 5: no "twos" row, dial or staircase in the main question.
- Example numbers: 15, 45, 27 (parent 12, 36, 45). The worked cell is 45 (parent 12).
- Intro stresses the word DIFFERENT; no yes/no guess buttons and no callback to them.
- Trap order E, D, B, A. D (self-pairs on top and bottom) and A (threes only) are new stories; B's total is not a whole number.
- Variant 1000 (parent 72). Its first two parent lines are one line here.
- Three different things equal 15: the number of divisors, the bottom row sum, the threes staircase. Always label them ("15 divisors", "15 ways for the 3s").

## Not on screen too early
- "different" is highlighted from the start, but no choice, 90, 75 or 105 in the intro.
- 105 not before sol1-table L5 (L4 shows `15 x 14` only). 90 not before sol1-count L8, 75 not before L9, 75/105 on L10.
- No tick on C, no 5/7 result before the end of sol1-count L11. 71% and the YES/NO bar not before L12.
- Variant: 16 and 120 not before variant-answer L0, 100 not before L1, 84 and 7/10 not before L2.
- Never write "poset", "tau" or "d(n)". Words: "divisor count", "partners", "yes pair".

## Figure A: the divisor table
5 columns x 3 rows, cell 140 w x 130 h, grid box x 300-1000, y 240-630. Row x1 at the BOTTOM. Row labels at x ~ 230, row sums at x ~ 1050,
equation panel x 1120-1880. Equal cells, no lengths, nothing to mislead.

| row (y band)      | numbers                  | divisor counts   | row sum |
|-------------------|--------------------------|------------------|---------|
| ×25 (y 240-370)   | 25, 75, 225, 675, 2025   | 3, 6, 9, 12, 15  | 45 |
| ×5  (y 370-500)   | 5, 15, 45, 135, 405      | 2, 4, 6, 8, 10   | 30 |
| ×1  (y 500-630)   | 1, 3, 9, 27, 81          | 1, 2, 3, 4, 5    | 15 |

The number stays visible when its count appears (count large and green, number small in the corner).

## Figure B: staircase
Rows = small number's count, columns = big number's count, cells with column >= row filled. Threes 5x5 (labels 0-4, 15 of 25 cells filled),
fives 3x3 (labels 0-2, 6 of 9 filled). Diagonal = equal counts.

## Scenes
- **intro**: from frame 0 a big "2025" with loose divisor chips 1, 3, 5, 9, 15, 25, 27, 45, 81. L0 two chips lift out (15 and 27), tag "DIFFERENT".
  L1 the tag is covered and a red "?" pulses; name no choice.
- **question**: card enters on L0. L1-L2 marks "different" and "one divides the other". L3 lights A, B, C as read, L4 lights D, E.
- **asked**: L0 `2025 ÷ 15 = 135`, `2025 ÷ 27 = 75`. L1 card "15 and 45: YES" (`45 = 3 × 15`), card "15 and 27: NO". L2 fraction in words "yes pairs / all pairs".
- **try1**: PauseCard, question card and choices visible.
- **sol1-table**: L0 empty 5 x 3 frame. L1 `2025 = 81 × 25`, `81 = 3·3·3·3`, `25 = 5·5`. L2 bottom row fills 1, 3, 9, 27, 81, then the row labels ×1, ×5, ×25.
  L3 the other rows fill, "15 divisors". L4 `15 × 14` (labels 1st, 2nd). L5 `(15 × 14)/2 = 105`, "105 pairs".
- **sol1-count**: L0 banner "The BIGGER number counts". L1 cell 45 lit, chips 1, 3, 5, 9, 15, 45, "6 divisors". L2 cells 1, 3, 9 (×1 row) and 5, 15 (×5 row) glow with
  thin lines to 45, "5 partners". L3 "partners = divisor count − 1". L4 bottom row brightens. L5 counts 1, 2, 3, 4, 5, sum 15.
  L6 ×5 row 2, 4, 6, 8, 10, "×2" arrows, sum 30. L7 ×25 row 3, 6, 9, 12, 15, "×3" arrows from the BOTTOM row, sum 45. L8 `15 + 30 + 45 = 90`.
  L9 `90 − 15 = 75`, "each number counted itself", "75 yes pairs". L10 `75/105`. L11 `÷ 15` top and bottom, `= 5/7`, answer badge C. L12 "about 71%", bar YES 75 vs NO 30 to scale.
- **sol2**: L0 `2025 = 3^4 × 5^2`, one colour per prime. L1 two dials "threes 0-4", "fives 0-2", set to 45 = (2, 1).
  L2 15 = (1, 1) to 45 = (2, 1): both fine, YES. 15 = (1, 1) to 27 = (3, 0): the fives go DOWN, NO. L3 rule card "small → big: no count goes down".
- **sol2-count**: L0 threes staircase row 0, 5 cells. L1 row 1, 4 cells. L2 rows 2-4, `5+4+3+2+1 = 15`. L3 fives staircase, `3+2+1 = 6`, then `15 × 6 = 90`.
  L4 both diagonals tinted (5 × 3 = 15 self-pairs), `90 − 15 = 75`. L5 cards "table: small numbers" and "prime by prime: big numbers".
- **traps** (true 5/7 small in a corner): L0 card E `90/105 = 6/7`. L1 the 90 struck, `90 − 15 = 75`. L2 card D `90/120 = 3/4`, `120 = 105 + 15`.
  L3 "−15" on both: `75/105`. L4 card B `(15 × 15)/2`, `75 / 112.5 = 2/3`. L5 `112½ pairs?` struck, `(15 × 14)/2 = 105`.
  L6 card A: threes staircase, `15/25 = 3/5`. L7 the 3x3 fives staircase joins with "fives too!", and a two-way arrow "either one can be the small one".
- **variant**: card "Two different positive divisors of 1000 are chosen at random, with every pair equally likely. What is the probability that one divides the other?" **try2**: same card.
- **variant-answer**: L0 `1000 = 2^3 × 5^3`, `4 × 4 = 16` divisors, `(16 × 15)/2 = 120` pairs. L1 `4+3+2+1 = 10`, `10 × 10 = 100`. L2 `100 − 16 = 84`, `84/120 = 7/10`.
- **recap**: L1 rule card with a mini staircase. L2 chip "− the self-pairs". L3 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 3/5: `15/25`, threes only and one fixed order · B 2/3: `75/112.5`, total 15 × 15 / 2 · D 3/4: `90/120`, self-pairs on top and bottom · E 6/7: `90/105`, self-pairs on top only.

## Thumb
Chip "AMC 10 Practice", hook **"Goes In or Not?"** ("Not?" red). Figure: big chips 15 and 27 with a dashed "÷ ?" arrow, faded 5 x 3 table behind (numbers only).
"2025" may be in the figure, not in the hook. No fractions, no counts.

## As built (deviations)
- asked L0: only `2025 ÷ 15 = 135`; 27 gets a check mark (no `2025 ÷ 27 = 75`, so no 75 before sol1-count L9).
- Row sums: 15 at sol1-count L5, 30 and 45 only when spoken in L8 (not L6/L7). Chips "×2", "×3" (no arrow: ×3 is from the bottom row) at L6/L7. No partner lines to 45, only amber cells.
- Trap A: mini 5x5 threes staircase, then a 3x3 fives staircase + "either can be the small one ⇄" (no full-size staircases).
- Volume: sol1-count chain `90 − 15 = 75` starts at "take away" (group fades there); 5/7 shows at "five over seven", chime at the end of L11.
- intro L1: the question card and the grey choices (no red "?"), so both are up by frame 240.
- Trap B also shows `2/3 = 75/112.5`. The `5/7` chain is one row: `P = 75/105 = (75÷15)/(105÷15) = 5/7`.
