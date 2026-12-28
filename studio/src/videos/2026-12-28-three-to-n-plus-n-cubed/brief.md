# Build brief: 2026-12-28-three-to-n-plus-n-cubed

Question `amc_practice_amc10_number_theory_template:c4-071` (AMC 10, level 4). Answer **D = 16** (index 3). Variant (2^n + n^3, ÷5, n ≤ 50) answer **11**.
Parent: `2026-12-28-two-to-n-minus-n-squared` (2^n − n^2, ÷7, n ≤ 200, answer 59). The 42-number list and the loop of six are drawn in its own parent, `2026-12-24-power-swap-sevens` (5^n vs n^5): copy those two figures from there.
App only: `"mp4": "pending"`, do not render an mp4. `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px unless given, badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>` with the question card visible,
chime at the END of each reveal line. The bank has no figure. In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py.

Prompt (verbatim): "For how many integers \(n\) with \(1\le n\le100\) is \(3^n+n^3\) divisible by \(7\)?"
Choices: A \(12\), B \(14\), C \(15\), D \(16\), E \(18\).

## What differs from the parent
- A SUM: a match is a pair of remainders that ADDS to 7 (1 + 6 or 6 + 1), not two equal remainders. Never draw an "=" between the two remainders.
- Loop of 6 (3, 2, 6, 4, 5, 1), cubes 1, 1, 6, 1, 6, 6, 0, block of 42, two full blocks (84), 16 leftovers.
- Solution 2 is new: only 1, 6 and 0 appear as cube remainders, so only steps 3 and 6 can work. Its table has 2 rows, not 3 or 6.
- New hook (guess first), traps and variant. Leftovers to hunt for in copied code: 2^n or 5^n, n^2 or n^5, 21, 200, 210, 126 as the end of the range, "same remainder", ÷7 in the variant.

## Not on screen too early
- Intro shows no 729, 216, 945 and no tick: only the question. They arrive in `asked`.
- 16 as the answer: only in the neutral choice row until s1-left L4; no green on D before that. In s1-left L1 and L2 "16 numbers left" is a count of leftovers: ink, no green. L3 ends with `12 + 4 = ?`.
- 12, 14, 15, 16, 18 also occur as plain n in the list: draw them like their neighbours (12 and 15 turn green as matches only on their words).
- "6 matches" not before s1-list L3. No match marked before s1-list L2, except n = 6 (from `asked`).
- 11 as the variant's answer not before variant-sol L5 (n = 11 in a table stays neutral).
- On screen write "→ leaves 6" or a "÷7 → 6" chip. No \equiv, no "mod", never 729 = 1.
- Colors: 3^n (variant 2^n) purple #7b61ff, n^3 orange #f59e0b with dark text, match green #21c45d with a tick, trap red #ef4343 with a cross, n itself ink.

## Figure A: loop wheel (3^n)
Center (480, 470), radius 240, 6 nodes r = 56, clockwise from the top: 3, 2, 6, 4, 5, 1. Arrows "×3", also from 1 back to 3. Step numbers 1 to 6 outside at radius 325.
Node k: x = 480 + 240·sin(2π(k−1)/6), y = 470 − 240·cos(2π(k−1)/6).

## Figure B: list of 42 (s1-list, s1-left)
7 columns x 6 rows, reading order. Column centers x = 330 + 145c (c = 0..6, 330 to 1200); row centers y = 290 + 98r (r = 0..5, 290 to 780); cells 135 x 88.
Orange header at y = 185, label "n³ leaves": 1, 1, 6, 1, 6, 6, 0. Cell: n in ink left (40 px), 3^n remainder in purple right (40 px). Legend and workings in the right panel, x 1330-1860.
Purple by row: [3 2 6 4 5 1 3] [2 6 4 5 1 3 2] [6 4 5 1 3 2 6] [4 5 1 3 2 6 4] [5 1 3 2 6 4 5] [1 3 2 6 4 5 1].
Matches: 6 | 9, 12 | 15 | 24 | none | 39.

## Figure C: 2 x 7 table (Solution 2)
Same column centers as B; row centers y = 380 and 540, cells 135 x 130, n at 48 px. Row headers (purple, x ~ 150): "step 3 → 6", "step 6 → 1".
Column headers: n's remainder 1, 2, 3, 4, 5, 6, 0 (ink, y ~ 170); orange "n³ leaves" row 1, 1, 6, 1, 6, 6, 0 at y ~ 260 from s2-count L2 (keep both header labels clear of the row headers).
- step 3: 15, 9, 3, 39, 33, 27, 21
- step 6: 36, 30, 24, 18, 12, 6, 42

Green boxes: step 3 columns 1, 2, 4 (n = 15, 9, 39); step 6 columns 3, 5, 6 (n = 24, 12, 6).

## Scenes
- **intro** (<= 8 s, cards from frame 0): cards `3^6` and `6^3` with a plus between, arrow into a "÷ 7" pill and a "?" box. L1 the "?" pulses once, "yes or no?".
- **question**: full card by ~8 s. L0 underline 1 ≤ n ≤ 100. L1 color 3^n and n^3, box "divisible by 7". L2 choices A-E pulse as read, neutral. L3 no change.
- **asked**: L0 two bars, each "sevens + remainder"; the two remainders slide together, "remainders add to a multiple of 7". L1 `729 = 104 × 7 + 1`, `216 = 30 × 7 + 6`, each on its words. L2 `1 + 6 = 7` tick; below, `729 + 216 = 945 = 135 × 7`.
- **try1**: PauseCard, question visible.
- **s1-loop**: figure A left, workings right (x from 960). L0 lanes `3^n` and `n^3`, the second fades. L1 nodes 3 and 2, `9 = 7 + 2`. L2 nodes on the words, right: `2 × 3 = 6`, `6 × 3 = 18 → 4`, `4 × 3 = 12 → 5`, `5 × 3 = 15 → 1`.
  L3 return arrow, `1 × 3 = 3`, badge "loop of 6".
- **s1-cube**: seven orange cards, centers x = 240 + 240i (i = 0..6), y ~ 300, titled n = 1 to 7, slots empty; workings at y ~ 560.
  L0 `9 = 7 + 2`, "9 → use 2". L1 `9^3 = 729 = 7 × 103 + 2^3`, bracket "a multiple of 7" on 7 × 103, badge "repeats every 7".
  L2 1, `8 = 7 + 1`, `27 = 3 × 7 + 6`. L3 `64 = 9 × 7 + 1`, `125 = 17 × 7 + 6`. L4 `216 = 30 × 7 + 6`, `343 = 49 × 7 + 0`. Final row 1, 1, 6, 1, 6, 6, 0.
- **s1-block**: two strips 0 to 42, x = 200 + 36n (0 at 200, 42 at 1712). Seven purple segments of 6 (y ~ 340), six orange segments of 7 (y ~ 500). L0 they grow; no inner ends line up. L1 both end at 42, `lcm(6, 7) = 42`, "one block".
- **s1-list**: figure B. L0 numbers, then the header. L1 purple remainders sweep in reading order, legend "purple + orange = 7", only n = 6 may light. L2 ticks on 6, 9, 12, 15, 24, 39 on the words;
  the panel shows the pair for each: 1 + 6, 6 + 1, 1 + 6, 6 + 1, 1 + 6, 6 + 1. L3 panel "6 matches in one block".
- **s1-left**: L0 bar 1 to 100, two blocks "1-42", "43-84", `2 × 42 = 84`. L1 `2 × 6 = 12`, a short third bar "85 to 100: 16 numbers", `12 + ?`. L2 figure B small, spots 1 to 16 lit, 17 to 42 dimmed; `85 → 1`, `100 → 16`.
  L3 ticks on spots 6, 9, 12, 15 (really 90, 93, 96, 99, small under them); `12 + 4 = ?`. L4 `= 16` on the word, Answer badge "D 16", chime at line END.
- **s2-pairs**: L0 the orange row 1, 1, 6, 1, 6, 6, 0 collapses to three chips 1, 6, 0. L1 partner chips snap on: `1 + 6 = 7`, `6 + 1 = 7`. L2 `0 + 0` with the purple 0 crossed; loop 3, 2, 6, 4, 5, 1 with "no 0".
  L3 figure A small: nodes 6 (step 3) and 1 (step 6) stay lit, the other four fade; "n = 3, 6, 9, 12, …".
- **s2-count**: figure C. L0 empty grid, row headers, then column headers. L1 step-3 numbers 3, 9, 15, 21, 27, 33, 39 fly to their boxes one by one, then 6, 12, …, 42; side note "gaps 6, 12, …, 36: never a multiple of 7".
  L2 orange header row; step 3 lights columns 1, 2, 4. L3 step 6 lights columns 3, 5, 6. L4 `3 + 3 = 6`, three bars, `3 × 42 = 126`, `3 × 6 = 18`, mark at 100.
  L5 108 (spot 24) and 123 (spot 39) crossed beyond the mark, `18 - 2 = 16`, soft chime at line END. L6 tip card "few remainders? hunt for partners".
- **traps**: choice row at the top, D green. L0 A: two bars, the 16 leftovers flash red, `2 × 6 = 12`. L1 B: `6 out of 42`. L2 `100 × 6/42 = 14.28…` beside a 1-42 strip with ticks at 6, 9, 12, 15, 24, 39 (four of the six are in the first 16).
  L3 C: the leftover matches 90, 93, 96, 99 with 99 red and dashed, `16 - 1 = 15`. L4 E: `3 × 6 = 18`, the third bar runs past 100 to 126.
- **variant**: card "For how many integers n with 1 ≤ n ≤ 50 is 2^n + n^3 divisible by 5?" L0 highlight 50 and 5. L1 the whole card. **try2**: PauseCard, card visible.
- **variant-sol**: 4 x 5 table, columns 1, 2, 3, 4, 0. L0 row headers "step 1 → 2", "step 2 → 4", "step 3 → 3", "step 4 → 1". L1 orange header 1, 3, 2, 4, 0, side `8 → 3`, `27 → 2`, `64 → 4`, `125 → 0`. L2 `lcm(4, 5) = 20`, all boxes fill.
  L3 green on the words: 3 (step 3, col 3: 3 + 2), 4 (step 4, col 4: 1 + 4), 6 (step 2, col 1: 4 + 1), 17 (step 1, col 2: 2 + 3).
  L4 `2 × 20 = 40`, `2 × 4 = 8`, `50 - 40 = 10 left`. L5 spots 3, 4, 6 (n = 43, 44, 46), 17 is past 10; then `8 + 3 = 11` on the word, chime at line END.
  Boxes: [1 17 13 9 5] [6 2 18 14 10] [11 7 3 19 15] [16 12 8 4 20].
- **recap**: L0 the two strips meeting at 42. L1 `2 × 6 + 4 = 16`. L2 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A 12: full blocks only · B 14: rate, `100 × 6/42` is about 14.29 · C 15: one match missed · E 18: three full blocks, up to 126.
B, C and E are "what you'd get if" stories; only A is in the bank's notes.

## Thumb
Chip "AMC 10 Practice", hook **"Swap and Add"** ("Add" red). Figure: big cards `3^n` (purple) and `n^3` (orange) with a plus between, arrow into a "÷ 7" pill with a dashed "?" box. No 16, no 42, no choices.
Title beat the runner-up "Does 7 Divide 3^6 + 6^3? | AMC 10 Number Theory" because it holds the general expression a kid would type.

## As built
- s1-list / s1-left / traps cells use 48 px text (not 40); s1-left shows the real numbers 90, 93, 96, 99 as `6 → 90` etc. in the right panel, not under the spots.
- s2-pairs L3 wheel is full size (text >= 48 px), not small. Variant table is a 4 x 5 grid (`Grid2`), the 2 x 7 grid of Solution 2 uses the same component.
