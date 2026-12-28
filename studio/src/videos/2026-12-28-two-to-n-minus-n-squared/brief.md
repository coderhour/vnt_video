# Build brief: 2026-12-28-two-to-n-minus-n-squared

Question `amc_practice_amc10_mixed_template:c1-252` (AMC 10, level 4). Answer **C = 59** (index 2). Variant (2^n − n^3, n ≤ 100) answer **14**.
Parent: `2026-12-24-power-swap-sevens` (5^n vs n^5, ÷7, n ≤ 126, answer 18). App only: `"mp4": "pending"`, do not render an mp4.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px unless given,
badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>` with the question card visible, chime at the END of each reveal line. The bank has no figure.
In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.

Prompt (verbatim): "How many positive integers \(n \le 200\) make \(2^n - n^2\) divisible by \(7\)?"
Choices: A \(54\), B \(57\), C \(59\), D \(60\), E \(63\).

## What differs from the parent
- The question is a DIFFERENCE divisible by 7, so scene `asked` adds "same remainder" and s1-list L3 covers difference zero (n = 2 and n = 4).
- Loop of 3 (2, 4, 1), not 6. Squares 1, 4, 2, 2, 4, 1, 0. Block of 21, not 42; 3 rows, not 6; TWO matches per table row, not one.
- 200 is not a whole number of blocks: new scene `s1-left` (11 leftovers), and s2-count steps back from 210.
- New traps and variant. Leftovers to hunt for in copied code: 5^n, n^5, 42, 126, 18, "loop of 6", three block bars, ÷5 in the variant.

## Not on screen too early
- 59 only in the neutral choice row until s1-left L4; no green on C before that. L1-L3 show `54 + ?`, then `54 + 5 = ?` at the end of L3.
- 54 and 60 stay neutral in the choice row. "6 matches" not before s1-list L4. No match marked before s1-list L2, except n = 5 (from the intro).
- 14 as the variant's answer not before variant-sol L5 (n = 14 in a table stays neutral).
- On screen write "→ leaves 4" or a "÷7 → 4" chip. No \equiv, no "mod", never 32 = 25.
- Colors: 2^n purple #7b61ff, n^2 (variant n^3) orange #f59e0b with dark text, match green #21c45d with a tick, trap red #ef4343 with a cross, n itself ink.

## Figure A: loop wheel (2^n)
Center (480, 470), radius 240, 3 nodes r = 56, clockwise from the top: 2 at (480, 230), 4 at (688, 590), 1 at (272, 590). Arrows "×2", also from 1 back to 2. Step numbers 1, 2, 3 outside the nodes.

## Figure B: list of 21 (s1-list, s1-left)
7 columns x 3 rows, reading order. Column centers x = 330 + 145c (c = 0..6, 330 to 1200); row centers y = 320 + 130r (320, 450, 580); cells 135 x 110.
Orange header at y = 195, label "n² leaves": 1, 4, 2, 2, 4, 1, 0. Cell: n in ink left, 2^n remainder in purple right.
Purple by row: [2 4 1 2 4 1 2] [4 1 2 4 1 2 4] [1 2 4 1 2 4 1]. Matches: 2, 4, 5, 6 | 10 | 15. Right panel x 1330-1860.

## Figure C: 3 x 7 table (Solution 2)
Same geometry as B. Row headers (purple, x ~ 170): "step 1 → 2", "step 2 → 4", "step 3 → 1". Column headers: n's remainder 1, 2, 3, 4, 5, 6, 0 (ink, y ~ 120); orange row at y ~ 195 only from s2-count L0.
- step 1: 1, 16, 10, 4, 19, 13, 7
- step 2: 8, 2, 17, 11, 5, 20, 14
- step 3: 15, 9, 3, 18, 12, 6, 21

Green boxes: step 1 columns 3, 4 (n = 10, 4); step 2 columns 2, 5 (n = 2, 5); step 3 columns 1, 6 (n = 15, 6).

## Scenes
- **intro** (<= 8 s, both cards from frame 0): cards `2^5` and `5^2`. L0 `= 32`, `= 25`. L1 `32 - 25 = 7`.
- **question**: full card by ~8 s. L0 underline n ≤ 200. L1 color 2^n and n^2, box "divisible by 7". L2 choices A-E as read, neutral. L3 no change.
- **asked**: L0 circle n in the exponent, then n in the base. L1 `32 = 4 × 7 + 4`, `25 = 3 × 7 + 4`; the two 4s cancel: `32 - 25 = 4 × 7 - 3 × 7`. L2 mini table n | 2^n leaves | n² leaves, only the row 5 | 4 | 4 ticked, others "?".
- **try1**: PauseCard, question visible.
- **s1-loop**: figure A left, workings right (x from 960). L0 lanes `2^n` and `n^2`, the second fades. L1 nodes 2 and 4. L2 `8 = 7 + 1 → 1`, `1 × 2 = 2`, return arrow, badge "loop of 3".
- **s1-square**: seven orange cards, centers x = 240 + 240i (i = 0..6), y ~ 300, titled n = 1 to 7, slots empty; workings at y ~ 560.
  L0 `9 = 7 + 2`, "9 → use 2". L1 `(7 + 2) × (7 + 2) = 7 × 11 + 2 × 2`, bracket "a multiple of 7", badge "repeats every 7".
  L2 1, 4, `9 = 7 + 2 → 2`. L3 `16 = 2 × 7 + 2`, `25 = 3 × 7 + 4`, `36 = 5 × 7 + 1`, `49 = 7 × 7 + 0`, each on its words. Final row 1, 4, 2, 2, 4, 1, 0.
- **s1-block**: two strips 0 to 21, x = 200 + 72n (0 at 200, 21 at 1712). Seven purple segments of 3 (y ~ 340), three orange segments of 7 (y ~ 500). L0 they grow; no inner ends line up. L1 both end at 21, `lcm(3, 7) = 21`, "one block".
- **s1-list**: figure B. L0 numbers, then the header. L1 purple remainders sweep in reading order, no green. L2 ticks on 2, 4, 5, 6 on the words.
  L3 right panel `2² - 2² = 0`, `2⁴ - 4² = 16 - 16 = 0`, `0 = 7 × 0`. L4 ticks on 10 and 15; panel "6 matches in one block".
- **s1-left**: L0 nine block bars, `9 × 21 = 189`. L1 `9 × 6 = 54`, a short tenth bar "190 to 200: 11 numbers", `54 + ?`. L2 figure B small, spots 1 to 11 lit, 12 to 21 dimmed; `190 → 1`, `200 → 11`.
  L3 ticks on spots 2, 4, 5, 6, 10 (really 191, 193, 194, 195, 199, small under them); `54 + 5 = ?`. L4 `= 59` on the word, Answer badge "C 59", chime at line END.
- **s2-grid**: figure C. L0 empty grid. L1 row headers, then column headers. L2 n = 8 goes to its box: `8 = 2 × 3 + 2` (step 2), `8 = 7 + 1` (column 1); not a match, no green.
  L3 two dots in one box, "gap: a multiple of 3 and 7". L4 `gap ≥ 21`, but the largest gap inside 1 to 21 is 20, crossed; all 21 numbers fill their boxes.
- **s2-count**: L0 orange header fills on the words. L1 green boxes one row at a time, `3 × 2 = 6`. L2 ten bars, `10 × 21 = 210`, `10 × 6 = 60`, mark 200.
  L3 numbers 201 to 210 over spots 12 to 21 of figure B; only spot 15 green (n = 204), beyond the 200 mark. L4 `60 - 1 = 59`, soft chime at line END. L5 tip card.
- **traps**: choice row at the top, C green. L0 A: nine bars, the 11 leftovers flash red, `9 × 6 = 54`. L1 B: `6 out of 21`. L2 `200 × 6/21 = 57.14…` beside a strip of block matches 2, 4, 5, 6, 10, 15 (bunched at the start).
  L3 D: `10 × 6 = 60`, tenth bar runs past 200 to 210. L4 E: `9 × 7 = 63`, figure C with one tick per column; the seventh tick, on the 0 column, is red. L5 loop 2, 4, 1 with "no 0".
- **variant**: card "How many positive integers n ≤ 100 make 2^n - n^3 divisible by 7?" L0 highlight 100 and n^3. L1 the whole card. **try2**: PauseCard, card visible.
- **variant-sol**: figure C with an n³ header. L0 row headers 2, 4, 1. L1 header 1, 1, 6, 1, 6, 6, 0, side `8 → 1`, `27 → 6`, `64 → 1`, `125 → 6`, `216 → 6`, `343 → 0`. L2 rows 1 and 2 grey; row 3 lights columns 1, 2, 4.
  L3 green n = 9, 15, 18. L4 `4 × 21 = 84`, `4 × 3 = 12`, `100 - 84 = 16 left`. L5 ticks on spots 9 and 15 (n = 93, 99), 18 is past 16; then `12 + 2 = 14` on the word, chime at line END.
- **recap**: L0 the two strips meeting at 21. L1 `9 × 6 + 5 = 59`. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
A 54: full blocks only · B 57: rate, `200 × 6/21` is about 57.14 · D 60: ten full blocks, up to 210 · E 63: zero column counted, `9 × 7`.
B, D and E are "what you'd get if" stories; only A is in the bank's notes.

## Thumb
Chip "AMC 10 Practice", hook **"Powers vs Squares"** ("Squares" red). Figure: big cards `2^n` (purple) and `n^2` (orange) with a minus between, arrow into a "÷ 7" pill with a dashed "?" box. No 59, no 21, no choices.
Title beat the runner-up "2^n - n^2: How Many Hit a 7? | AMC 10 Remainders" because it is the plain question a kid would type.

## As built (differences from the plan)
- s1-block: strips grow to 20, the last 1 and the line at 21 land on "twenty-one". s1-list L3 panel splits `2^4-4^2` / `=16-16=0` over two rows. Answer badges read "answer C" / "answer 14".
- traps L2 shows a 1-21 strip of block matches (2, 4, 5, 6, 10, 15 bunched); L4 uses a 3x7 mini grid with six green ticks and a red tick on the zero column.
- The tenth bar (200 mark) in s2-count L2 and traps L3 has no label so the red 200 line stays readable. All five choices show from the start of the question scene (~frame 275; the intro alone is 267 frames) and pulse on their words.
- After review: s1-square L1 shows `7 x (7 + 2 + 2)`; s1-left opens on a "1 to 200" frame; s2-grid L4 keeps `gap >= 21` and "biggest gap is 20" with no cross; traps L4 has the n^2 header row.
