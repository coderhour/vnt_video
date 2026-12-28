# Build brief: 2026-12-28-loops-of-three-count

Question `amc_practice_amc10_number_theory_template:c1-881` (level 4). Answer **C = 5** (index 2; n = 27, 37, 111, 333, 999). Variant (exactly 2 digits) answer **3** (11, 33, 99).
Parent: `2026-12-21-block-of-three` (smallest n, answer 27). Reuse its block tape (purple K boxes), divisor chips, one-rung remainder demo and trap cards.
`narration.json` (56 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860,
maths >= 48 px, `\dfrac`, `\overline{}` over ONE block, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible,
chime at the END of each reveal line. The bank has no figure; nothing is drawn to scale.

Prompt (verbatim): "For how many positive integers \(n\) with no factor \(2\) or \(5\) does the decimal for \(\frac{1}{n}\) have a shortest repeating block of exactly \(3\) digits?"
Choices: A \(2\), B \(4\), C \(5\), D \(6\), E \(8\).

## What differs from the parent (leftovers to delete)
- The question COUNTS every n; the choices are counts, not values of n. No "smallest", no 27 as the answer, no long division choice by choice, no ladders for 7, 11, 13, 27, no scoreboard.
- n has no factor 2 or 5, so nothing is "put back" and 1/6 appears only in `asked`, to explain that condition.
- Solution 1 is the parent's Solution 2 (nines), finished as a count. Solution 2 (4 x 2 grid), traps, variant, title, Thumb and sign-off are new. No Adele, 1/97, 1/101 or 1/41. Badge says AMC 10, not AMC 8.

## Maths in one place
- 999 = 27 x 37; divisors 1, 3, 9, 27, 37, 111, 333, 999 (8). Crossed out: 1, 3, 9 (divide 9). Left: 5.
- Blocks: 1/27 -> 037, 1/37 -> 027, 1/111 -> 009, 1/333 -> 003, 1/999 -> 001. Also 1/7 -> 142857, 1/3 -> 3, 1/9 -> 1.
- Variant: divisors of 99 = 1, 3, 9, 11, 33, 99; left 11, 33, 99 with blocks 09, 03, 01.

## Not on screen too early
- 999 and any divisor: not before sol1-nines L2. No crossed-out 9, no 1/9 before sol1-cross L1.
- No "5" count, tick on C or numbered chips before sol1-count L4 (L3 shows `? values`). Do not write "8 divisors" in sol1; 8 is first said in sol2-grid L2.
- 99, 11, 33 not before variant-answer; the count 3 not before its L3 (L2 shows `? left`).

## Scenes
- **intro**: from frame 0 `1/7 = 0.` and a digit tape running 142857142857, bracket "6 digits"; under it `1/n = 0.` with grey "?" boxes, bracket "3 digits" on the last words.
- **question**: full card and choices enter on L0 (up by ~8 s). L1 marks "no factor 2 or 5", L2 marks "shortest ... exactly 3 digits", L3 lights the choices as read.
- **asked**: card in a compact strip on top. L0 tape of 1/7, bracket over one 142857, "6 digits". L1 a grey 12-wide bracket, crossed; the 6-wide one goes green, "shortest".
  L2 tape 0.1666..., the 1 amber "late start". L3 tape `0.[ ][ ][ ]...`, arrow from the point to the first box.
- **try1**: pause card.
- **sol1-nines**: L0 `\dfrac{1}{n} = 0.KKK…` as purple boxes, each with three digit slots. L1 tape shifts one box left: `1000 \times \dfrac{1}{n} = K.KK…`. L2 the two tapes, points aligned, equal tails fade; `\dfrac{999}{n} = K`. L3 `n \times K = 999`, pill "n divides 999".
- **sol1-divisors**: L0 `999 = 27 \times 37`. L1 eight chips in one row, x = 260 + 200k (k = 0..7), y ~ 460, each on its word. L2 the pill's arrow turns both ways: `n \times K = 999` <-> `1/n = 0.KKK…`.
- **sol1-cross**: chips stay. L0 "shortest?" over the row. L1 tape 0.111..., three-digit bracket "111". L2 it shrinks to one digit, chip 9 gets a grey "1 digit". L3 `10 \times \dfrac1n - \dfrac1n = \dfrac{9}{n}`, a single digit, pill "n divides 9".
  L4 chips 3, 9, 1 struck red on the words, `1/1 = 1`. L5 three boxes: a 2-wide bracket fits once and leaves one box over; "no 2-digit blocks".
- **sol1-count**: L0 the five left light up green on their words (no counter). L1 tapes under 27 and 37: 037, 027. L2 under 111, 333, 999: 009, 003, 001. L3 `? values`. L4 "5", C green, tick, chime.
- **sol2-remainders**: L0 "watch the remainder" by `1 ÷ n`. L1 one rung: remainder -> write a 0 -> divide, green loop "back to 1". L2 `1 -> 1000` in three rungs with n general, "1000 leaves 1 -> n divides 999". L3 amber "10 leaves 1 -> n divides 9", loop after one rung, "too short".
- **sol2-grid**: table, columns no 3s / 3 / 3x3 / 3x3x3, rows "without 37" / "with 37"; cells 260 x 120, first cell centre (640, 380), step 280 across, 160 down.
  L0 `27 = 3 \times 3 \times 3`, "37 prime". L1 column heads, "4 choices". L2 row heads, `4 \times 2 = 8`; cells fill: 1, 3, 9, 27 | 37, 111, 333, 999. L3 bottom row green, "4". L4 top row: 1, 3, 9 struck, 27 green, "1". L5 `4 + 1 = 5`. L6 tag "long list? use the grid".
- **traps** (cards in order E, D, B, A): L0 E, eight chips. L1 chips 1, 3, 9 red, "divide 9". L2 D, six chips 3, 27, 37, 111, 333, 999. L3 chip 3 red, `1/3 = 0.333…`, "1 digit". L4 B, chips 27, 37, 111, 333 and 999 as a dashed ghost, `1/999 = 0.\overline{001}`. L5 A, chips 27, 37 with ghosts 111, 333, 999.
  B, A and the "kept 3" wording of D are "what you'd get if", never "most kids".
- **variant**: card "n has no factor 2 or 5. For how many n is the shortest block of 1/n exactly 2 digits?" No choices. **try2**: pause card with it.
- **variant-answer**: L0 `n \times \text{block} = 99`, "n divides 99". L1 six chips on the words. L2 1, 3, 9 struck, `? left`. L3 11, 33, 99 green, "3", chime. L4 blocks 09, 03, 01 under them.
- **recap**: L0 `n \mid 999` tick, `n \mid 9` cross, written in words: "divides 999, not 9" (small: "n without its 2s and 5s"). L1 the chip row with 1, 3, 9 struck. L2 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 2: stops at 27 and 37 · B 4: forgets 999 itself · D 6: drops 1 and 9, keeps 3 (bank note) · E 8: every divisor (bank note).

## Thumb
Chip "AMC 10 Practice", hook **"Catch Every Loop"** ("Loop" red). Figure: big `\dfrac{1}{n} = 0.` then three "?" boxes with a purple bracket, the same three fainter, a green loop arrow back to the first box. No 999, no divisor, no choice value.

## As built (scenes that differ from the plan above)
- asked: L0-L1 tape of 1/7 (6 digits green "shortest", grey 12-wide dashed bracket struck), L2 chips 2 and 5 + 1/6 tape, L3 `1/n = 0.` + three boxes, arrow "block starts here".
- sol1-cross L3 shows `10 x 1/n - 1/n = 9/n`; L5 three boxes right of the row with a 2-wide bracket and "1 box left over".
- sol2-remainders: L0 `1 / n` pill, L1 rung loop, L2 `1, 10, 100, 1000` with a green loop back, L3 `1, 10` with an amber loop ("too short").
- traps: four full-width cards (E, D, B, A) stacked; D and B show `1 / 3` and `1 / 999` as `\div` rows, not fractions.
