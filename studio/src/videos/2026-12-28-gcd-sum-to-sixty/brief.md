# Build brief: 2026-12-28-gcd-sum-to-sixty

Question `amc_practice_amc10_number_theory_template:c4-008` (AMC 10, level 4). Answer **C = 360** (index 2) = 8 × 5 × 9.
Variant n = 36 = 4 × 9: **168** = 8 × 21.
Parent: `2026-12-22-gcd-sum-to-720` (answer 9072, variant 200). `narration.json` (57 lines) and `verify.py` are the contract. Lines are 0-indexed
(L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses
`<Countdown seconds={5}>` with the question card visible, chime at the END of each reveal line. The bank has no figure.
`"mp4": "pending"`: do not render video.mp4.

Prompt (verbatim): "What is \(\gcd(1,60)+\gcd(2,60)+\gcd(3,60)+\cdots+\gcd(60,60)\)?"
Choices: A \(300\), B \(336\), C \(360\), D \(420\), E \(480\).

## What differs from the parent
- Same: `sol1-grid` (all 8 lines, the 12 = 4 × 3 grid), the five sum, the nine sum (moved into the variant answer), tile strip, colours.
- Changed: 60 = 4 × 3 × 5, so rows/columns of the 12-grid ARE the first two pieces and the box is five stacked 4 × 3 sheets.
- New: hook, solution 2 (groups by GCD, not layers), every trap card, the nine test (not seven), the variant.
- Leftovers to remove: 720, 16 × 9 × 5, 48, 21 (allowed in the variant only), 1008, 9072, layers chart, over/under buttons, 200, 65, 1300, example k = 60 (now 42).

## Colours
4-part green `#0cc281`, 3-part purple `#7b61ff`, 5-part amber `#f59e0b`, everywhere. In the variant the 9-part is purple. Traps red `#ef4343`, answer `#21c45d`.

## Not on screen too early
- 360, a tick on C: not before sol1-pieces L5 (C lights at L6). The 40 of `8 × 5 = 40` is allowed from sol1-grid L7. 9 as the five sum: not before sol1-pieces L4.
- Intro shows no factor split: the "12 little ones" are blank tiles.
- 132, 228, the group counts: not before sol2 L6 (only the GCD-6 row, 4 numbers and 24, from L4-L5).
- 21 not before variant-answer L2, 168 not before L3. The 4 × 9 split not before variant L1.

## Scenes
- **intro**: from frame 0, a strip of tiles k = 1, 2, 3 … 12, "…", 60, each with its gcd(k, 60) badge: 1, 2, 3, 4, 5, 6, 1, 4, 3, 10, 1, 12, …, 60 (tile 8 → 4, 9 → 3).
  On "only need twelve", 12 blank little tiles pop in under it, in one row of equal grey tiles. "Σ = ?" at the right.
- **question**: L0 name line. L1-L2 the question card in KaTeX, strip shrunk to a band above. L3 choices A, B, C; L4 D, E, each lit as read.
- **asked**: L0 "gcd(42, 60) = 6" with 42 = 6 × 7 and 60 = 6 × 10, both 6s underlined. L1 "60 = 4 × 3 × 5" in the three colours; keep it pinned top-right until the traps end.
- **try1**: question card, choices, countdown.
- **sol1-split**: L0 "60 = 2 × 2 × 3 × 5", the two 2s bracketed as 4. L1 "gcd(k, 60) = gcd(k, 4) × gcd(k, 3) × gcd(k, 5)". L2 "gcd(42, 4) = 2", "gcd(42, 3) = 3", "gcd(42, 5) = 1".
  L3 "2 × 3 × 1 = 6", "gcd(42, 60) = 6" tick. L4 a number line 1…12 with the gcd(·, 4) badges 1, 2, 1, 4 repeating, brackets every 4, tiles 1 and 5 lit together; chips "with 3: repeats every 3", "with 5: repeats every 5".
- **sol1-grid** (as parent): L0 "12 = 4 × 3". L1 four rows labelled by remainder by 4: 1, 2, 3, 0 (top to bottom). L2 three columns labelled by remainder by 3: 1, 2, 0; numbers 1-12 drop in one at a time.
  Rows: [1, 5, 9], [10, 2, 6], [7, 11, 3], [4, 8, 12]. L3 ghost 13 tries the box of 1: "13 − 1 = 12", 13 is past 12, red cross.
  L4 row parts 1, 2, 1, 4, "= 8". L5 column parts 1, 1, 3, "= 5". L6 boxes show row part × column part: [1, 1, 3], [2, 2, 6], [1, 1, 3], [4, 4, 12]; light one row and one column meeting.
  L7 "8 × 5 = 40", then "1+2+3+4+1+6+1+4+3+2+1+12 = 40" tick.
- **sol1-pieces**: L0 five 4 × 3 sheets, stacked with an offset (or side by side), labelled by remainder by 5: 1, 2, 3, 4, 0. Same row and column order as the 12-grid:
  - rem 1: [1, 41, 21], [46, 26, 6], [31, 11, 51], [16, 56, 36]
  - rem 2: [37, 17, 57], [22, 2, 42], [7, 47, 27], [52, 32, 12]
  - rem 3: [13, 53, 33], [58, 38, 18], [43, 23, 3], [28, 8, 48]
  - rem 4: [49, 29, 9], [34, 14, 54], [19, 59, 39], [4, 44, 24]
  - rem 0: [25, 5, 45], [10, 50, 30], [55, 35, 15], [40, 20, 60]

  If these are too small to read at 48 px, show empty boxes and only sheet 1 filled. L1 "4 × 3 × 5 = 60 boxes"; chip "two numbers in one box differ by 60 or more".
  L2 product row "(4 sum) × (3 sum) × (5 sum)", three empty coloured boxes. L3 8 = 1+2+1+4 and 5 = 1+1+3 fill in.
  L4 five amber tiles 1-5, badges 1, 1, 1, 1, 5: "4 + 5 = 9". L5 "8 × 5 = 40", "40 × 9 = 360" (reveal at the pause). L6 C lights green; the intro's 12 blank tiles return, now coloured: 4 green, 3 purple, 5 amber, holding 1,2,1,4 | 1,1,3 | 1,1,1,1,5.
- **sol2**: L0 the 60 numbers in a 6 × 10 board, faint. L1 a table, 12 empty rows in two columns of six, headed by the divisors 1, 2, 3, 4, 5, 6 | 10, 12, 15, 20, 30, 60.
  L2 board: 6, 12, 18, …, 60 lit (ten tiles). L3 "60 = 6 × 10", "gcd(6 × m, 60) = 6 × gcd(m, 10)", so gcd(m, 10) must be 1.
  L4 m = 1…10, with 2, 4, 5, 6, 8, 10 fading; 1, 3, 7, 9 → 6, 18, 42, 54; the other board tiles go out. L5 table row 6: "6 × 4 = 24".
  L6 first six rows fill: 1 × 16 = 16, 2 × 8 = 16, 3 × 8 = 24, 4 × 8 = 32, 5 × 4 = 20, 6 × 4 = 24, "= 132".
  L7 the rest: 10 × 2 = 20, 12 × 4 = 48, 15 × 2 = 30, 20 × 2 = 40, 30 × 1 = 30, 60 × 1 = 60, "= 228"; then "132 + 228 = 360". L8 chips "few divisors", "to check".
- **traps**: L0 "8 × 5 × 9", the 9 circled, "multiple of 9". L1 each choice ÷ 9: 360 = 9 × 40 tick, others crossed. One red card per wrong choice:
  L2 A "360 − 60 = 300" with tile 60 missing. L3 B "360 − 24 = 336", tiles 6, 18, 42, 54 missing. L4 D "360 + 60 = 420", tile 60 twice.
  L5 E "8 × 6 × 10 = 480". L6 "1 + 1 + (1 + 3) = 6" and "1 + 1 + 1 + 1 + (1 + 5) = 10", the extra 1s red. L7 the extra 1s struck out: 5 and 9.
- **variant**: L0 `\gcd(1,36)+\gcd(2,36)+\cdots+\gcd(36,36)`. L1 "36 = 4 × 9" tick, "36 = 6 × 6" crossed, with "both 6s have a 2 and a 3". **try2**: variant card, countdown.
- **variant-answer**: L0 "1 + 2 + 1 + 4 = 8". L1 nine purple tiles, badges 1, 1, 3, 1, 1, 3, 1, 1, 9; light 1, 2, 4, 5, 7, 8: "6 × 1 = 6". L2 tiles 3, 6: "2 × 3 = 6"; 9; "6 + 6 + 9 = 21".
  L3 "8 × 21 = 168" (reveal at the pause). L4 a 6 × 6 grid of remainder by 6 against remainder by 6: only the 6 diagonal boxes hold numbers, the other 30 are empty.
- **recap**: L1 "60 = 4 × 3 × 5 → 8 × 5 × 9" with "prime powers → one small GCD sum each → multiply". L2 `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each ("what you'd get if…")
A 300: stopped at 59 · B 336: missed the GCD-6 group (24) · D 420: added the last 60 twice · E 480: counted 3 and 5 also as ones (8 × 6 × 10).

## Thumb
Chip "AMC 10 Practice", hook **"Skip the List?"** ("List?" red). Figure: the intro strip, big: tiles 1, 2, 3, 4, 5, 6 with badges, "…", 60, and "Σ = ?".
No 360, no 4 × 3 × 5, no choices. Title "Can You Add 60 GCDs in a Minute? | AMC 10 Number Theory" shares no key word with it.

## As built (differences from the scene plan above)
- asked: question card + choices sit in a band at the top (one-line card), the gcd(42, 60) work below it; `60 = 4 × 3 × 5` pinned from try1 on.
- sol1-split L0: `60 = 2 × 2 × 3 × 5` with rows "4 = 2 × 2 both twos", "3", "5"; L4: 12 tiles with gcd(·, 4) badges, brackets every 4, tiles 1 and 5 boxed red.
- sol1-pieces: five 4 × 3 sheets side by side (all numbers shown, 48 px), the product row appears at L2; L6 shows `8 × 5 × 9 = 360`, choice C lit, and the 12 coloured tiles.
- sol2: 6 × 10 board (numbers run down columns, so the multiples of 6 are the bottom row) on the left, the 12-row table on the right (hidden during L3-L4, when the m = 1..10 strip is shown); L8 two chips.
- traps: L0 `8 × 5 × [9]`, L1 choices with ✕ / ✓ (360 = 9 × 40), A/B/D cards with tile strips, E card with 8 × 6 × 10 and the extra-1 rows (struck at L7).
- variant-answer L4: 6 × 6 remainder grid with the 6 diagonal boxes used; `8 × 21 = 168` stays top right.
