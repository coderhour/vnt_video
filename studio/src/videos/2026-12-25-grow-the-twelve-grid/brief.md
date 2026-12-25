# Builder brief: 2026-12-25-grow-the-twelve-grid

Question `amc_practice_amc10_mock_test_template:c1-058` (AMC 10, level 4)
Prompt: How many positive integers less than \(1000\) are divisible by \(12\) and have exactly \(12\) positive divisors?
Choices A 20, B 21, C 23, **D 24** (correct_index 3), E 27. Answer **24 (D)**. Variant (less than 500, divisible by 18, exactly 12 divisors): **10**.
Core trick: 12 = 2² × 3 has a 3 × 2 divisor grid. A new prime doubles it (12p), or a flat grid of twos and threes grows to 12 boxes.

`verify.py` asserts every number (brute force, both solutions, traps, variant, bank answer). 58 lines, `caption_digits` + `captions` map: don't change maths or meaning.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the chapter lines from tts.py.
Hook pattern: **trap-first**, as assigned. Sign-off: `<SignOff start={at('recap', 1, 0.1)} text="You have got this!" />`.
Duplicate check: same problem not found. Nearest relative: `2026-12-24-eighteen-divisors` (exactly 18 divisors, under 1000, no multiple condition; solved by
shapes, then square × prime). Here the "multiple of 12" clue drives a different first solution (grow the grid); only solution 2 uses shapes, and it is short.

Title: "Multiples of 12 With 12 Divisors | AMC 10 Number Theory" (55). Thumb hook: **"Think It's 21?"** ("21" in red `#ef4343`).
Pairs considered: (1) chosen;
(2) "12 Goes In, 12 Divisors: How Many? | AMC 10 Number Theory" / "Not Just 21!" (runner-up);
(3) "Why Isn't It 21? 12 Divisors | AMC 10 Number Theory" / "What's Missing?" (doesn't say what is counted);
(4) "Grow a Divisor Grid to 12 | AMC 10 Number Theory" / "How Many Fit?" (gives away the method);
(5) "The Prime 83 Just Fits | AMC 10 Number Theory" / "Did You Stop Early?" (gives away a step).
(1) beat (2): its hook is a full phrase in 32 characters that a parent could search, with the double 12 as the oddity, and the thumb carries the trap alone.
Query test: "AMC 10 number of divisors problem", "multiples of 12 with 12 divisors", "AMC 10 number theory practice": all covered by the title and the first description lines.

## Global rules
- Never show 24 as a count, or `21 + 3 = 24`, before `sol1-total` L2 (L1 shows `21 + 3 = ?`). Exception: the neutral choices row in `question` / `try1`.
- The intro shows 21 only. No "+ 3" and no "two ways" hint before `sol1-grid` L5.
- Never show 108, 72 or 96 before their `sol1-flat` lines, or 996 before `sol1-primes` L1.
- Never show the variant's 10, its seven primes, or 486 as a variant answer before their `var-sol` lines. (486 appears in `traps` L6.)
- **Grid convention, everywhere: powers of 2 go across (columns), powers of 3 go down (rows). "4 by 3" = 4 columns, 3 rows.** Never transpose.
- Colours: new-prime family = purple `#7b61ff`, flat grids = green `#0cc281`, original 3 × 2 grid = amber outline `#f59e0b`. Fails red `#ef4343`, passes `#21c45d`.
- Maths >= 48 px, main rows >= 60 px, stage above y = 860, rows end before x = 1880. A single letter p means a prime, 5 or more.
- Lines below are 1-based; `at()` is 0-indexed.

## Reused piece: `<DivGrid cols rows x y box factor>`
Rounded square boxes (default 110 px, gap 12, pitch 122), top-left box at (x, y). Box in column i, row j (0-based) holds `factor × 2^i × 3^j`.
Column headers 1, 2, 4, 8, ... above; row headers 1, 3, 9, ... to the left (48 px). Row 0 at the top, rows grow downward ("going down").
The amber outline marks the first 3 columns × 2 rows. Width = 122·cols − 12, height = 122·rows − 12.
Values: 3 × 2 = [1 2 4 / 3 6 12]. Times 5 = [5 10 20 / 15 30 60].
3 × 4 = [1 2 4 / 3 6 12 / 9 18 36 / 27 54 108]. 4 × 3 = [1 2 4 8 / 3 6 12 24 / 9 18 36 72]. 6 × 2 = [1 2 4 8 16 32 / 3 6 12 24 48 96].

## Scenes
**intro** (1 line, from frame 0): big "21" at (960, 430) over a row of identical purple blobs "one pattern"; card "divisible by 12, exactly 12 divisors, less than 1000" at the top.
On "NOT" a red cross lands on 21. No formula, no primes.

**question**: L1 the full question (60 px, y 150..330) is up at once; Mark sweeps on "less than 1000", "divisible by 12", "exactly 12 positive divisors" as spoken.
L2-L3 choices row at y = 620, each chip on its word, all neutral. L4 name line: no change.

**asked**: L1 the number 12 with chips 1, 2, 3, 4, 6, 12 popping in on the words, counter "6 divisors". L2 three goal chips: `multiple of 12`, `n < 1000`, `12 divisors`.

**try1**: question + choices + `<Countdown seconds={5}>`.

**sol1-grid** (chapter): L1 `12 = 2^2 × 3^1` at the top (show the exponent 1). L2 DivGrid at x = 780, y = 350: column headers `2^0 = 1`, `2^1 = 2`, `2^2 = 4`, tag "3 columns".
L3 row headers `3^0 = 1`, `3^1 = 3`, tag "2 rows"; boxes fill 1, 2, 4 / 3, 6, 12 and `3 × 2 = 6`. L4 the amber outline draws round the six boxes; counter "6 → 12 boxes".
L5 two cards slide in: left purple "a new prime", right green "more twos and threes".

**sol1-new**: L1 the 3 × 2 grid at x = 330, y = 380; a purple copy slides out of it to x = 1080, tagged "× 5"; boxes 5, 10, 20 / 15, 30, 60 (each box flies from its partner).
L2 counter `6 + 6 = 12`, then `12 × 5 = 60: 12 divisors`. L3 a third grid outline tagged "one more prime" tries to join, struck red "more than 12" (example `12 × 5 × 5 = 300: 18 divisors`); row `12 × p`, note "p = a new prime".

**sol1-primes**: L1 `12 × 83 = 996 < 1000` check. L2 `12 × 89 = 1068` cross. L3-L6 a table of rows (label | primes | running total), one group per phrase:
`5, 7 | 2`; `11, 13, 17, 19 | 6`; `23, 29 | 8`; `31, 37 | 10`; `41, 43, 47 | 13`; `53, 59 | 15`; `61, 67 | 17`; `71, 73, 79 | 20`; `83 | 21`. Two columns of rows so all fit above y = 820.
Label the first row "under 10"; note "2 and 3 are not new: 12 already uses them". At the end a purple scoreboard card "12 × p: 21" flies to the top right and stays until `sol1-total`.

**sol1-flat**: L1 the green card "more twos and threes" pulses beside "12 × p: 21". L2 `columns × rows = 12`. L3 amber 3 × 2 outline, tags "columns ≥ 3", "rows ≥ 2".
L4 DivGrid 3 × 4 (box 90, pitch 100), x = 120, `2^2 × 3^3 = 108` under it. L5 DivGrid 4 × 3, x = 560, `2^3 × 3^2 = 72`. L6 DivGrid 6 × 2, x = 1100, `2^5 × 3 = 96`.
All three have their top at y = 330 and the amber outline in the top-left corner; the bottom-right box (the number itself) glows. Results on one row at y = 790 or right under each grid.
L7 the leftovers as small grey outlines, struck, on a separate row (dim or shrink the three grids first): 12 × 1 "1 row", 2 × 6 "2 columns", 1 × 12 "1 column". Green scoreboard card "flat grids: 3".

**sol1-total**: L1 the cards slide to the centre: `21 + 3 = ?`. L2 `= 24`, Answer badge "24 (D)", strong beat, chime at the END of the line.

**sol2-split** (chapter): L1 `12 divisors` chip. L2 small 3 × 2 grid with `(2 + 1) × (1 + 1) = 3 × 2 = 6`, the +1s flash; then `12 = ?`. L3 four rows on the words: `12`, `6 × 2`, `4 × 3`, `3 × 2 × 2`.
L4 each factor drops by one and becomes an exponent: `p^{11}`, `p^5 q`, `p^3 q^2`, `p^2 q r`, note "p, q, r: different primes".

**sol2-fit**: the four shapes stay as rows on the left; the right side fills per line.
L1 pill "needs 2² × 3". L2 row p^11 struck. L3 `2^5 × 3 = 96` check, small grey `3^5 × 2: only one 2` cross. L4 `2^3 × 3^2 = 72`, `3^3 × 2^2 = 108` on the words.
L5 `2^2 × 3 × r`, r in purple "free"; small grey `3^2 × 2 × r: only one 2` cross. L6 `12 × r: 21 numbers`, then `21 + 3 = 24` with a check.
L7 two pills: "Know a factor? Grow the grid", "Only know the count? Split it".

**traps** (chapter): one card per choice, spoken order B, C, A, E; the others dimmed.
L1 B: `21 = 12 × p only`, three dashed empty grids. L2 C: `20 + 3 = 23`, red dashed chip 83 with `12 × 83 = 996`. L3 A: `21 − 1 = 20`, the 83 chip and the grids both dashed.
L4 E: `21 + 3 + 3 = 27`. L5 the 4 × 3 grid turns and lands on the 3 × 4 grid, tag "same grid as before: 108" (draw the turned grid with its own correct headers, 1, 2, 4 across).
L6 the 6 × 2 grid turns into 2 × 6: `2 × 3^5 = 486`, `486 ÷ 12` cross, tag "only one 2".

**variant** (chapter): L1 card "less than 500", "divisible by 18". L2 "exactly 12 positive divisors". **try2**: the same card + Countdown 5. No grid shown.

**var-sol**: L1 `18 = 2 × 3^2`, DivGrid 2 × 3 = [1 2 / 3 6 / 9 18], count 6. L2 `18 × 23 = 414` check, `18 × 29 = 522` cross. L3 chips 5, 7, 11, 13, 17, 19, 23, count 7.
L4 three small grids on the words: 4 × 3 → 72, 3 × 4 → 108, 2 × 6 → `2 × 3^5 = 486`, amber 2 × 3 outline in each; count 3. L5 `7 + 3 = 10`, chime at the end of the line.

**recap** (chapter): L1 the amber 3 × 2 grid with two arrows: "a copy for a new prime" (purple) and "more rows or columns" (green). L2 SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Think It's 21?" at 96 px, "21" in red. Figure: the 3 × 2 divisor grid of 12, big and solid (1, 2, 4 / 3, 6, 12, amber outline),
with six dashed empty purple boxes beside it holding "?". No 24, no other choices, no listed numbers.
