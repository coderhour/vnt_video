# Build brief: 2026-12-25-factorials-stacked-squares

Question `amc_practice_amc10_number_theory_template:c1-643` (AMC 10, level 4)
Prompt: How many positive perfect squares divide \(1! \cdot 2! \cdot 3! \cdots 9!\)?
Choices: A 336, B 504, C 672, D 720, E 1344. **Answer 672 (C).** Variant (1! · 2! ··· 7!): **72**.
Core trick: stack the factorials in a staircase, so number k shows up 10 − k times; count each prime down the columns, then count even exponents.

Hook pattern: **real-world setup** (Zoe's staircase of number blocks). Sign-off: "Happy solving!"
Closest older video: `2026-11-16-square-divisors-9-factorial` (AMC 8, squares dividing 9! alone). Kept because the new work here is
counting primes across nine factorials (columns) and the row-pairing solution; don't copy that video's layout.
Source note for the user: from memory (not looked up), the prompt is worded like a past AMC 12 problem with different choices. Say only "AMC 10-style".
`narration.json` and `verify.py` are the contract: don't change maths or meaning. `captions` overrides hold the digit forms.
Line numbers are 0-based (`at()` index). px on 1920×1080, y down, stage above y ≈ 860, maths ≥ 48 px.

## Global rules
- Never show 672 as a result (only as neutral choice C) before sol1-even L5. Never show 336 as a running product: the working is
  16 × 7 = 112, 3 × 2 = 6, 112 × 6. Never show 72 before variant-answer L4.
- Before try1: no column counts, no prime factorisations, no highlighted columns. The plain staircase is fine.
- Never write a prime's total (30, 13, 5, 3) before the line that says it: 30 at sol1-twos L5, 13 at sol1-rest L1, 5 and 3 at sol1-rest L2.
- Two kinds of number live here. "Block 2" = a tile; "a 2" = a prime factor. Draw blocks as square tiles, prime factors as round
  chips, in every scene. Prime colours: 2 blue, 3 orange, 5 pink, 7 teal. Red `#ef4343` for traps only.
- "Column" is always vertical in the staircase, "row" always horizontal. Row 1 (just block 1) is at the TOP, row 9 at the bottom.

## Figure: the staircase (reuse one component, `rows` = 9 or 7)
Left-aligned tiles, 66 px on a 72 px pitch, digit 48 px. Row r (1..9) holds blocks 1..r. Tile centre for block k in row r:
x = 160 + 72(k − 1), y = 156 + 72(r − 1). So block 1 of row 1 is (160, 156), row 9 is y 732, block 9 is (736, 732).
45 tiles; column k starts at row k and has 10 − k tiles (checked in verify.py). Count badges "×9 … ×1" sit under the columns at y 812 (48 px
digits do not fit "×9" on a 72 px pitch with a gap, so write the bare digit 9 8 7 … 1 with one "times" label at the left, x 70).
Row labels "1!" … "9!" can go to the right of each row's last tile (x = 160 + 72r), 48 px; hide them when columns are being counted.
Right panel for equations: x 900 to 1860. Variant (`rows` = 7): same formula, column k has 8 − k tiles, badges at y 156 + 72·7 + 8 = 668.

## Scenes
**intro** (1). Frame 0: the full 9-row staircase, still, no labels. A soft highlight sweeps row 1 → row 9 on "one number higher".

**question** (5). From the first frame the full question card on the right: "How many positive perfect squares divide 1! · 2! · 3! ··· 9!?"
L0 row labels 1!, 2!, …, 9! enter with "one factorial", "two factorial", "nine factorial". L1 underline "perfect squares divide".
L2 chips A 336, B 504, C 672 one by one; L3 chips D 720, E 1344. All neutral. L4 no change (name line, no wordmark).

**asked** (2). L0 row 4 lifts out: `4! = 1 \times 2 \times 3 \times 4`; the other rows dim. L1 pill "22 digits" next to the product; don't print the number.

**try1** pause, hold 5, `<Countdown seconds={5}>`, question + choices visible, staircase small.

**sol1-square** (4). No staircase. L0 `36 = 2 \times 2 \times 3 \times 3` as four round chips. L1 chips are dealt to two trays, one 2 and one 3 each:
"6" and "6", `6 \times 6 = 36`. L2 pill "even number of each prime", with 0, 2, 4, 6, … beneath (0 ringed on "Zero is even"). L3 two plan
steps: "1. Count each prime" "2. Count the even choices".

**sol1-columns** (3). Staircase with no row labels. L0 a row sweep fades, a downward arrow appears over the columns. L1 column 1 glows, badge 9;
then column 2 glows, badge 8, and the empty spot to the right of row 1 (x 232, y 156) gets a dashed outline. L2 badges 7, 6, 5, 4, 3, 2 roll in,
then badge 1 under block 9 with its single tile glowing.

**sol1-twos** (6). Right panel table, one row per line, columns "block | 2s in it | times | total".
L0 columns 2, 4, 6, 8 stay bright, the rest dim. L1 `2: 1 \times 8 = 8`. L2 `4 = 2 \times 2: 2 \times 6 = 12`. L3 `6 = 2 \times 3: 1 \times 4 = 4`.
L4 `8 = 2 \times 2 \times 2: 3 \times 2 = 6`. The matching column glows on each line. L5 `8 + 12 + 4 + 6 = 30`, blue tag "thirty 2s".

**sol1-rest** (3). Same table in orange. L0 columns 3, 6, 9 bright; `3: 1 \times 7 = 7`, then `6: 1 \times 4 = 4`. L1 `9 = 3 \times 3: 2 \times 1 = 2`, then
`7 + 4 + 2 = 13`, tag "thirteen 3s". L2 columns 5 and 7 glow: tags "five 5s", "three 7s". End state: `2^{30} \times 3^{13} \times 5^5 \times 7^3`.

**sol1-even** (6). Four lanes, one per prime, label "we have" 30, 13, 5, 3. L0 lane 2: 0, 2, 4, …, 30. L1 pair chips above it "0 pairs … 15 pairs", tag 16.
L2 lane 3: 0, 2, 4, 6, 8, 10, 12, tag 7, the 13th chip faded. L3 lane 5: 0, 2, 4, tag 3; lane 7: 0, 2, tag 2.
L4 `16 \times 7 = 112`. L5 `3 \times 2 = 6`, then `112 \times 6 = 672`, chip C green, the one strong beat, chime at line end.

**sol2-pairs** (5). Staircase back with row labels. L0 rows 8 and 9 bracketed; the shared part of row 9 matches row 8, tile 9 pops out amber.
L1 `8! \times 9! = (8!)^2 \times 9`. L2 rows 6–7 bracket, tile 7 out, `(6!)^2 \times 7`; rows 4–5, tile 5 out, `(4!)^2 \times 5`.
L3 rows 2–3, tile 3 out, `(2!)^2 \times 3`; row 1 tagged "= 1". L4 the 9 becomes `3^2` and slides left:
`(3 \times 8! \times 6! \times 4! \times 2!)^2 \times 7 \times 5 \times 3`. Tag the bracket "big root", the squared bracket "big square".

**sol2-root** (6). L0 leftovers 7, 5, 3 each with an empty dashed partner slot. L1 `n^2` divides big square ⇒ `n` divides big root.
L2–L3 table, columns 3 | 8! | 6! | 4! | 2! | total. Row of 2s: 0, 7, 4, 3, 1 → 15 (L2, each cell on its word). L3 row of 3s: 1, 2, 2, 1, 0 → 6;
row of 5s: 0, 1, 1, 0, 0 → 2; row of 7s: 0, 1, 0, 0, 0 → 1. L4 lanes "0 to 15" 16, "0 to 6" 7, "0 to 2" 3, "0 to 1" 2, pill "even or odd: both fine".
L5 `16 \times 7 \times 3 \times 2 = 672` ✓, pill "Neighbors almost twins? Pair them."

**traps** (7). Four red cards, spoken order A, E, B, D; the voiced card at full opacity, the others dimmed.
L0 A 336: `16 \times 7 \times 3 = 336`, a missing "× ?" slot for 7. L1 the slot fills: 7s "0 or 2" → `336 \times 2 = 672`.
L2 E 1344: 7s "0, 1, 2, 3", `16 \times 7 \times 3 \times 4 = 1344`. L3 strike 1 and 3; one chip and three chips each fail to split into two trays.
L4 B 504: column 2 crossed out (8 tiles). L5 `30 - 8 = 22`, `12 \times 7 \times 3 \times 2 = 504`. L6 D 720: `720 \div 7` "not whole", beside `16 \times 7 \times 3 \times 2` with the 7 ringed.

**variant** (2). 7-row staircase, card "How many positive perfect squares divide 1! · 2! · 3! ··· 7!?" No badges, no choices.

**try2** pause, hold 5, `<Countdown seconds={5}>`, variant card and staircase visible.

**variant-answer** (5). L0 badges 6 under column 2, 4 under column 4, 2 under column 6. L1 `6 + 4 \times 2 + 2 = 6 + 8 + 2 = 16`; evens 0, 2, …, 16, tag 9.
L2 `5 + 2 = 7`; evens 0, 2, 4, 6, tag 4. L3 three 5s: 0, 2, tag 2; one 7: 0, tag 1. L4 `9 \times 4 \times 2 \times 1 = 72`, green, chime at line end.

**recap** (3). L0 9-row staircase with the column arrow. L1 pill "even number of each prime (0 counts!)". L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb
Chip "AMC 10 Practice". Hook, 96 px: **"Don't / Multiply!"** ("Don't" in red `#ef4343`). Figure: the 9-row staircase, big, right side, plain tiles with
digits and the row labels 1!, 2!, 3!, …, 9!. No column badges, no 672, no choice row.

## Title / thumb pairs considered
1. **"How Many Squares Hide in 1!·2!···9!? | AMC 10 Number Theory" + "Don't Multiply!"** chosen
2. "Perfect Squares in 1!·2!·3!···9! | AMC 10 Number Theory" + "Count Down!" (runner-up)
3. "Nine Factorials, Hidden Squares | AMC 10 Number Theory" + "Don't Multiply!"
4. "45 Blocks, One 22-Digit Product | AMC 10 Number Theory" + "Which Squares Fit?"
5. "Zoe's Factorial Staircase | AMC 10 Number Theory" + "Look Down!" (gives the trick away)
#1 beats #2: it asks the puzzle as a question, and the thumb adds a warning instead of a second label.
Query test: "AMC 10 perfect square divisors", "product of factorials perfect squares", "AMC 10 number theory factorial": covered by the title and the description's first lines.
