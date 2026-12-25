# Builder brief: 2026-12-24-power-swap-sevens

Question `amc_practice_amc10_number_theory_template:c4-017` (AMC 10, level 4): for how many integers n, 1 ≤ n ≤ 126, does 5^n leave the same remainder as n^5 when divided by 7?
Choices A 14, B 16, C 18, D 21, E 24. Answer **18 (choice C)**. Variant: 2^n and n^2 divided by 5, 1 ≤ n ≤ 60 → **12**.
`verify.py` asserts every number below. Contract: `narration.json` (57 lines, 15 scenes, 6 chapters). App-first: meta has `"mp4": "pending"`; do NOT render an mp4.
In `videos/<slug>/meta.json` replace the line `CHAPTERS` with the chapter lines from tts.py.
Hook pattern: **surprise** (true: 25 = 3·7 + 4 and 32 = 4·7 + 4). Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

Title + thumb pairs: (1) CHOSEN "5^n vs n^5: When Do They Match? | AMC 10 Number Theory" / **"Same Leftover?"**;
(2) "25 and 32 Are Secret Twins | AMC 10 Remainders" / "Divide by 7!"; (3) "Swap the Base and Exponent | AMC 10 Number Theory" / "5² = 2⁵ ?!";
(4) "Two Loops, 126 Numbers | AMC 10 Number Theory" / "When Do They Meet?"; (5) "Think It's 21? Check the Zero | AMC 10 Remainders" / "One Too Many".
(1) beats (2): it holds the exact expressions a parent or kid types, and the thumb adds the remainder idea without a shared word.

## Global rules
- The result 18 appears only in the neutral choice row until s1-list L5. The plain n = 18 (also 14, 16, 21, 24) sits in the 1–42 list: same neutral style as its neighbours, never emphasised. No green on choice C before s1-list L5.
- "6 matches" never appears before s1-list L4. Matches are not marked before s1-list L2, except n = 2 (known from the intro).
- 12 as the variant's answer never appears before variant-sol L5.
- Voice says "leaves"; on screen use "→ leaves 4" or a "÷7 → 4" chip. No \equiv, no "mod". Never write 32 = 4 or 5^2 = 2^5; the powers are different, only the remainders match.
- Colors everywhere: 5^n (loop of 6) = purple #7b61ff; n^5 (cycle of 7) = orange #f59e0b with dark text. In the variant 2^n purple, n^2 orange. Match = green #21c45d with ✓. Trap = red #ef4343 with ✗. n itself = ink.
- KaTeX and table digits ≥ 48 px, unless a smaller size is given below; stage above y ≈ 860, captions own the bottom.

## Core figure A: loop wheel (5^n)
Center (480, 470), radius 240, 6 nodes r = 56, step 1 at the top, clockwise: 5, 4, 6, 2, 3, 1. Arrows "×5" between neighbours, and from step 6 back to step 1. Small step numbers outside at radius 325 (≥ 32 px).
Node k: x = 480 + 240·sin(2π(k−1)/6), y = 470 − 240·cos(2π(k−1)/6).

## Core figure B: list of 42 (s1-list)
7 columns × 6 rows, numbers 1–42 in reading order. Column centers x = 330 + 145·c (c = 0..6 → 330 … 1200); row centers y = 290 + 98·r (r = 0..5 → 290 … 780); cells 135 × 88.
Header row at y = 185 (orange, 48 px), label "n⁵ leaves" at its left: 1, 4, 5, 2, 3, 6, 0.
Cell: n in ink, 40 px, on the left; the 5^n remainder in purple, 40 px, on the right (small purple dot on it). Legend in the right panel so nobody mixes them up.
5^n remainders by row: [5 4 6 2 3 1 5] [4 6 2 3 1 5 4] [6 2 3 1 5 4 6] [2 3 1 5 4 6 2] [3 1 5 4 6 2 3] [1 5 4 6 2 3 1].
Matches (purple digit = orange header): n = 2, 4, 5, 27, 31, 36. Per row: 3, 0, 0, 1, 1, 1.
Right panel x 1330–1860.

## Core figure C: 6 × 7 table (Solution 2)
Same geometry as figure B, but rows are loop steps 1–6 and columns are "n's remainder" 1, 2, 3, 4, 5, 6, 0.
Row headers (purple, x ≈ 170): "step 1 → 5", "step 2 → 4", "step 3 → 6", "step 4 → 2", "step 5 → 3", "step 6 → 1".
Column headers: the remainder of n at y ≈ 120 (ink, 40 px); the n⁵ remainder at y ≈ 195 (orange, 48 px): 1, 4, 5, 2, 3, 6, 0. The orange row appears only in s2-count L0.
n in each box:
- step 1: 1, 37, 31, 25, 19, 13, 7
- step 2: 8, 2, 38, 32, 26, 20, 14
- step 3: 15, 9, 3, 39, 33, 27, 21
- step 4: 22, 16, 10, 4, 40, 34, 28
- step 5: 29, 23, 17, 11, 5, 41, 35
- step 6: 36, 30, 24, 18, 12, 6, 42
Matching boxes (step, column) → n: (1,3) → 31, (2,2) → 2, (3,6) → 27, (4,4) → 4, (5,5) → 5, (6,1) → 36.

## Scenes
**intro** (≤ 8 s; both cards on screen from frame 0). Two big cards, left `5^2`, right `2^5` (centers x = 560 and 1360, y ≈ 380).
L0 `= 25` lands on the left card, `= 32` on the right, on the words. L1 `25 = 3 × 7 + 4` and `32 = 4 × 7 + 4` under them, both 4s light up and an "=" joins only the two "leaves 4" chips.

**question** Full question card up by ~8 s: "For how many integers n with 1 ≤ n ≤ 126 does 5^n leave the same remainder as n^5 when divided by 7?"
L0 underline 1 ≤ n ≤ 126. L1 color 5^n and n^5, box "same remainder". L2 choices A–E enter, neutral. L3 no change (name line).

**asked** L0 `5^n` with the n circled up high ("exponent"), `n^5` with the n circled below ("base"). L1 mini table with columns n, 5^n leaves, n^5 leaves: only the row 2 | 4 | 4 ✓ filled, next rows "3 ? ?" and "… 126 ? ?".

**try1** PauseCard, `<Countdown seconds={5}>`, question visible.

**s1-loop** (chapter "Solution 1: Mark the matches") Figure A left, workings right (x from 960).
L0 two lanes titled `5^n` and `n^5`, then the n^5 lane fades. L1 nodes 5 and 4, `25 = 3 × 7 + 4`.
L2 nodes appear on the words; right: `4 × 5 = 20 → 6`, `6 × 5 = 30 → 2`, `2 × 5 = 10 → 3`, `3 × 5 = 15 → 1`. L3 return arrow, `1 × 5 = 5`, badge "loop of 6".

**s1-fifth** Seven orange cards in a row (centers x = 240 + 240·i, i = 0..6, y ≈ 300), titled n = 1 … 7, remainder slots empty; workings below at y ≈ 560.
L0 example `n = 9 = 7 + 2`, arrow "9 → use 2". L1 `(7 + 2) × (7 + 2) = 7 × 11 + 2 × 2`, bracket "a multiple of 7" on 7 × 11, with "same for every multiplication"; badge "repeats every 7".
L2 `1^5 = 1 → 1`, `2^5 = 32 = 4 × 7 + 4 → 4`. L3 `3^5 = 243 = 34 × 7 + 5 → 5`. L4 `4^5 = 1024 = 146 × 7 + 2 → 2`. L5 mini loop 5, 4, 6, 2, 3, 1 with step five lit → 3.
L6 `6^5 = (6 × 6) × (6 × 6) × 6`, each `36 = 5 × 7 + 1 → 1`, so `1 × 1 × 6 = 6`; then card 7 → 0. Final row: 1, 4, 5, 2, 3, 6, 0.

**s1-block** Two horizontal strips from 0 to 42, x = 200 + 36·n (0 → 200, 42 → 1712): purple segments of 6 (7 of them, y ≈ 340), orange segments of 7 (6 of them, y ≈ 500).
L0 segments grow left to right together; inner ends never line up. L1 both end at 42, a vertical line there, `lcm(6, 7) = 42`, label "one block".

**s1-list** Figure B.
L0 the numbers fill row by row, then the orange header. L1 the purple remainders sweep across in reading order; the legend shows. No green yet.
L2 green ✓ on 2, 4, 5 on the words. L3 rows 2 and 3 dim, then 27, 31, 36 turn green on the words. L4 right panel "6 matches in one block".
L5 right panel: three block bars "1–42", "43–84", "85–126" with 6 each; `126 = 3 × 42`; then `3 × 6 = 18` on the spoken number, Answer badge "C 18", chime at line END.

**s2-grid** (chapter "Solution 2: One match per row") Figure C.
L0 the empty 6 × 7 grid draws. L1 row headers, then column headers (n's remainder). L2 n = 10 travels to its box: `10 = 6 + 4` → step 4, `10 = 7 + 3` → column 3. This box is NOT a match, no green.
L3 two dots in one box, gap "a multiple of 6 and 7". L4 `gap ≥ 42`, but in 1–42 the largest gap is 41 ✗. L5 all 42 numbers fill their boxes (show the diagonal walk 1, 2, 3, … quickly), "42 numbers, 42 boxes".

**s2-count** Figure C, numbers dimmed.
L0 the orange n⁵ header fills on the words: 1, 4, 5, 2, 3, 6, 0. L1 each row's purple value finds its orange twin; the six matching boxes turn green one row at a time; the zero column stays grey.
L2 `6 × 1 = 6`, `3 × 6 = 18` ✓, soft chime at line end. L3 tip card "long block? count, don't list".

**traps** (chapter "Common traps") Choice cards A–E in a row at the top, C green from the start; working area below.
L0 three equal block bars, "total = 3 × (one block)". L1 A and B turn red: `14 = 3 × 4 + 2`, `16 = 3 × 5 + 1`.
L2 two block bars with "7" in each, `2 × 7 = 14`; the third bar and the count 7 get red ✗ (three blocks, six matches each).
L3 `18 − 2 = 16`, two dots fade. L4 D red: `3 × 7 = 21`, the 0 column of figure C (small) flashes red. L5 loop 5, 4, 6, 2, 3, 1 with "no 0". L6 E red: `4 × 6 = 24`, a fourth block bar 127–168 beyond the end at 126.

**variant** (chapter "Your turn: a variant") Card: "1 ≤ n ≤ 60. 2^n and n^2 leave the same remainder when divided by 5. How many n?" L0 highlight 60 and 5. L1 highlight 2^n and n^2.
**try2** PauseCard, seconds = 5, variant card visible.

**variant-sol** 4 × 5 table like figure C: rows step 1 → 2, step 2 → 4, step 3 → 3, step 4 → 1; columns 1, 2, 3, 4, 0.
L0 row headers, side `4 × 2 = 8 → 3`, `3 × 2 = 6 → 1`. L1 orange header 1, 4, 4, 1, 0, side `3^2 = 9 → 4`, `4^2 = 16 → 1`. L2 `lcm(4, 5) = 20`, "20 boxes".
L3 green boxes: step 2 with columns 2, 3 (n = 2, 18), step 4 with columns 1, 4 (n = 16, 4). L4 rows step 1 and step 3 grey, "0". L5 `2 + 2 = 4`, `60 = 3 × 20`, then `3 × 4 = 12` on the spoken number, chime at line END.
n in each box: step 1: 1, 17, 13, 9, 5; step 2: 6, 2, 18, 14, 10; step 3: 11, 7, 3, 19, 15; step 4: 16, 12, 8, 4, 20. (Optional; n = 12 stays neutral.)

**recap** L0 the two strips of s1-block meeting at 42. L1 `6 per block × 3 blocks = 18`. L2 SignOff.

## Thumb (`ThumbFrame`)
Chip "AMC 10 Practice". Hook "Same Leftover?" at 96 px, "Leftover?" in purple. Figure: two big cards `5^n` (purple) and `n^5` (orange), each with an arrow into one shared "÷ 7" pill, and a dashed "?" box on each side below.
Never 18, no choices, no match list. Check at scale 0.25.
